import { PauseCircle as PauseIcon, PlayCircle as PlayIcon } from "lucide-react";
import {
  useAudioQueueDispatch,
  useCurrentTrack,
  usePlayback,
} from "@/hooks/use-audio-queue";
import { Track } from "@/lib/audio/queue";
import AudioControlButton from "../audio-player/AudioControlButton";
import { Spinner } from "../ui/spinner";

/**
 * Play / pause for one recording, e.g. a verse.
 *
 * It plays just this track, or jumps to it when it is already in the queue,
 * so tapping a verse of the chapter that is playing moves the playback there.
 */
const AudioPlayPauseButton = ({
  track,
  className,
}: {
  track: Track;
  className?: string;
}) => {
  const dispatch = useAudioQueueDispatch();
  const current = useCurrentTrack();
  const { isPlaying, isLoading, play, pause } = usePlayback();

  const isCurrent = current?.src === track.src;
  const isThisPlaying = isCurrent && isPlaying;

  const toggle = () => {
    if (isThisPlaying) pause();
    else if (isCurrent) play();
    else dispatch({ type: "playNow", track });
  };

  return (
    <AudioControlButton
      icon={
        isCurrent && isLoading ? (
          <Spinner className="size-5" />
        ) : isThisPlaying ? (
          <PauseIcon className="size-5" />
        ) : (
          <PlayIcon className="size-5" />
        )
      }
      label={isThisPlaying ? "Pause" : "Play"}
      title={isThisPlaying ? "Pause" : `Play ${track.title}`}
      onClick={toggle}
      isActive={isCurrent}
      className={className}
    />
  );
};

export default AudioPlayPauseButton;
