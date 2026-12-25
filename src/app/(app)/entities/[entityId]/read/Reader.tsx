"use client";

import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useAudioPlayerContext } from "react-use-audio-player";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  ArrowLeft,
  ExternalLink,
  ListTree,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Square,
  Volume2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Spinner } from "@/components/ui/spinner";
import { useSpeakText } from "@/components/inputs/SpeechFieldControls";
import { useCurrentTrack, usePlayEntity } from "@/hooks/use-audio-queue";
import {
  useLanguageAtomValue,
  useMeaningLanguageAtomValue,
} from "@/hooks/use-config";
import {
  READER_SIZE,
  READER_WIDTHS,
  saveReaderPosition,
  useReaderSettings,
} from "@/hooks/use-reader-settings";
import { LANGUAGE_FONT_FAMILY, QUERY_STALE_TIME_LONG } from "@/lib/constants";
import type {
  ReaderOutline,
  ReaderSection,
  ReaderVerse,
} from "@/lib/db/reader";
import { entityTypeLabel } from "@/lib/entity-types";
import {
  nextReaderPage,
  previousReaderPage,
  READER_PAGE_SIZE,
  readableMeaning,
  readableText,
  readerPageAt,
  sectionOffsets,
  textInScript,
  type ReaderPageRef,
} from "@/lib/reader";
import { cn } from "@/lib/utils";
import { fetchReaderVerses } from "./actions";
import ReaderSettingsButton from "./ReaderSettingsButton";

/** Above this, only the chapter is queued: a queue holds 5000 recordings. */
const MAX_QUEUED_VERSES = 4000;

/** Pixels from the top; verses are scrolled to just above it (scroll-mt-32). */
const READING_LINE = 140;

const fontOf = (language: string) =>
  LANGUAGE_FONT_FAMILY[language as keyof typeof LANGUAGE_FONT_FAMILY] ?? "";

const oneLine = (text: string) => text.replace(/\s+/g, " ").trim();

const sectionTitle = (
  outline: ReaderOutline,
  section: ReaderSection,
  language: string,
) =>
  section.titles.map((t) => oneLine(readableText(t, language))).join(" › ") ||
  oneLine(readableText(outline.title, language));

type LoadedVerse = ReaderVerse & {
  /** Position among all verses */
  index: number;
  section: number;
};

export default function Reader({
  outline,
  initialIndex,
  resumed,
}: {
  outline: ReaderOutline;
  initialIndex: number;
  /** Opened where reading stopped last time */
  resumed: boolean;
}) {
  const router = useRouter();
  const language = useLanguageAtomValue();
  const meaningLanguage = useMeaningLanguageAtomValue();
  const [settings, updateSettings] = useReaderSettings();
  const { sections, total } = outline;
  const offsets = useMemo(() => sectionOffsets(sections), [sections]);

  // where the text was opened; jumping elsewhere starts a new list there
  const [start, setStart] = useState(initialIndex);
  const [current, setCurrent] = useState(initialIndex);
  const currentRef = useRef(current);

  const verses = useInfiniteQuery({
    queryKey: ["entity", outline.id, "reader", start - (start % READER_PAGE_SIZE)],
    queryFn: ({ pageParam: { section, skip } }) =>
      fetchReaderVerses(sections[section].id, skip, READER_PAGE_SIZE),
    initialPageParam: readerPageAt(sections, start) as ReaderPageRef,
    getNextPageParam: (_, __, last) => nextReaderPage(sections, last),
    getPreviousPageParam: (_, __, first) => previousReaderPage(sections, first),
    staleTime: QUERY_STALE_TIME_LONG,
  });
  const {
    data,
    fetchNextPage,
    fetchPreviousPage,
    hasNextPage,
    hasPreviousPage,
    isFetchingNextPage,
    isFetchingPreviousPage,
  } = verses;

  const loaded = useMemo<LoadedVerse[]>(
    () =>
      (data?.pages ?? []).flatMap((page, i) => {
        const { section } = data!.pageParams[i] as ReaderPageRef;
        return page.map((verse) => ({
          ...verse,
          section,
          index: offsets[section] + verse.number - 1,
        }));
      }),
    [data, offsets],
  );
  const loadedRef = useRef(loaded);
  loadedRef.current = loaded;

  /* ---------- scrolling ---------- */

  const listRef = useRef<HTMLDivElement>(null);
  const scrollToVerse = useCallback(
    (index: number, behavior: ScrollBehavior = "smooth") =>
      listRef.current
        ?.querySelector(`[data-index="${index}"]`)
        ?.scrollIntoView({ block: "start", behavior }),
    [],
  );

  // once per list: go to the verse it was opened at
  const arrivedAt = useRef<number | null>(null);
  const hasVerses = loaded.length > 0;
  useLayoutEffect(() => {
    if (!hasVerses || arrivedAt.current === start) return;
    arrivedAt.current = start;
    if (start === 0) window.scrollTo({ top: 0 });
    else scrollToVerse(start, "instant");
  }, [hasVerses, start, scrollToVerse]);

  // verses added above must not push away the one being read: the page moves
  // by as much as the list has grown since it was last measured
  const heightRef = useRef(0);
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const observer = new ResizeObserver(() => {
      heightRef.current = list.offsetHeight;
    });
    observer.observe(list);
    return () => observer.disconnect();
  }, []);
  const firstIndex = loaded[0]?.index;
  const addingAbove = useRef(false);
  useLayoutEffect(() => {
    if (!addingAbove.current || !listRef.current) return;
    addingAbove.current = false;
    window.scrollBy({
      top: listRef.current.offsetHeight - heightRef.current,
      behavior: "instant",
    });
  }, [firstIndex]);
  const loadEarlier = () => {
    addingAbove.current = true;
    void fetchPreviousPage();
  };

  // other sizes and more or less text: stay with the same verse
  const layout = [
    settings.size,
    settings.spacing,
    settings.width,
    settings.secondScript,
    settings.meaning,
    language,
  ].join();
  const lastLayout = useRef(layout);
  useLayoutEffect(() => {
    if (lastLayout.current === layout) return;
    lastLayout.current = layout;
    scrollToVerse(currentRef.current, "instant");
  }, [layout, scrollToVerse]);

  // the verse just below the toolbar is the one being read
  useEffect(() => {
    const list = listRef.current;
    if (!list || !hasVerses) return;
    const rows = [...list.querySelectorAll<HTMLElement>("[data-index]")];
    let frame = 0;
    const update = () => {
      frame = 0;
      // rows are in order, so the last one starting above the line is found
      // by halving instead of measuring them all
      let low = 0;
      let high = rows.length - 1;
      while (low < high) {
        const middle = Math.ceil((low + high) / 2);
        if (rows[middle].getBoundingClientRect().top <= READING_LINE) {
          low = middle;
        } else {
          high = middle - 1;
        }
      }
      const index = Number(rows[low].dataset.index);
      currentRef.current = index;
      setCurrent(index);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [loaded, hasVerses]);

  useEffect(() => {
    const timer = setTimeout(() => saveReaderPosition(outline.id, current), 500);
    return () => clearTimeout(timer);
  }, [outline.id, current]);

  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const end = endRef.current;
    if (!end || !hasNextPage || isFetchingNextPage || verses.isError) return;
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && void fetchNextPage(),
      { rootMargin: "1200px" },
    );
    observer.observe(end);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage, verses.isError]);

  const goTo = useCallback(
    (index: number) => {
      const target = Math.min(Math.max(index, 0), total - 1);
      currentRef.current = target;
      setCurrent(target);
      if (loadedRef.current.some((v) => v.index === target)) {
        scrollToVerse(target);
      } else {
        arrivedAt.current = null;
        setStart(target);
      }
    },
    [total, scrollToVerse],
  );

  /* ---------- listening ---------- */

  const player = useAudioPlayerContext();
  const track = useCurrentTrack();
  const playEntity = usePlayEntity();
  const voice = useSpeakText();
  const { say, stop: stopVoice, speakingKey } = voice;
  const playingId = player.isPlaying ? track?.id : undefined;
  const heardId = speakingKey ?? playingId;
  const heard = useMemo(
    () => (heardId ? loaded.find((v) => v.id === heardId) : undefined),
    [loaded, heardId],
  );
  const heardIndex = heard?.index;

  useEffect(() => {
    if (heardIndex === undefined || !settings.follow) return;
    scrollToVerse(heardIndex);
    // the next recording must find its verse on the page
    const last = loadedRef.current[loadedRef.current.length - 1];
    if (last && last.index - heardIndex < 5) void fetchNextPage();
  }, [heardIndex, settings.follow, scrollToVerse, fetchNextPage]);

  /** Reads on with the voice, verse after verse, until it is stopped. */
  const readFrom = useCallback(
    async (index: number) => {
      let at = index;
      const next = () => {
        const verse = loadedRef.current.find((v) => v.index === at);
        if (!verse) return undefined;
        at++;
        return { key: verse.id, text: readableText(verse.text, language) };
      };
      const first = next();
      if (first) {
        await say(first.key, first.text, language, { verse: true, next });
      }
    },
    [language, say],
  );

  const playFrom = useCallback(
    (verse: LoadedVerse) => {
      if (!verse.audio) {
        void readFrom(verse.index);
        return;
      }
      stopVoice();
      void playEntity(
        total <= MAX_QUEUED_VERSES ? outline.id : sections[verse.section].id,
        "parts",
        { fromId: verse.id },
      );
    },
    [outline.id, playEntity, readFrom, sections, stopVoice, total],
  );

  // the verse rows are memoised, so they get one stable handler
  const latest = useRef({ playFrom, heardId, player, stopVoice, speakingKey });
  latest.current = { playFrom, heardId, player, stopVoice, speakingKey };
  const toggleVerse = useCallback((verse: LoadedVerse) => {
    const now = latest.current;
    if (now.heardId !== verse.id) now.playFrom(verse);
    else if (now.speakingKey) now.stopVoice();
    else now.player.pause();
  }, []);

  const toggleListening = () => {
    if (speakingKey) return stopVoice();
    if (player.isPlaying) return player.pause();
    const verse = loaded.find((v) => v.index === current) ?? loaded[0];
    if (!verse) return;
    if (track?.id === verse.id) return player.play();
    if (!verse.audio && !voice.supported) {
      toast.info("This verse has no recording");
      return;
    }
    playFrom(verse);
  };

  /* ---------- focus ---------- */

  const [focused, setFocused] = useState(false);
  const toggleFocus = () => {
    const next = !focused;
    setFocused(next);
    // not available everywhere (iPhone); hiding the menus still helps there
    if (next) document.documentElement.requestFullscreen?.().catch(() => {});
    else if (document.fullscreenElement) void document.exitFullscreen();
  };
  useEffect(() => {
    if (!focused) return;
    const root = document.documentElement;
    root.dataset.readerFocus = "";
    let wasFullscreen = false;
    const onChange = () => {
      if (document.fullscreenElement) wasFullscreen = true;
      else if (wasFullscreen) setFocused(false);
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      delete root.dataset.readerFocus;
      if (document.fullscreenElement) void document.exitFullscreen();
    };
  }, [focused]);

  /* ---------- keys ---------- */

  const keys = useRef<Record<string, () => void>>({});
  const resize = (by: number) =>
    updateSettings({
      size: Math.min(
        READER_SIZE.max,
        Math.max(READER_SIZE.min, settings.size + by),
      ),
    });
  keys.current = {
    j: () => goTo(current + 1),
    k: () => goTo(current - 1),
    p: toggleListening,
    f: toggleFocus,
    m: () => updateSettings({ meaning: !settings.meaning }),
    "+": () => resize(READER_SIZE.step),
    "=": () => resize(READER_SIZE.step),
    "-": () => resize(-READER_SIZE.step),
    ...(focused ? { Escape: toggleFocus } : {}),
  };
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
      const target = e.target as HTMLElement;
      if (
        target.closest(
          "input, textarea, select, [contenteditable=true], [role=dialog], [role=menu], [role=listbox]",
        )
      ) {
        return;
      }
      const action = keys.current[e.key];
      if (!action) return;
      e.preventDefault();
      action();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  /* ---------- page ---------- */

  const currentSection = readerPageAt(sections, current).section;
  const title = oneLine(readableText(outline.title, language));
  const listening = !!speakingKey || player.isPlaying;
  const many = sections.length > 1;

  return (
    <div className="flex w-full min-w-0 flex-col">
      <div
        className={cn(
          "sticky z-10 -mx-2 border-b bg-background/90 px-2 backdrop-blur-md sm:-mx-3 sm:px-3 md:-mx-4 md:px-4",
          focused ? "top-0" : "top-14",
        )}
      >
        <div className="flex h-12 items-center gap-1 sm:gap-2">
          <Button
            variant="ghost"
            size="icon"
            title="Back"
            aria-label="Back"
            onClick={() => router.back()}
          >
            <ArrowLeft className="size-4" />
          </Button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-base leading-tight">{title}</h1>
            <p className="truncate text-xs text-muted-foreground">
              {many &&
                `${sectionTitle(outline, sections[currentSection], language)} · `}
              <span className="tabular-nums">
                {current - offsets[currentSection] + 1} of{" "}
                {sections[currentSection].count}
              </span>
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            title={listening ? "Pause (P)" : "Listen from here (P)"}
            aria-label={listening ? "Pause" : "Listen from here"}
            onClick={toggleListening}
          >
            {listening ? (
              <Pause className="size-4" />
            ) : (
              <Play className="size-4" />
            )}
          </Button>
          {many && (
            <ChapterPicker
              outline={outline}
              language={language}
              current={currentSection}
              onPick={(section) => goTo(offsets[section])}
            />
          )}
          <ReaderSettingsButton
            settings={settings}
            onChange={updateSettings}
            language={language}
            canChooseVoice={voice.servers.speak}
          />
          <Button
            variant="ghost"
            size="icon"
            title={focused ? "Leave focus mode (F)" : "Focus mode (F)"}
            aria-label={focused ? "Leave focus mode" : "Focus mode"}
            aria-pressed={focused}
            onClick={toggleFocus}
          >
            {focused ? (
              <Minimize2 className="size-4" />
            ) : (
              <Maximize2 className="size-4" />
            )}
          </Button>
        </div>
        <div
          role="progressbar"
          aria-label="How far you have read"
          aria-valuemin={1}
          aria-valuemax={total}
          aria-valuenow={current + 1}
          className="absolute inset-x-0 -bottom-px h-0.5"
        >
          <div
            className="h-full bg-primary transition-[width]"
            style={{ width: `${((current + 1) / total) * 100}%` }}
          />
        </div>
      </div>

      <div
        ref={listRef}
        className={cn(
          "mx-auto w-full pb-[40vh] [overflow-anchor:none]",
          READER_WIDTHS[settings.width].className,
        )}
      >
        {hasPreviousPage && (
          <div className="flex flex-wrap items-center justify-center gap-2 py-4">
            <Button
              variant="outline"
              disabled={isFetchingPreviousPage}
              onClick={loadEarlier}
            >
              {isFetchingPreviousPage && <Spinner className="size-4" />}
              Show earlier verses
            </Button>
            {resumed && start === initialIndex && (
              <Button variant="ghost" onClick={() => goTo(0)}>
                Start from the beginning
              </Button>
            )}
          </div>
        )}
        {loaded.map((verse) => (
          <div key={`${verse.section}-${verse.id}`}>
            {verse.number === 1 && many && (
              <h2 className="pb-2 pt-10 text-center text-2xl">
                {sectionTitle(outline, sections[verse.section], language)}
              </h2>
            )}
            <VerseRow
              verse={verse}
              href={`/entities/${sections[verse.section].id}/child/${verse.id}`}
              language={language}
              secondScript={settings.secondScript}
              meaningLanguage={settings.meaning ? meaningLanguage : null}
              size={settings.size}
              spacing={settings.spacing}
              centered={settings.centered}
              state={
                heardId === verse.id
                  ? "heard"
                  : verse.index === current
                    ? "current"
                    : "idle"
              }
              canSpeak={voice.supported}
              onToggle={toggleVerse}
            />
          </div>
        ))}
        <div ref={endRef} className="flex justify-center py-10 text-sm text-muted-foreground">
          {verses.isError ? (
            <Button variant="outline" onClick={() => void fetchNextPage()}>
              Could not load more. Try again
            </Button>
          ) : verses.isLoading || isFetchingNextPage ? (
            <Spinner className="size-5" />
          ) : hasNextPage ? null : (
            <span>
              End of this {entityTypeLabel(outline.type).toLowerCase()}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function ChapterPicker({
  outline,
  language,
  current,
  onPick,
}: {
  outline: ReaderOutline;
  language: string;
  current: number;
  onPick: (section: number) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          title="Go to a chapter"
          aria-label="Go to a chapter"
        >
          <ListTree className="size-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 max-w-[calc(100vw-1rem)] p-0">
        <Command defaultValue={String(current)}>
          <CommandInput placeholder="Go to…" />
          <CommandList>
            <CommandEmpty>Nothing found</CommandEmpty>
            {outline.sections.map((section, i) => (
              <CommandItem
                key={section.id}
                value={String(i)}
                // found by its title in any script
                keywords={section.titles.flat().map((t) => t.value)}
                onSelect={() => {
                  setOpen(false);
                  onPick(i);
                }}
              >
                <span
                  className={cn(
                    "min-w-0 flex-1 truncate",
                    i === current && "font-semibold text-primary",
                  )}
                >
                  {sectionTitle(outline, section, language)}
                </span>
                <span className="text-xs tabular-nums text-muted-foreground">
                  {section.count}
                </span>
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

const VerseRow = memo(function VerseRow({
  verse,
  href,
  language,
  secondScript,
  meaningLanguage,
  size,
  spacing,
  centered,
  state,
  canSpeak,
  onToggle,
}: {
  verse: LoadedVerse;
  href: string;
  language: string;
  secondScript: string;
  /** null hides the meaning */
  meaningLanguage: string | null;
  size: number;
  spacing: number;
  centered: boolean;
  state: "heard" | "current" | "idle";
  canSpeak: boolean;
  onToggle: (verse: LoadedVerse) => void;
}) {
  const text = useMemo(
    () => readableText(verse.text, language),
    [verse.text, language],
  );
  const second = useMemo(
    () =>
      secondScript && secondScript !== language
        ? textInScript(verse.text, secondScript)
        : null,
    [verse.text, secondScript, language],
  );
  const meaning = meaningLanguage
    ? readableMeaning(verse.meaning, meaningLanguage)
    : "";
  const heard = state === "heard";

  return (
    <article
      data-index={verse.index}
      aria-current={heard || state === "current" ? "true" : undefined}
      className={cn(
        "group flex scroll-mt-32 gap-2 border-l-2 border-transparent py-5 pl-2 pr-1 transition-colors sm:gap-4 sm:pl-4",
        state === "current" && "border-border",
        heard && "border-primary bg-primary/5",
      )}
    >
      <div className="flex w-9 shrink-0 flex-col items-center gap-1 text-muted-foreground">
        <span className="text-sm tabular-nums">{verse.number}</span>
        {(verse.audio || canSpeak) && (
          <Button
            variant="ghost"
            size="icon"
            className={cn("size-8", heard && "text-primary")}
            title={
              heard
                ? "Stop"
                : verse.audio
                  ? "Play from here"
                  : "Read aloud from here"
            }
            aria-label={
              heard ? "Stop" : `Listen from verse ${verse.number}`
            }
            onClick={() => onToggle(verse)}
          >
            {heard ? (
              <Square className="size-3.5 fill-current" />
            ) : verse.audio ? (
              <Play className="size-4" />
            ) : (
              <Volume2 className="size-4" />
            )}
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon"
          className="size-8 opacity-0 focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100"
          title="Open this verse"
          aria-label={`Open verse ${verse.number}`}
          asChild
        >
          <Link href={href}>
            <ExternalLink className="size-3.5" />
          </Link>
        </Button>
      </div>
      <div className={cn("min-w-0 flex-1", centered && "text-center")}>
        <p
          className={cn("whitespace-pre-line break-words", fontOf(language))}
          style={{ fontSize: size, lineHeight: spacing }}
        >
          {text}
        </p>
        {second && (
          <p
            className={cn(
              "whitespace-pre-line break-words pt-2 text-muted-foreground",
              fontOf(secondScript),
            )}
            style={{ fontSize: Math.round(size * 0.8), lineHeight: spacing }}
          >
            {second}
          </p>
        )}
        {meaning && (
          <div
            className="markdown-content break-words pt-3 text-left text-muted-foreground"
            style={{
              fontSize: Math.max(14, Math.round(size * 0.7)),
              lineHeight: Math.max(1.5, spacing - 0.25),
            }}
          >
            <Markdown remarkPlugins={[remarkGfm]}>{meaning}</Markdown>
          </div>
        )}
      </div>
    </article>
  );
});
