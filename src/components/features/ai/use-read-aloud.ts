"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { speechLangFor, splitForSpeech, toSpeakable } from "@/lib/speech-text";
import { StreamPlayer } from "@/lib/audio/stream-player";
import type { SpeechSettings } from "./use-speech-settings";

/** Fetch the next piece once less than this much audio is left to play. */
const PREFETCH_SECONDS = 6;

const langMatches = (voiceLang: string, lang: string) =>
  voiceLang.toLowerCase().replace("_", "-").startsWith(lang.split("-")[0]);

/** Browser voices, which load asynchronously in most browsers. */
export function useBrowserVoices() {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const load = () => setVoices(window.speechSynthesis.getVoices());
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () =>
      window.speechSynthesis.removeEventListener("voiceschanged", load);
  }, []);
  return voices;
}

/**
 * Stops whichever text is being read. Every field that can speak has its own
 * hook, and two voices at once are of no use to anyone.
 */
let stopActive: (() => void) | null = null;

/** What is being read: pieces can still be added while it plays. */
type Session = { key: string; run: number; pieces: string[] };

/**
 * Reads text aloud, one sentence group at a time. With the server engine the
 * audio is played while the voice server is still producing it; when the
 * server fails the rest is read with the browser's voices.
 * Only one text plays at once.
 */
export function useReadAloud(
  settings: SpeechSettings,
  serverAvailable: boolean,
) {
  const voices = useBrowserVoices();
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const runRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const playerRef = useRef<StreamPlayer | null>(null);
  const sessionRef = useRef<Session | null>(null);

  const [browserSupported, setBrowserSupported] = useState(false);
  useEffect(() => setBrowserSupported("speechSynthesis" in window), []);
  const engine =
    settings.outputEngine === "server" && serverAvailable
      ? "server"
      : "browser";
  const supported = engine === "server" || browserSupported;
  const supportedRef = useRef(browserSupported);
  supportedRef.current = browserSupported;

  const player = () => (playerRef.current ??= new StreamPlayer());

  const stop = useCallback(() => {
    runRef.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    playerRef.current?.stop();
    sessionRef.current = null;
    setSpeakingKey(null);
  }, []);

  useEffect(
    () => () => {
      stop();
      playerRef.current?.close();
      playerRef.current = null;
    },
    [stop],
  );

  /** Call inside a tap or key press so a later automatic read may play. */
  const prime = useCallback(() => {
    if (engine === "server") player().unlock();
    // also for the server engine, which may fall back to the browser
    if (browserSupported) {
      window.speechSynthesis.speak(new SpeechSynthesisUtterance(""));
    }
  }, [engine, browserSupported]);

  const pickVoice = useCallback(
    (lang: string) => {
      const chosen = voices.find((v) => v.voiceURI === settings.voiceURI);
      if (chosen && langMatches(chosen.lang, lang)) return chosen;
      const matching = voices.filter((v) => langMatches(v.lang, lang));
      return (
        matching.find((v) => v.lang.replace("_", "-") === lang) ??
        matching.find((v) => v.localService) ??
        matching[0]
      );
    },
    [voices, settings.voiceURI],
  );

  const speakBrowser = (pieces: string[], run: number) =>
    new Promise<void>((resolve, reject) => {
      const synth = window.speechSynthesis;
      synth.cancel();
      pieces.forEach((piece, i) => {
        const utterance = new SpeechSynthesisUtterance(piece);
        const lang = speechLangFor(piece, navigator.language || "en");
        utterance.lang = lang;
        const voice = pickVoice(lang);
        if (voice) utterance.voice = voice;
        utterance.rate = settings.rate;
        if (i === pieces.length - 1) utterance.onend = () => resolve();
        utterance.onerror = (e) => {
          if (run !== runRef.current) return resolve();
          if (e.error === "canceled" || e.error === "interrupted") resolve();
          else reject(new Error(`Could not read aloud (${e.error})`));
        };
        synth.speak(utterance);
      });
    });

  /** Plays pieces from the voice server; returns the index it stopped at
   *  when it failed, so the caller can read the rest another way. */
  const speakServer = async (
    session: Session,
    from: number,
  ): Promise<number | null> => {
    const controller = new AbortController();
    abortRef.current = controller;
    const { signal } = controller;
    const output = player();
    const current = () => session.run === runRef.current && !signal.aborted;
    for (let i = from; i < session.pieces.length; i++) {
      // pieces join without a gap, so stay a little ahead of the voice, but
      // not a whole chapter ahead of someone who is about to press stop
      while (output.buffered > PREFETCH_SECONDS) {
        await new Promise((resolve) => setTimeout(resolve, 200));
        if (!current()) return null;
      }
      try {
        const res = await fetch("/api/ai/speak", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: session.pieces[i],
            voice: settings.serverVoice || undefined,
            model: settings.serverModel || undefined,
            speed: settings.rate,
            stream: true,
          }),
          signal,
        });
        if (!res.ok) {
          const body = await res.json().catch(() => null);
          throw new Error(body?.error ?? `Speech failed (${res.status})`);
        }
        await output.play(res, signal);
      } catch (e) {
        if (!current()) return null;
        console.warn("Voice server failed, using the device voice:", e);
        await output.drained();
        return current() ? i : null;
      }
      if (!current()) return null;
      // the last piece so far: more may be added while it is heard
      if (i === session.pieces.length - 1) await output.drained();
      if (!current()) return null;
    }
    return null;
  };

  /** True when everything was read; false when stopped or failed. */
  const run = async (session: Session): Promise<boolean> => {
    const active = () => session.run === runRef.current;
    let at = 0;
    try {
      let useBrowser = engine !== "server";
      while (active() && at < session.pieces.length) {
        if (!useBrowser) {
          const failedAt = await speakServer(session, at);
          if (failedAt === null) return active();
          at = failedAt;
          useBrowser = true;
          if (!supportedRef.current) {
            throw new Error("The voice server could not read this aloud");
          }
          setNotice("Voice server unavailable; using this device's voice.");
        }
        // what has been added by now; the loop picks up later additions
        const pieces = session.pieces.slice(at);
        at = session.pieces.length;
        await speakBrowser(pieces, session.run);
      }
      return active();
    } catch (e) {
      if (active() && !abortRef.current?.signal.aborted) {
        setError(e instanceof Error ? e.message : "Could not read aloud");
      }
      return false;
    } finally {
      if (active()) {
        sessionRef.current = null;
        setSpeakingKey(null);
      }
    }
  };

  /** Resolves to true once it was all read, to false when it was cut short. */
  const speak = useCallback(
    async (key: string, markdown: string): Promise<boolean> => {
      stop();
      if (stopActive !== stop) stopActive?.();
      stopActive = stop;
      const pieces = splitForSpeech(toSpeakable(markdown));
      if (!supported) return false;
      if (pieces.length === 0) return true;
      const session = { key, run: runRef.current, pieces };
      sessionRef.current = session;
      setError(null);
      setNotice(null);
      setSpeakingKey(key);
      return run(session);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [stop, supported, engine, pickVoice, settings],
  );

  /** Adds to what `key` is reading, or starts reading when it is silent. */
  const append = useCallback(
    async (key: string, text: string) => {
      const session = sessionRef.current;
      if (session?.key === key && session.run === runRef.current) {
        session.pieces.push(...splitForSpeech(toSpeakable(text)));
        return;
      }
      await speak(key, text);
    },
    [speak],
  );

  return {
    speak,
    append,
    stop,
    prime,
    speakingKey,
    error,
    notice,
    supported,
    voices,
  };
}
