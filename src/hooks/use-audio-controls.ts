import { useCallback } from "react";
import { useAudioPlayerContext } from "react-use-audio-player";
import { currentTrack, hasNext, hasPrev, roundFinished } from "@/lib/audio/queue";
import { useAudioQueue, usePlayback } from "./use-audio-queue";

/** "Previous" restarts the track once it is further in than this (seconds). */
const RESTART_AFTER = 3;

/**
 * Transport and queue controls shared by every player surface (top bar,
 * sidebar, phone bar, queue sheet), so they all behave the same.
 */
export function useAudioControls() {
  const { getPosition, seek, duration } = useAudioPlayerContext();
  const { play, pause, isPlaying, isLoading } = usePlayback();
  const [queue, dispatch] = useAudioQueue();

  const current = currentTrack(queue);
  const hasSongs = queue.tracks.length > 0;

  const handlePlayPause = useCallback(() => {
    if (isPlaying) pause();
    else play();
  }, [isPlaying, pause, play]);

  const handleNext = useCallback(() => dispatch({ type: "next" }), [dispatch]);

  const handlePrevious = useCallback(() => {
    // like any music player: first press goes back to the start of the track
    if (getPosition() > RESTART_AFTER) seek(0);
    else dispatch({ type: "prev" });
  }, [dispatch, getPosition, seek]);

  const handleSeekRelative = useCallback(
    (seconds: number) => {
      let position = getPosition() + seconds;
      if (duration && position > duration) position = duration;
      if (position < 0) position = 0;
      seek(position);
    },
    [getPosition, seek, duration],
  );

  const handleCycleRepeat = useCallback(
    () => dispatch({ type: "cycleRepeat" }),
    [dispatch],
  );

  const handleSetRepeatTarget = useCallback(
    (target: number | null) => dispatch({ type: "setRepeatTarget", target }),
    [dispatch],
  );

  const handleResetRepeatCount = useCallback(
    () => dispatch({ type: "resetRepeatCount" }),
    [dispatch],
  );

  const handleClearPlaylist = useCallback(
    () => dispatch({ type: "clear" }),
    [dispatch],
  );

  return {
    isPlaying,
    isLoading,
    current,
    index: queue.index,
    count: queue.tracks.length,
    source: queue.source,
    canGoNext: hasNext(queue),
    // going "back" inside a track is always possible
    canGoPrevious: hasSongs && (hasPrev(queue) || queue.index === 0),
    hasSongs,
    repeat: queue.repeat,
    repeatTarget: queue.repeatTarget,
    // a complete round shows as such until the next one is being played
    repeatDone: isPlaying && roundFinished(queue) ? 0 : queue.repeatDone,

    handlePlayPause,
    handleNext,
    handlePrevious,
    handleSeekRelative,
    handleCycleRepeat,
    handleSetRepeatTarget,
    handleResetRepeatCount,
    handleClearPlaylist,
  };
}
