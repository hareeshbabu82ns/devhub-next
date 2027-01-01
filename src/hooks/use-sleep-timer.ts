"use client";

import { useEffect, useState } from "react";
import { atom, useAtom } from "jotai";

export type SleepTimerState =
  | { mode: "off" }
  | { mode: "duration"; endsAt: number; minutes: number }
  | { mode: "end-of-track" };

export const SLEEP_TIMER_PRESETS = [15, 30, 45, 60] as const;

export const sleepTimerAtom = atom<SleepTimerState>({ mode: "off" });

export function formatSleepRemaining(remainingMs: number): string {
  const totalSec = Math.max(0, Math.ceil(remainingMs / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  if (mins >= 60) {
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    return `${hrs}h ${remMins}m`;
  }
  if (mins > 0) return `${mins}:${String(secs).padStart(2, "0")}`;
  return `${secs}s`;
}

export function useSleepTimer() {
  const [timer, setTimer] = useAtom(sleepTimerAtom);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (timer.mode !== "duration") return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [timer.mode]);

  const remainingMs =
    timer.mode === "duration" ? Math.max(0, timer.endsAt - now) : null;

  const setMinutes = (minutes: number) => {
    const current = Date.now();
    setNow(current);
    setTimer({
      mode: "duration",
      minutes,
      endsAt: current + minutes * 60_000,
    });
  };

  const setEndOfTrack = () => setTimer({ mode: "end-of-track" });
  const clearTimer = () => setTimer({ mode: "off" });

  const label =
    timer.mode === "end-of-track"
      ? "End"
      : timer.mode === "duration" && remainingMs !== null
        ? formatSleepRemaining(remainingMs)
        : null;

  return {
    timer,
    remainingMs,
    label,
    setMinutes,
    setEndOfTrack,
    clearTimer,
  };
}
