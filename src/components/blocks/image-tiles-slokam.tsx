import { cn } from "@/lib/utils";
import { LANGUAGE_FONT_FAMILY } from "@/lib/constants";
import { entityTypeName } from "@/lib/entity-types";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useCopyToClipboard } from "usehooks-ts";
import AudioPlayPauseButton from "./AudioPlayPauseButton";
import { Artwork, hasArtwork } from "./image-tiles";
import MoreMenu from "./MoreMenu";
import { Icons } from "../utils/icons";
import { TileModel } from "@/types/entities";
import { toast } from "sonner";
import { useLanguageAtomValue, useTextSizeAtomValue } from "@/hooks/use-config";
import { useMediaQuery } from "@/hooks/use-media-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  useAudioQueueDispatch,
  useCurrentTrack,
  usePlayback,
  usePlayEntity,
} from "@/hooks/use-audio-queue";
import {
  AudioLines,
  ListEnd,
  ListPlus,
  ListVideo,
  Play,
  Trash2,
} from "lucide-react";
import { DropdownMenuItem, DropdownMenuSeparator } from "../ui/dropdown-menu";
import GenerateAudioDialog from "./GenerateAudioDialog";
import DeleteAudioDialog from "./DeleteAudioDialog";
import { Track, trackTitle } from "@/lib/audio/queue";

interface ArtSlokamTileProps extends React.HTMLAttributes<HTMLDivElement> {
  index?: number;
  model: TileModel;
  onTileClicked?: (entity: TileModel) => void;
  onDeleteClicked?: (entity: TileModel) => void;
  onEditClicked?: (model: TileModel) => void;
  onBookmarkClicked?: (model: TileModel) => void;
  /** On the page of the verse itself, in place of its number. */
  actions?: React.ReactNode;
  /** More `DropdownMenuItem`s, above the ones for the verse itself. */
  menuExtra?: React.ReactNode;
}

/**
 * A verse. Its text has the room; next to the number are only play and a menu
 * with the rest, and with a mouse those wait until it is pointed at.
 */
export const ArtSlokamTile = ({
  index = 0,
  model,
  className,
  onEditClicked,
  onDeleteClicked,
  onTileClicked,
  onBookmarkClicked,
  actions,
  menuExtra,
}: ArtSlokamTileProps) => {
  const params = useParams();
  const { entityId } = params as { entityId: string };
  const textSize = useTextSizeAtomValue();
  const language = useLanguageAtomValue();
  const [, copyToClipboard] = useCopyToClipboard();
  const isTouchDevice = useMediaQuery("(pointer: coarse)");
  const dispatch = useAudioQueueDispatch();
  const playEntity = usePlayEntity();
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const [audioDialogOpen, setAudioDialogOpen] = useState(false);
  const [confirmDeleteAudio, setConfirmDeleteAudio] = useState(false);

  const position = model.order ? model.order + 1 : index;
  const number = position.toString().padStart(3, "0");
  const track: Track = {
    id: model.id,
    src: model.audio || "",
    title: trackTitle(model.title, `Verse ${number}`),
    subtitle: [model.parentTitle, number].filter(Boolean).join(" · "),
    href: entityId ? `/entities/${entityId}/child/${model.id}` : undefined,
  };

  // the verse being recited is marked and, while playing, kept in view
  const nowPlaying = useCurrentTrack();
  const { isPlaying } = usePlayback();
  const isCurrent = !!model.audio && nowPlaying?.src === model.audio;
  const tileRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (isCurrent && isPlaying) {
      tileRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
    // only when the playing verse changes, not on every pause / resume
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isCurrent]);

  // "Verse" goes without saying; the book it is from, among bookmarks, does not
  const origin =
    model.subTitle !== entityTypeName(model.type, language) && model.subTitle;

  return (
    <div
      ref={tileRef}
      aria-current={isCurrent ? "true" : undefined}
      className={cn(
        LANGUAGE_FONT_FAMILY[language as keyof typeof LANGUAGE_FONT_FAMILY],
        "group flex gap-4 rounded-xl border border-border/50 p-4 transition-colors hover:bg-secondary/10 sm:gap-6 sm:px-6",
        // with a picture of its own the verse stands under it on a phone
        !origin && "max-sm:flex-col",
        onTileClicked && "cursor-pointer",
        isCurrent && "scroll-my-20 border-primary bg-primary/5",
        className,
      )}
      onClick={(e) => {
        if (onTileClicked) {
          e.stopPropagation();
          onTileClicked(model);
        }
      }}
    >
      {hasArtwork(model.src) && (
        <div
          className={cn(
            "relative aspect-4/5 shrink-0 self-start overflow-hidden rounded-lg bg-card shadow-sm ring-1 ring-border/60 sm:w-40",
            origin ? "w-16" : "w-full",
          )}
        >
          <Artwork
            src={model.src}
            alt=""
            sizes="(min-width: 640px) 160px, 90vw"
          />
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div
          className={`flex-1 subpixel-antialiased text-${textSize} leading-loose markdown-content`}
        >
          <Markdown remarkPlugins={[remarkGfm]}>{model.title}</Markdown>
        </div>
        <div className="flex min-h-10 items-center gap-2 font-sans text-sm text-muted-foreground">
          {position > 0 && entityId && !actions && (
            <Link
              href={`/entities/${entityId}/child/${model.id}`}
              title="Open this verse"
              aria-label={`Open verse ${position}`}
              className="-ml-2 flex size-10 items-center justify-center rounded-md tabular-nums text-primary hover:bg-accent"
              onClick={(e) => e.stopPropagation()}
            >
              {position}
            </Link>
          )}
          {model.bookmarked && (
            <Icons.bookmarkCheck
              className="size-4 shrink-0 text-primary"
              aria-label="Bookmarked"
            />
          )}
          {origin && <span className="min-w-0 truncate">{origin}</span>}
          {actions}
          {/* Stays laid out while hidden: a menu anchored to a button that
              loses its box (display: none) jumps to the top-left corner. */}
          <div
            className={cn(
              "-mr-2 ml-auto flex items-center transition-opacity",
              isTouchDevice || isCurrent || isMoreMenuOpen || !!actions
                ? "opacity-100"
                : "opacity-0 focus-within:opacity-100 group-hover:opacity-100",
            )}
            onClick={(e) => e.stopPropagation()}
          >
            {model.audio && (
              <AudioPlayPauseButton track={track} className="size-10" />
            )}
            <MoreMenu
              label={`Actions for verse ${position || ""}`.trim()}
              open={isMoreMenuOpen}
              onOpenChange={setIsMoreMenuOpen}
            >
              {menuExtra && (
                <>
                  {menuExtra}
                  <DropdownMenuSeparator />
                </>
              )}
              {model.audio && (
                <>
                  {entityId && (
                    <DropdownMenuItem
                      onClick={() =>
                        playEntity(entityId, "parts", { fromId: track.id })
                      }
                    >
                      <ListVideo /> Play from here
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem
                    onClick={() => dispatch({ type: "play", tracks: [track] })}
                  >
                    <Play /> Play only this
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => {
                      dispatch({ type: "playNext", tracks: [track] });
                      toast.success("Will play next");
                    }}
                  >
                    <ListPlus /> Play next
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => {
                      dispatch({ type: "enqueue", tracks: [track] });
                      toast.success("Added to the queue");
                    }}
                  >
                    <ListEnd /> Add to queue
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                </>
              )}
              {onBookmarkClicked && (
                <DropdownMenuItem onClick={() => onBookmarkClicked(model)}>
                  {model.bookmarked ? (
                    <Icons.bookmarkCheck />
                  ) : (
                    <Icons.bookmark />
                  )}
                  {model.bookmarked ? "Remove bookmark" : "Bookmark"}
                </DropdownMenuItem>
              )}
              <DropdownMenuItem
                onClick={() => {
                  copyToClipboard(model.title);
                  toast.info("Copied to clipboard");
                }}
              >
                <Icons.clipboard /> Copy text
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setAudioDialogOpen(true)}>
                <AudioLines />
                {model.audio ? "Change the audio…" : "Generate audio…"}
              </DropdownMenuItem>
              {model.audio && (
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onClick={() => setConfirmDeleteAudio(true)}
                >
                  <Trash2 /> Delete audio
                </DropdownMenuItem>
              )}
              {onEditClicked && (
                <DropdownMenuItem onClick={() => onEditClicked(model)}>
                  <Icons.edit /> Edit verse
                </DropdownMenuItem>
              )}
              {onDeleteClicked && (
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onClick={() => onDeleteClicked(model)}
                >
                  <Icons.trash /> Delete verse
                </DropdownMenuItem>
              )}
            </MoreMenu>
          </div>
        </div>
      </div>
      {/* mounted per opening: each one starts from the verse's text */}
      {audioDialogOpen && (
        <GenerateAudioDialog
          open
          onOpenChange={setAudioDialogOpen}
          entityId={model.id}
          title={track.title}
          subtitle={track.subtitle}
        />
      )}
      {confirmDeleteAudio && (
        <DeleteAudioDialog
          open
          onOpenChange={setConfirmDeleteAudio}
          entityId={model.id}
          audioUrl={model.audio}
        />
      )}
    </div>
  );
};
