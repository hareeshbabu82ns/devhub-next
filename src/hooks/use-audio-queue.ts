import { useCallback, useRef } from "react";
import { atom, useAtom, useAtomValue, useSetAtom } from "jotai";
import { atomWithReducer, atomWithStorage } from "jotai/utils";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAudioPlayerContext } from "react-use-audio-player";
import {
  currentTrack,
  emptyQueue,
  EntityAudio,
  QueueAction,
  queueReducer,
  QueueState,
  sameFile,
} from "@/lib/audio/queue";
import { fetchAudioTracks } from "@/app/(app)/entities/actions";
import { LS_AUDIO_PLAYER_RATE } from "@/lib/constants";
import {
  loadOfflinePack,
  packAudio,
  serverOrKept,
} from "@/lib/offline-packs";
import { useLanguageAtomValue } from "./use-config";

const queueAtom = atomWithReducer<QueueState, QueueAction>(
  emptyQueue,
  queueReducer,
);
const currentTrackAtom = atom((get) => currentTrack(get(queueAtom)));
const queueSizeAtom = atom((get) => get(queueAtom).tracks.length);
const stageAtom = atom((get) => {
  const queue = get(queueAtom);
  if (queue.waiting) {
    return currentTrack(queue)?.unrecorded ? "recording" : "waiting";
  }
  return queue.autoplay ? "started" : "held";
});

export const useAudioQueue = () => useAtom(queueAtom);
export const useAudioQueueDispatch = () => useSetAtom(queueAtom);
/** The track that is loaded in the player, null when the queue is empty. */
export const useCurrentTrack = () => useAtomValue(currentTrackAtom);
export const useAudioQueueSize = () => useAtomValue(queueSizeAtom);

/** Speeds to choose from; the pitch of the voice stays the same. */
export const PLAYBACK_RATES = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

const playbackRateAtom = atomWithStorage<number>(LS_AUDIO_PLAYER_RATE, 1);

/** How fast recordings are played, remembered in this browser. */
export function usePlaybackRate() {
  const [rate, setRate] = useAtom(playbackRateAtom);
  return [PLAYBACK_RATES.includes(rate) ? rate : 1, setRate] as const;
}

/**
 * Play and pause for whatever the queue points at. Unlike the audio element
 * this counts the silence between two tracks, and the wait for one that is
 * still being recorded, as playing: a tap then stops it.
 */
export function usePlayback() {
  const player = useAudioPlayerContext();
  const dispatch = useAudioQueueDispatch();
  const src = useCurrentTrack()?.src;
  const stage = useAtomValue(stageAtom);
  const waiting = stage === "recording" || stage === "waiting";
  const ready = player.isReady && player.src === src;
  const latest = useRef({ player, waiting, ready });
  latest.current = { player, waiting, ready };

  const play = useCallback(() => {
    if (latest.current.ready) latest.current.player.play();
    else dispatch({ type: "resume" });
  }, [dispatch]);
  const pause = useCallback(() => {
    if (latest.current.waiting) dispatch({ type: "hold" });
    latest.current.player.pause();
  }, [dispatch]);

  return {
    isPlaying: player.isPlaying || waiting,
    /** It is meant to be heard but still loading or being recorded */
    isLoading:
      stage === "recording" || (stage === "started" && player.isLoading),
    play,
    pause,
  };
}

export type EntityPlayMode =
  /** Replace the queue: the entity's own recording, else what is under it. */
  | "play"
  /** Replace the queue with what is under it, even if it has a recording. */
  | "parts"
  | "next"
  | "enqueue";

/** What "play this chapter / book" resolves to. */
export const pickEntityTracks = (audio: EntityAudio, mode: EntityPlayMode) =>
  mode === "parts" || !audio.own ? audio.tracks : [audio.own];

/**
 * Looks up what can be played for an entity (cached briefly); `everyVerse`
 * includes the verses that are only recorded when their turn comes.
 */
export function useEntityAudioLoader() {
  const queryClient = useQueryClient();
  const language = useLanguageAtomValue();
  return useCallback(
    (id: string, everyVerse = false) =>
      queryClient.fetchQuery({
        queryKey: ["entityAudio", id, language, everyVerse],
        queryFn: () =>
          serverOrKept(
            () => fetchAudioTracks({ id, language, everyVerse }),
            async () => {
              const pack = await loadOfflinePack(id);
              return pack && packAudio(pack, language);
            },
          ),
        staleTime: 30_000,
        // or playing would wait for a connection instead of looking here
        networkMode: "always",
      }),
    [queryClient, language],
  );
}

/**
 * Play a chapter, a book or anything else with recordings under it.
 * `fromId` starts at that verse instead of at the top, `gap` leaves that many
 * seconds between the tracks and `everyVerse` records what has no recording.
 */
export function usePlayEntity() {
  const dispatch = useAudioQueueDispatch();
  const loadAudio = useEntityAudioLoader();

  return useCallback(
    async (
      id: string,
      mode: EntityPlayMode = "play",
      options: { fromId?: string; gap?: number; everyVerse?: boolean } = {},
    ) => {
      let audio: EntityAudio;
      try {
        audio = await loadAudio(id, options.everyVerse);
      } catch {
        toast.error("Could not load the audio");
        return false;
      }
      const startsInside =
        !!options.fromId && audio.tracks.some((t) => t.id === options.fromId);
      const tracks = pickEntityTracks(audio, startsInside ? "parts" : mode);
      if (tracks.length === 0) {
        toast.error("No audio found here");
        return false;
      }
      const count = `${tracks.length} ${tracks.length === 1 ? "track" : "tracks"}`;
      if (mode === "next") {
        dispatch({ type: "playNext", tracks });
        toast.success(`${count} will play next`);
      } else if (mode === "enqueue") {
        dispatch({ type: "enqueue", tracks });
        toast.success(`${count} added to the queue`);
      } else {
        dispatch({
          type: "play",
          tracks,
          startIndex: startsInside
            ? tracks.findIndex((t) => t.id === options.fromId)
            : 0,
          source: { id, label: audio.label, gap: options.gap },
        });
      }
      return true;
    },
    [dispatch, loadAudio],
  );
}

/**
 * For a recording that was deleted: stops it if it is the one loaded in the
 * player and takes it out of the queue.
 */
export function usePurgeTrack() {
  const dispatch = useAudioQueueDispatch();
  const current = useCurrentTrack();
  const player = useAudioPlayerContext();

  return (id: string, src?: string) => {
    const isLoaded =
      !!current &&
      (current.id === id || (!!src && sameFile(current.src, src)));
    if (isLoaded) player.stop();
    dispatch({ type: "removeTrack", id, src });
  };
}
