import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import Link from "next/link";
import { memo, useCallback, useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MdOutlineFeaturedPlayList as PlaylistIcon } from "react-icons/md";
import {
  BookOpenText,
  ListMusic,
  Loader2,
  PauseCircle as PauseIcon,
  PlayCircle as PlayIcon,
  Plus,
  Save,
  Trash2,
  X as RemoveIcon,
} from "lucide-react";
import { toast } from "sonner";
import { useAudioQueue, usePlayback } from "@/hooks/use-audio-queue";
import { useLanguageAtomValue } from "@/hooks/use-config";
import { usePlaylistSheet } from "@/hooks/use-playlist-sheet";
import {
  deletePlaylist,
  listPlaylists,
  loadPlaylistTracks,
  saveQueueAsPlaylist,
  type SavedPlaylistSummary,
} from "@/app/actions/playlist-actions";
import { currentTrack, Track } from "@/lib/audio/queue";
import { cn } from "@/lib/utils";
import { Separator } from "../ui/separator";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import PlaylistControls from "./PlaylistControls";
import AudioControls from "./AudioControls";
import AudioPlayExtrasBar from "./AudioPlayExtrasBar";

const PLAYLISTS_QUERY_KEY = ["playlists", "mine"];

/**
 * The queue and saved devotional playlists: full transport controls, Japa loop
 * count, sleep timer, current tracks, and persistent saved playlists.
 */
export function PlaylistSheet() {
  const { isOpen, setIsOpen } = usePlaylistSheet();
  const [queue, dispatch] = useAudioQueue();
  const { isPlaying, play, pause } = usePlayback();
  const language = useLanguageAtomValue();
  const queryClient = useQueryClient();
  const current = currentTrack(queue);
  const songCount = queue.tracks.length;
  const listRef = useRef<HTMLDivElement>(null);

  const [tab, setTab] = useState<"queue" | "saved">("queue");
  const [saveOpen, setSaveOpen] = useState(false);
  const [playlistName, setPlaylistName] = useState("");
  const [loadingPlaylistId, setLoadingPlaylistId] = useState<string | null>(
    null,
  );

  const { data: savedPlaylists = [], isLoading: loadingSaved } = useQuery({
    queryKey: PLAYLISTS_QUERY_KEY,
    queryFn: () => listPlaylists(),
    enabled: isOpen && tab === "saved",
    staleTime: 30_000,
  });

  const { mutate: saveCurrentQueue, isPending: savingPlaylist } = useMutation({
    mutationFn: (name: string) =>
      saveQueueAsPlaylist({
        name,
        srcs: queue.tracks.map((t) => t.src),
      }),
    onSuccess: (created) => {
      toast.success(`Saved playlist "${created.name}"`);
      setSaveOpen(false);
      setPlaylistName("");
      void queryClient.invalidateQueries({ queryKey: PLAYLISTS_QUERY_KEY });
      setTab("saved");
    },
    onError: (err) =>
      toast.error(
        err instanceof Error ? err.message : "Could not save playlist",
      ),
  });

  const { mutate: removePlaylist, isPending: deletingPlaylist } = useMutation({
    mutationFn: (id: string) => deletePlaylist(id),
    onSuccess: () => {
      toast.success("Playlist deleted");
      void queryClient.invalidateQueries({ queryKey: PLAYLISTS_QUERY_KEY });
    },
    onError: () => toast.error("Could not delete playlist"),
  });

  const handleLoadPlaylist = async (
    playlist: SavedPlaylistSummary,
    mode: "play" | "enqueue",
  ) => {
    setLoadingPlaylistId(playlist.id);
    try {
      const loaded = await loadPlaylistTracks(playlist.id, language);
      if (loaded.tracks.length === 0) {
        toast.info("This playlist has no tracks");
        return;
      }
      if (mode === "play") {
        dispatch({
          type: "play",
          tracks: loaded.tracks,
          source: { label: loaded.name },
        });
        setTab("queue");
      } else {
        dispatch({ type: "enqueue", tracks: loaded.tracks });
        toast.success(`Added "${loaded.name}" to queue`);
      }
    } catch {
      toast.error("Could not load playlist");
    } finally {
      setLoadingPlaylistId(null);
    }
  };

  // keep the playing track in view, also right after opening
  useEffect(() => {
    if (!isOpen || tab !== "queue") return;
    const timer = window.setTimeout(() => {
      listRef.current
        ?.querySelector('[data-current="true"]')
        ?.scrollIntoView({ block: "nearest" });
    }, 50);
    return () => window.clearTimeout(timer);
  }, [isOpen, tab, queue.index]);

  const playerRef = useRef({ isPlaying, play, pause });
  playerRef.current = { isPlaying, play, pause };

  const onRowPlay = useCallback(
    (index: number, isActive: boolean) => {
      if (!isActive) return dispatch({ type: "jump", index });
      const p = playerRef.current;
      if (p.isPlaying) p.pause();
      else p.play();
    },
    [dispatch],
  );
  const onRowRemove = useCallback(
    (index: number) =>
      dispatch({
        type: "remove",
        index,
        keepPlaying: playerRef.current.isPlaying,
      }),
    [dispatch],
  );
  const close = useCallback(() => setIsOpen(false), [setIsOpen]);

  const recordedCount = queue.tracks.filter((t) => !t.unrecorded).length;

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetContent
        className="w-full max-w-md sm:max-w-lg p-0 flex flex-col h-dvh gap-0"
        side="right"
        onCloseAutoFocus={(e) => e.preventDefault()}
      >
        <SheetHeader className="p-4 pb-2 shrink-0 text-left">
          <SheetTitle className="text-xl flex items-center gap-2 pr-8">
            <PlaylistIcon className="size-5 shrink-0" />
            Audio
            {songCount > 0 && (
              <Badge variant="outline">
                {songCount} {songCount === 1 ? "track" : "tracks"}
              </Badge>
            )}
          </SheetTitle>
          <SheetDescription className="truncate">
            {queue.source?.label
              ? `From ${queue.source.label}`
              : "Queue and saved devotional playlists"}
          </SheetDescription>
        </SheetHeader>

        {songCount > 0 && (
          <div className="shrink-0 px-4 pb-3 flex flex-col gap-2">
            <div className="flex items-start gap-2">
              <div className="min-w-0 flex-1" aria-live="polite">
                <p className="text-sm font-medium line-clamp-2">
                  {current?.title}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {songCount > 1 ? `${queue.index + 1} / ${songCount}` : ""}
                  {songCount > 1 && current?.subtitle ? " · " : ""}
                  {current?.subtitle}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {recordedCount > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSaveOpen((prev) => !prev);
                      if (!playlistName && queue.source?.label) {
                        setPlaylistName(queue.source.label);
                      }
                    }}
                    title="Save queue as playlist"
                  >
                    <Save className="size-3.5" />
                    Save
                  </Button>
                )}
                {current?.href && (
                  <Button variant="outline" size="sm" asChild onClick={close}>
                    <Link href={current.href}>
                      <BookOpenText className="size-4" />
                      Text
                    </Link>
                  </Button>
                )}
              </div>
            </div>
            {saveOpen && (
              <form
                className="flex items-center gap-2 rounded-md border bg-muted/40 p-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (playlistName.trim()) {
                    saveCurrentQueue(playlistName.trim());
                  }
                }}
              >
                <Input
                  autoFocus
                  placeholder="Playlist name (e.g. Morning Parayana)"
                  value={playlistName}
                  onChange={(e) => setPlaylistName(e.target.value)}
                  className="h-8 text-sm"
                />
                <Button
                  type="submit"
                  size="sm"
                  className="h-8 shrink-0"
                  disabled={savingPlaylist || !playlistName.trim()}
                >
                  {savingPlaylist ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    "Save"
                  )}
                </Button>
              </form>
            )}
            <div className="flex flex-wrap items-center justify-center gap-x-2 rounded-md border p-1">
              <AudioControls />
              <Separator
                orientation="vertical"
                className="h-6 hidden min-[380px]:block"
              />
              <PlaylistControls />
            </div>
            <AudioPlayExtrasBar hideSongName />
          </div>
        )}

        <Separator className="shrink-0" />

        <Tabs
          value={tab}
          onValueChange={(v) => setTab(v as "queue" | "saved")}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="shrink-0 border-b px-4 py-2">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="queue" className="gap-1.5 text-xs sm:text-sm">
                <ListMusic className="size-3.5" />
                Queue ({songCount})
              </TabsTrigger>
              <TabsTrigger value="saved" className="gap-1.5 text-xs sm:text-sm">
                <PlaylistIcon className="size-3.5" />
                Saved Playlists
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent
            value="queue"
            ref={listRef}
            className="mt-0 flex-1 min-h-0 overflow-y-auto p-2 sm:p-4"
          >
            {songCount > 0 ? (
              <ol className="flex flex-col gap-1">
                {queue.tracks.map((track, index) => (
                  <QueueRow
                    key={track.src}
                    track={track}
                    index={index}
                    isActive={index === queue.index}
                    isPlaying={isPlaying && index === queue.index}
                    onPlay={onRowPlay}
                    onRemove={onRowRemove}
                  />
                ))}
              </ol>
            ) : (
              <div className="flex flex-col items-center justify-center h-48 text-center text-muted-foreground">
                <PlaylistIcon className="size-12" />
                <p className="mt-2">Nothing in the queue</p>
                <p className="text-sm mt-1 max-w-xs">
                  Use the play button on a verse, a chapter or a book to start
                  listening, or open a saved playlist.
                </p>
              </div>
            )}
          </TabsContent>

          <TabsContent
            value="saved"
            className="mt-0 flex-1 min-h-0 overflow-y-auto p-2 sm:p-4"
          >
            {loadingSaved ? (
              <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" />
                Loading playlists…
              </div>
            ) : savedPlaylists.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-48 text-center text-muted-foreground">
                <PlaylistIcon className="size-12" />
                <p className="mt-2">No saved playlists yet</p>
                <p className="text-sm mt-1 max-w-xs">
                  Build a queue of your favorite stotrams or chapters and tap{" "}
                  <strong>Save</strong> to keep it for daily chanting.
                </p>
              </div>
            ) : (
              <ul className="flex flex-col gap-1.5">
                {savedPlaylists.map((playlist) => {
                  const busy = loadingPlaylistId === playlist.id;
                  return (
                    <li
                      key={playlist.id}
                      className="flex items-center gap-2 rounded-md border bg-card/60 px-3 py-2"
                    >
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleLoadPlaylist(playlist, "play")}
                        className="flex min-w-0 flex-1 items-center gap-3 text-left"
                      >
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                          {busy ? (
                            <Loader2 className="size-4 animate-spin" />
                          ) : (
                            <PlayIcon className="size-5" />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium">
                            {playlist.name}
                          </span>
                          <span className="block text-xs text-muted-foreground">
                            {playlist.trackCount}{" "}
                            {playlist.trackCount === 1 ? "track" : "tracks"}
                          </span>
                        </span>
                      </button>
                      <Button
                        variant="ghost"
                        size="icon"
                        disabled={busy}
                        title="Add to queue"
                        aria-label={`Add ${playlist.name} to queue`}
                        onClick={() =>
                          void handleLoadPlaylist(playlist, "enqueue")
                        }
                        className="size-8 shrink-0"
                      >
                        <Plus className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        disabled={deletingPlaylist}
                        title="Delete playlist"
                        aria-label={`Delete ${playlist.name}`}
                        onClick={() => removePlaylist(playlist.id)}
                        className="size-8 shrink-0 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </li>
                  );
                })}
              </ul>
            )}
          </TabsContent>
        </Tabs>
      </SheetContent>
    </Sheet>
  );
}

const QueueRow = memo(function QueueRow({
  track,
  index,
  isActive,
  isPlaying,
  onPlay,
  onRemove,
}: {
  track: Track;
  index: number;
  isActive: boolean;
  isPlaying: boolean;
  onPlay: (index: number, isActive: boolean) => void;
  onRemove: (index: number) => void;
}) {
  return (
    <li
      data-current={isActive}
      className={cn(
        "flex items-center gap-1 rounded-md border border-transparent pr-1 transition-colors",
        isActive ? "bg-secondary/20 border-secondary" : "hover:bg-muted/60",
      )}
    >
      <button
        type="button"
        onClick={() => onPlay(index, isActive)}
        aria-label={`${isPlaying ? "Pause" : "Play"} ${track.title}`}
        aria-current={isActive ? "true" : undefined}
        className="flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-md px-2 py-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span
          className={cn(
            "flex w-7 shrink-0 justify-center text-xs tabular-nums text-muted-foreground",
            isActive && "text-primary",
          )}
        >
          {isPlaying ? (
            <PauseIcon className="size-5" />
          ) : isActive ? (
            <PlayIcon className="size-5" />
          ) : (
            index + 1
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">
            {track.title}
          </span>
          {track.subtitle && (
            <span className="block truncate text-xs text-muted-foreground">
              {track.subtitle}
            </span>
          )}
        </span>
      </button>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => onRemove(index)}
        aria-label={`Remove ${track.title} from the queue`}
        title="Remove from the queue"
        className="size-9 shrink-0 opacity-70 hover:opacity-100"
      >
        <RemoveIcon className="size-4" />
      </Button>
    </li>
  );
});
