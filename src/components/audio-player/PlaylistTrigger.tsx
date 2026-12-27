import { Button } from "@/components/ui/button";
import { MdOutlineFeaturedPlayList as PlaylistIcon } from "react-icons/md";
import { useAudioQueueSize, usePlayback } from "@/hooks/use-audio-queue";
import { Badge } from "../ui/badge";
import { usePlaylistSheet } from "@/hooks/use-playlist-sheet";
import { cn } from "@/lib/utils";

/** Top-bar button that opens the queue; always there, even when it is empty. */
export function PlaylistTrigger({ className }: { className?: string }) {
  const songCount = useAudioQueueSize();
  const { isPlaying } = usePlayback();
  const { setIsOpen } = usePlaylistSheet();

  return (
    <Button
      variant="ghost"
      size="icon"
      title="Queue"
      aria-label={`Open the queue (${songCount} tracks)`}
      className={cn(
        "relative size-10 touch-manipulation",
        isPlaying && "text-primary",
        className,
      )}
      onClick={() => setIsOpen(true)}
    >
      <PlaylistIcon className="size-5" />
      {songCount > 0 && (
        <Badge
          variant="secondary"
          className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center p-0 px-1 text-[10px]"
        >
          {songCount > 999 ? "999+" : songCount}
        </Badge>
      )}
    </Button>
  );
}
