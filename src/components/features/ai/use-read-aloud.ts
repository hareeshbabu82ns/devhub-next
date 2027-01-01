"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { speechLangFor, splitForSpeech, toSpeakable } from "@/lib/speech-text";
import { paceOf } from "@/lib/audio/speech-pace";
import { StreamPlayer } from "@/lib/audio/stream-player";
import type { SpeechSettings } from "./use-speech-settings";

/**
 * Fetch the next piece once less than this much audio is left to play: enough
 * for a voice that needs several seconds before it says anything.
 */
const PREFETCH_SECONDS = 20;

const langMatches = (voiceLang: string, lang: string) =>
  voiceLang.toLowerCase().replace("_", "-").startsWith(lang.split("-")[0]);

export type ReadingOnOptions = {
  /** What to read next, asked again and again until it returns nothing */
  next: () => ReadingItem | undefined;
  /** Seconds of silence between two texts */
  gap: number;
  /** Asked before each text, so that a change is heard soon */
  rate: () => number;
};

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

/** Something to read; `key` says what is being read on the page. */
export type ReadingItem = {
  key: string;
  text: string;
  /**
   * Read right after `text`, in a voice of its own: a translation is in
   * another language, and is never turned into the script of the text.
   */
  then?: string;
};

/** What is being read: pieces can still be added while it plays. */
type Session = {
  key: string;
  run: number;
  pieces: string[];
};

const piecesOf = (text: string) => splitForSpeech(toSpeakable(text));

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
  /** Why the voice server could not go on */
  const failureRef = useRef("");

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
    if (serverAvailable) player().unlock();
    // also for the server engine, which may fall back to the browser
    if (browserSupported) {
      window.speechSynthesis.speak(new SpeechSynthesisUtterance(""));
    }
  }, [serverAvailable, browserSupported]);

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

  const speakBrowser = (pieces: string[], run: number, rate = settings.rate) =>
    new Promise<void>((resolve, reject) => {
      const synth = window.speechSynthesis;
      synth.cancel();
      if (pieces.length === 0) resolve();
      pieces.forEach((piece, i) => {
        const utterance = new SpeechSynthesisUtterance(piece);
        const lang = speechLangFor(piece, navigator.language || "en");
        utterance.lang = lang;
        const voice = pickVoice(lang);
        if (voice) utterance.voice = voice;
        utterance.rate = rate;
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
      const text = session.pieces[i];
      // pieces join without a gap, so stay a little ahead of the voice, but
      // not a whole chapter ahead of someone who is about to press stop
      while (output.buffered > PREFETCH_SECONDS) {
        await new Promise((resolve) => setTimeout(resolve, 200));
        if (!current()) return null;
      }
      try {
        const askedAt = performance.now();
        const res = await fetch("/api/ai/speak", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text,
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
        await output.play(res, signal, {
          askedAt,
          chars: text.length,
          pace: paceOf(
            `${settings.serverModel} ${settings.serverVoice} ${settings.rate}`,
          ),
        });
      } catch (e) {
        if (!current()) return null;
        console.warn("Voice server failed, using the device voice:", e);
        failureRef.current = e instanceof Error ? e.message : "no answer";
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
      let useBrowser = engine === "browser";
      while (active() && at < session.pieces.length) {
        if (!useBrowser) {
          const failedAt = await speakServer(session, at);
          if (failedAt === null) return active();
          at = failedAt;
          useBrowser = true;
          if (!supportedRef.current) {
            throw new Error(`Could not read this aloud: ${failureRef.current}`);
          }
          setNotice(
            `Reading with this device's voice instead: ${failureRef.current}`,
          );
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

  /** Quiets every other voice before this one starts. */
  const takeOver = useCallback(() => {
    stop();
    if (stopActive !== stop) stopActive?.();
    stopActive = stop;
    setError(null);
    setNotice(null);
  }, [stop]);

  /** Resolves to true once it was all read, to false when it was cut short. */
  const speak = useCallback(
    async (key: string, markdown: string): Promise<boolean> => {
      takeOver();
      if (!supported) return false;
      const pieces = piecesOf(markdown);
      if (pieces.length === 0) return true;
      const session: Session = { key, run: runRef.current, pieces };
      sessionRef.current = session;
      setSpeakingKey(key);
      return run(session);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [takeOver, supported, engine, pickVoice, settings],
  );

  /** Reads one text after the other with this device's voice. */
  const readOn = useCallback(
    async ({ next, gap, rate }: ReadingOnOptions) => {
      takeOver();
      if (!browserSupported) return;
      const run = runRef.current;
      const active = () => run === runRef.current;
      try {
        for (let item = next(); item; item = next()) {
          setSpeakingKey(item.key);
          const pieces = [item.text, item.then ?? ""].flatMap(piecesOf);
          await speakBrowser(pieces, run, rate());
          if (active()) await new Promise((r) => setTimeout(r, gap * 1000));
          if (!active()) return;
        }
      } catch (e) {
        if (!active()) return;
        setError(e instanceof Error ? e.message : "Could not read aloud");
      }
      setSpeakingKey(null);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [takeOver, browserSupported, pickVoice],
  );

  /** Adds to what `key` is reading, or starts reading when it is silent. */
  const append = useCallback(
    async (key: string, text: string) => {
      const session = sessionRef.current;
      if (session?.key === key && session.run === runRef.current) {
        session.pieces.push(...piecesOf(text));
        return;
      }
      await speak(key, text);
    },
    [speak],
  );

  return {
    speak,
    append,
    readOn,
    stop,
    prime,
    speakingKey,
    error,
    notice,
    supported,
    /** This device has voices of its own */
    deviceSupported: browserSupported,
    voices,
  };
}
