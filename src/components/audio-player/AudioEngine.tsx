"use client";

import { useEffect, useRef, useState } from "react";
import { useAudioPlayerContext } from "react-use-audio-player";
import { toast } from "sonner";
import {
  useAudioQueue,
  usePlayback,
  usePlaybackRate,
} from "@/hooks/use-audio-queue";
import { sleepTimerAtom } from "@/hooks/use-sleep-timer";
import { useAtom } from "jotai";
import { audioFormat, currentTrack, PersistedQueue } from "@/lib/audio/queue";
import {
  LS_AUDIO_PLAYER_VOLUME,
  LS_AUDIO_QUEUE,
  LS_AUDIO_QUEUE_POSITION,
  RECORDING_TOAST,
} from "@/lib/constants";
import { useRecordAhead } from "./use-record-ahead";

const SAVE_POSITION_EVERY_MS = 5000;
const SEEK_STEP = 10;

/**
 * Loaded while there is nothing to play. Safari only plays what a tap asked
 * for, and a verse that is recorded first comes too late to count. Howler
 * makes the audio element it has loaded usable for good at the first tap, so
 * there has to be one by then.
 */
const SILENCE =
  "data:audio/wav;base64,UklGRnQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YVAAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==";

const readJson = <T,>(key: string): T | null => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
};

const writeJson = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full or unavailable: the queue just won't survive a reload
  }
};

/**
 * Drives the one audio element from the play queue. Mounted once in the app
 * layout and renders nothing — the visible players only read state and
 * dispatch queue actions, so any number of them can be on screen.
 *
 * Also keeps the queue across reloads and feeds the OS media controls
 * (lock screen, headset buttons, keyboard media keys).
 */
export default function AudioEngine() {
  const player = useAudioPlayerContext();
  const [queue, dispatch] = useAudioQueue();
  const { play, pause, isPlaying } = usePlayback();
  const [rate] = usePlaybackRate();
  const [sleepTimer, setSleepTimer] = useAtom(sleepTimerAtom);
  const current = currentTrack(queue);
  useRecordAhead();

  // the player's methods are re-created on every render; effects and OS
  // callbacks reach the latest ones through these
  const playerRef = useRef(player);
  playerRef.current = player;
  const queueRef = useRef(queue);
  queueRef.current = queue;
  const rateRef = useRef(rate);
  rateRef.current = rate;
  const sleepTimerRef = useRef(sleepTimer);
  sleepTimerRef.current = sleepTimer;

  const loadedSrc = useRef<string | null>(null);
  const failedSrc = useRef<string | null>(null);
  const handledToken = useRef(queue.playToken);
  /** When the gap before the current track is over */
  const startsAt = useRef(0);
  /** The play token of the track that was started after waiting */
  const startedToken = useRef(-1);
  const [hydrated, setHydrated] = useState(false);

  // bring back the queue of the previous visit, paused where it was left
  useEffect(() => {
    const saved = readJson<PersistedQueue>(LS_AUDIO_QUEUE);
    if (saved?.tracks?.length && queueRef.current.tracks.length === 0) {
      const at = readJson<{ src: string; position: number }>(
        LS_AUDIO_QUEUE_POSITION,
      );
      const resumeSrc = saved.tracks[saved.index]?.src;
      dispatch({
        type: "restore",
        saved,
        resumeAt: at && at.src === resumeSrc ? at.position || 0 : 0,
      });
    }
    setHydrated(true);
  }, [dispatch]);

  useEffect(() => {
    if (!hydrated) return;
    const saved: PersistedQueue = {
      tracks: queue.tracks,
      index: queue.index,
      repeat: queue.repeat,
      repeatTarget: queue.repeatTarget,
      repeatForCount: queue.repeatForCount,
      source: queue.source,
    };
    writeJson(LS_AUDIO_QUEUE, saved);
  }, [
    hydrated,
    queue.tracks,
    queue.index,
    queue.repeat,
    queue.repeatTarget,
    queue.repeatForCount,
    queue.source,
  ]);

  // Enforce sleep timer duration even when navigating between pages
  useEffect(() => {
    if (sleepTimer.mode !== "duration") return;
    const check = () => {
      if (Date.now() >= sleepTimer.endsAt) {
        playerRef.current.pause();
        dispatch({ type: "hold" });
        setSleepTimer({ mode: "off" });
        toast.info("Sleep timer ended — playback paused");
      }
    };
    check();
    const id = window.setInterval(check, 1000);
    return () => window.clearInterval(id);
  }, [sleepTimer, dispatch, setSleepTimer]);

  // load / start whatever the queue points at; what has to wait is loaded
  // now and started below
  const src = current && !current.unrecorded ? current.src : null;
  useEffect(() => {
    const p = playerRef.current;
    const { resumeAt, playToken, delay, waiting } = queueRef.current;
    const autoplay = queueRef.current.autoplay && !waiting;
    const restart = handledToken.current !== playToken;
    handledToken.current = playToken;
    if (restart) startsAt.current = Date.now() + delay * 1000;

    if (!src) {
      if (loadedSrc.current !== SILENCE) {
        loadedSrc.current = SILENCE;
        p.load(SILENCE, { html5: true, format: "wav" });
      }
      return;
    }

    // same file again: repeat-one, a one-track queue, "play" on the current
    if (loadedSrc.current === src) {
      if (!restart) return;
      if (autoplay) {
        p.seek(0);
        p.play();
      } else {
        p.stop();
      }
      return;
    }

    loadedSrc.current = src;
    const volume = readJson<number>(LS_AUDIO_PLAYER_VOLUME);
    p.load(src, {
      autoplay,
      // streamed through an <audio> element: starts before the file is fully
      // downloaded and keeps playing with the screen locked
      html5: true,
      format: audioFormat(src),
      initialVolume: typeof volume === "number" ? volume : 1,
      initialRate: rateRef.current,
      loop: false,
      onload: () => {
        if (resumeAt > 0) playerRef.current.seek(resumeAt);
      },
      onend: () => {
        if (sleepTimerRef.current.mode === "end-of-track") {
          setSleepTimer({ mode: "off" });
          dispatch({ type: "hold" });
          toast.info("Sleep timer ended — track finished");
          return;
        }
        dispatch({ type: "ended" });
      },
    });
  }, [src, queue.playToken, dispatch, setSleepTimer]);

  // start what had to wait, once it is recorded and the gap is over. Howler
  // never gets to a play() that comes before the file is ready.
  const ready = !!src && player.src === src && player.isReady;
  useEffect(() => {
    if (!queue.waiting || !ready) return;
    const timer = window.setTimeout(
      () => {
        startedToken.current = queue.playToken;
        playerRef.current.play();
      },
      Math.max(0, startsAt.current - Date.now()),
    );
    return () => window.clearTimeout(timer);
  }, [queue.waiting, queue.playToken, ready, src]);
  useEffect(() => {
    if (
      queue.waiting &&
      player.isPlaying &&
      startedToken.current === queue.playToken
    ) {
      dispatch({ type: "started" });
    }
  }, [queue.waiting, queue.playToken, player.isPlaying, dispatch]);

  useEffect(() => {
    playerRef.current.setRate(rate);
  }, [rate]);

  useEffect(() => {
    if (!queue.problem) return;
    toast.error(`The voice could not read this verse: ${queue.problem}`, {
      id: RECORDING_TOAST,
    });
  }, [queue.problem]);

  // a file that cannot be played must not stall a whole chapter
  useEffect(() => {
    if (!player.error || !current || player.src !== current.src) return;
    if (player.isReady) {
      // the file is fine but the browser wants a tap first: skipping would
      // run through all the others in silence
      dispatch({ type: "hold" });
      toast.info("Press play to go on. The browser stopped the audio.");
      return;
    }
    if (failedSrc.current === current.src && !queue.waiting) return;
    failedSrc.current = current.src;
    toast.error(`Could not play "${current.title}"`);
    const q = queueRef.current;
    if (q.autoplay && q.index < q.tracks.length - 1) {
      dispatch({ type: "next" });
    } else {
      dispatch({ type: "hold" });
    }
  }, [
    player.error,
    player.src,
    player.isReady,
    queue.waiting,
    current,
    dispatch,
  ]);

  // remember how far into the track we are
  useEffect(() => {
    if (!hydrated || !src) return;
    const save = () => {
      const position = playerRef.current.getPosition();
      if (typeof position === "number") {
        writeJson(LS_AUDIO_QUEUE_POSITION, { src, position });
      }
    };
    if (!player.isPlaying) {
      // paused: keep the exact spot (but not the 0 of a track still loading)
      if (player.isReady) save();
      return;
    }
    const timer = window.setInterval(save, SAVE_POSITION_EVERY_MS);
    return () => window.clearInterval(timer);
  }, [hydrated, src, player.isPlaying, player.isReady]);

  // OS media controls
  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) {
      return;
    }
    const seekBy = (seconds: number) => {
      const p = playerRef.current;
      const target = p.getPosition() + seconds;
      p.seek(Math.max(0, p.duration ? Math.min(p.duration, target) : target));
    };
    const handlers: [MediaSessionAction, MediaSessionActionHandler][] = [
      ["play", play],
      ["pause", pause],
      ["previoustrack", () => dispatch({ type: "prev" })],
      ["nexttrack", () => dispatch({ type: "next" })],
      ["seekbackward", (d) => seekBy(-(d.seekOffset || SEEK_STEP))],
      ["seekforward", (d) => seekBy(d.seekOffset || SEEK_STEP)],
      [
        "seekto",
        (d) => {
          if (typeof d.seekTime === "number") {
            playerRef.current.seek(d.seekTime);
          }
        },
      ],
    ];
    for (const [action, handler] of handlers) {
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch {
        // not every browser knows every action
      }
    }
    return () => {
      for (const [action] of handlers) {
        try {
          navigator.mediaSession.setActionHandler(action, null);
        } catch {}
      }
    };
  }, [dispatch, play, pause]);

  const sourceLabel = queue.source?.label;
  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) {
      return;
    }
    if (!current || typeof MediaMetadata === "undefined") {
      navigator.mediaSession.metadata = null;
      return;
    }
    navigator.mediaSession.metadata = new MediaMetadata({
      title: current.title,
      artist: current.subtitle ?? "",
      album: sourceLabel ?? "",
      artwork: [
        { src: "/pwa-192x192.png", sizes: "192x192", type: "image/png" },
        { src: "/pwa-512x512.png", sizes: "512x512", type: "image/png" },
      ],
    });
  }, [current, sourceLabel]);

  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) {
      return;
    }
    navigator.mediaSession.playbackState = !current
      ? "none"
      : isPlaying
        ? "playing"
        : "paused";
  }, [current, isPlaying]);

  return null;
}
