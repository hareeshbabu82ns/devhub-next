import { useEffect, useRef } from "react";
import { useSpeechSettings } from "@/components/features/ai/use-speech-settings";
import { useAudioQueue, usePlayback } from "@/hooks/use-audio-queue";
import { useLanguageAtomValue } from "@/hooks/use-config";
import { useRecordingSaved } from "@/hooks/use-entity-invalidation";
import { currentTrack } from "@/lib/audio/queue";

/** This many tracks are made ready while the one before them is playing. */
const AHEAD = 2;

/**
 * Records what the queue is about to play and has no recording yet, one
 * verse at a time and a little ahead of the listener. The server keeps each
 * recording, so a verse is only ever made once.
 */
export function useRecordAhead() {
  const [queue, dispatch] = useAudioQueue();
  const { isPlaying } = usePlayback();
  const [settings] = useSpeechSettings();
  const language = useLanguageAtomValue();
  const recordingSaved = useRecordingSaved();
  const latest = useRef({ queue, settings, language });
  latest.current = { queue, settings, language };
  const job = useRef<{ id: string; controller: AbortController } | null>(null);

  const wanted = isPlaying
    ? queue.tracks
        .slice(queue.index, queue.index + 1 + AHEAD)
        .find((track) => track.unrecorded)?.id
    : undefined;
  /** The listener is waiting for it: a failed try is made again */
  const urgent = queue.waiting && currentTrack(queue)?.id === wanted;

  useEffect(() => {
    if (!wanted || job.current?.id === wanted) return;
    // skipped before it was done: what is wanted now goes first
    job.current?.controller.abort();
    const controller = new AbortController();
    const mine = (job.current = { id: wanted, controller });
    const { settings, language } = latest.current;

    const record = async () => {
      const res = await fetch("/api/ai/audio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verse",
          entityId: wanted,
          language,
          verse: { model: settings.verseModel, voice: settings.verseVoice },
          other: { model: settings.serverModel, voice: settings.serverVoice },
        }),
        signal: controller.signal,
      });
      const body = await res.json().catch(() => null);
      if (!res.ok || !body?.audio) {
        throw new Error(body?.error ?? `The request failed (${res.status})`);
      }
      return body.audio as string;
    };

    record()
      .then((src) => {
        if (job.current === mine) job.current = null;
        recordingSaved(wanted, src);
        dispatch({ type: "recorded", id: wanted, src });
      })
      .catch((error) => {
        if (job.current !== mine) return;
        job.current = null;
        const { queue } = latest.current;
        // ahead of time nobody has to know: it is tried again in its turn
        if (!queue.waiting || currentTrack(queue)?.id !== wanted) return;
        dispatch({
          type: "hold",
          problem: error instanceof Error ? error.message : "No answer",
        });
      });
  }, [wanted, urgent, dispatch, recordingSaved]);
}
