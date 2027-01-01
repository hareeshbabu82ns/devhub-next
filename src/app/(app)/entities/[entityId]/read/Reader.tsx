"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { useInfiniteQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  ListTree,
  Maximize2,
  Minimize2,
  PanelLeft,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import { useSpeakText } from "@/components/inputs/SpeechFieldControls";
import {
  useAudioQueue,
  usePlayback,
  usePlaybackRate,
  usePlayEntity,
} from "@/hooks/use-audio-queue";
import {
  useLanguageAtomValue,
  useMeaningLanguageAtomValue,
} from "@/hooks/use-config";
import {
  READER_SIZE,
  READER_WIDTHS,
  useReaderSettings,
} from "@/hooks/use-reader-settings";
import { useOfflinePack } from "@/hooks/use-offline-pack";
import { useRememberPlace } from "@/hooks/use-reading-place";
import { currentTrack } from "@/lib/audio/queue";
import { QUERY_STALE_TIME_LONG, RECORDING_TOAST } from "@/lib/constants";
import type { ReaderOutline, ReaderVerse } from "@/lib/db/reader";
import { entityTypeLabel } from "@/lib/entity-types";
import {
  groupByPart,
  nextReaderPage,
  previousReaderPage,
  READER_PAGE_SIZE,
  readableMeaning,
  readableText,
  readerPageAt,
  sectionOffsets,
  textToCopy,
  type ReaderGroup,
  type ReaderPageRef,
} from "@/lib/reader";
import {
  loadOfflinePack,
  packVerses,
  serverOrKept,
} from "@/lib/offline-packs";
import { cn } from "@/lib/utils";
import { fetchReaderVerses } from "./actions";
import ReaderContents from "./ReaderContents";
import ReaderDock from "./ReaderDock";
import ReaderSettingsButton from "./ReaderSettingsButton";
import { bookTitle, chapterTitle, partTitle } from "./titles";
import VerseRow, { type LoadedVerse } from "./VerseRow";
import VerseStudySheet, { type VerseStudyTab } from "./VerseStudySheet";

/** Above this, only the chapter is queued: a queue holds 5000 recordings. */
const MAX_QUEUED_VERSES = 4000;

/** Seconds of silence between two verses, to take the last one in. */
const VERSE_GAP = 2;

/** Pixels from the top; verses are scrolled to just above it (scroll-mt-32). */
const READING_LINE = 140;

/** This close to the bottom of the page, the text is read to its end. */
const END_MARGIN = 100;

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
  const groups = useMemo(
    () => groupByPart(sections.map((section) => partTitle(section, language))),
    [sections, language],
  );

  // where the text was opened; jumping elsewhere starts a new list there
  const [start, setStart] = useState(initialIndex);
  const [current, setCurrent] = useState(initialIndex);
  const currentRef = useRef(current);
  /** The last verses may be too short to reach the reading line */
  const [atEnd, setAtEnd] = useState(false);
  const [study, setStudy] = useState<{
    verse: LoadedVerse;
    tab: VerseStudyTab;
  } | null>(null);
  const openStudy = useCallback((verse: LoadedVerse, tab: VerseStudyTab) => {
    setStudy({ verse, tab });
  }, []);

  const verses = useInfiniteQuery({
    queryKey: ["entity", outline.id, "reader", start - (start % READER_PAGE_SIZE)],
    queryFn: ({ pageParam: { section, skip } }) => {
      const { id } = sections[section];
      return serverOrKept(
        () => fetchReaderVerses(id, skip, READER_PAGE_SIZE),
        async () => {
          const pack = await loadOfflinePack(outline.id);
          return pack && packVerses(pack, id, skip, READER_PAGE_SIZE);
        },
      );
    },
    initialPageParam: readerPageAt(sections, start) as ReaderPageRef,
    getNextPageParam: (_, __, last) => nextReaderPage(sections, last),
    getPreviousPageParam: (_, __, first) => previousReaderPage(sections, first),
    staleTime: QUERY_STALE_TIME_LONG,
    networkMode: "always",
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

  // a verse stays the same object while its page does, so that a change to
  // one of them does not draw all the others again
  const placed = useMemo(
    () => new WeakMap<ReaderVerse, LoadedVerse>(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [offsets],
  );
  const loaded = useMemo<LoadedVerse[]>(
    () =>
      (data?.pages ?? []).flatMap((page, i) => {
        const { section } = data!.pageParams[i] as ReaderPageRef;
        return page.map((verse) => {
          let known = placed.get(verse);
          if (!known) {
            const index = offsets[section] + verse.number - 1;
            placed.set(verse, (known = { ...verse, section, index }));
          }
          return known;
        });
      }),
    [data, offsets, placed],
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
    settings.contents,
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
      const { scrollHeight } = document.documentElement;
      setAtEnd(
        !hasNextPage &&
          window.scrollY + window.innerHeight >= scrollHeight - END_MARGIN,
      );
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [loaded, hasVerses, hasNextPage]);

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

  const [queue] = useAudioQueue();
  const track = currentTrack(queue);
  const player = usePlayback();
  const [rate, setRate] = usePlaybackRate();
  const rateRef = useRef(rate);
  rateRef.current = rate;
  const playEntity = usePlayEntity();
  const voice = useSpeakText();
  const { sayOn, stop: stopVoice, speakingKey, deviceSupported } = voice;
  /** The speech server reads the verses, and what it reads can be kept */
  const canRecord =
    voice.servers.speak &&
    (!!voice.settings.verseModel || voice.settings.outputEngine === "server");
  const [opening, setOpening] = useState(false);
  const playingId = player.isPlaying ? track?.id : undefined;
  const heardId = speakingKey ?? playingId;
  const preparing = opening || (!speakingKey && player.isLoading);
  const heard = useMemo(
    () => (heardId ? loaded.find((v) => v.id === heardId) : undefined),
    [loaded, heardId],
  );
  const heardIndex = heard?.index;

  useEffect(() => {
    if (heardIndex === undefined || !settings.follow) return;
    // a page that is not on screen does not scroll, but its place moves on
    currentRef.current = heardIndex;
    setCurrent(heardIndex);
    scrollToVerse(heardIndex);
    // the next recording must find its verse on the page
    const last = loadedRef.current[loadedRef.current.length - 1];
    if (last && last.index - heardIndex < 5) void fetchNextPage();
  }, [heardIndex, settings.follow, scrollToVerse, fetchNextPage]);

  const followed = settings.follow ? heardIndex : undefined;
  useRememberPlace(outline, followed ?? (atEnd ? total - 1 : current));

  /** Reads on with this device's voice until it is stopped. */
  const readFrom = (index: number) => {
    let at = index;
    void sayOn(
      {
        next: () => {
          const verse = loadedRef.current.find((v) => v.index === at);
          at++;
          if (!verse) return undefined;
          return {
            key: verse.id,
            text: readableText(verse.text, language),
            then:
              settings.bilingualAudio && meaningLanguage
                ? textToCopy(readableMeaning(verse.meaning, meaningLanguage))
                : undefined,
          };
        },
        gap: VERSE_GAP,
        rate: () => rateRef.current,
      },
      language,
    );
  };

  const playFrom = async (verse: LoadedVerse) => {
    // recordings have no meaning to read, so this device reads both
    const bilingual = settings.bilingualAudio && deviceSupported;
    if (bilingual || (!verse.audio && !canRecord)) {
      return readFrom(verse.index);
    }
    stopVoice();
    setOpening(true);
    await playEntity(
      total <= MAX_QUEUED_VERSES ? outline.id : sections[verse.section].id,
      "parts",
      { fromId: verse.id, gap: VERSE_GAP, everyVerse: canRecord },
    );
    setOpening(false);
  };

  // the verse rows are memoised, so they get one stable handler
  const latest = useRef({ playFrom, heardId, player, stopVoice, speakingKey });
  latest.current = { playFrom, heardId, player, stopVoice, speakingKey };
  const toggleVerse = useCallback((verse: LoadedVerse) => {
    const now = latest.current;
    if (now.heardId !== verse.id) void now.playFrom(verse);
    else if (now.speakingKey) now.stopVoice();
    else now.player.pause();
  }, []);

  const toggleListening = () => {
    if (speakingKey) return stopVoice();
    if (player.isPlaying) return player.pause();
    const verse = loaded.find((v) => v.index === current) ?? loaded[0];
    if (!verse) return;
    // paused in a list that was started here
    if (track?.id === verse.id && queue.source?.gap) return player.play();
    if (!verse.audio && !canRecord && !deviceSupported) {
      toast.info("This verse has no recording");
      return;
    }
    void playFrom(verse);
  };

  // the voice server let us down: this device can read on instead
  const { problem } = queue;
  useEffect(() => {
    const verse = loadedRef.current.find((v) => v.id === track?.id);
    if (!problem || !verse || !deviceSupported) return;
    toast.error(`The voice could not read this verse: ${problem}`, {
      id: RECORDING_TOAST,
      action: {
        label: "Use device voice",
        onClick: () => readFrom(verse.index),
      },
    });
    // only when the problem comes up
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [problem]);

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
  const title = bookTitle(outline, language);
  const offline = useOfflinePack(outline, title);
  const many = sections.length > 1;
  const beside = many && settings.contents && !focused;

  const [drawer, setDrawer] = useState(false);
  const contents = (className?: string) => (
    <ReaderContents
      outline={outline}
      groups={groups}
      language={language}
      current={currentSection}
      onPick={(section) => {
        setDrawer(false);
        goTo(offsets[section]);
      }}
      className={className}
    />
  );

  return (
    <div className="flex w-full min-w-0 flex-col">
      <header
        className={cn(
          "sticky z-10 -mx-2 grid h-12 grid-cols-[1fr_minmax(0,auto)_1fr] items-center gap-2 border-b bg-background/90 px-2 backdrop-blur-md sm:-mx-3 sm:px-3 md:-mx-4 md:px-4",
          focused ? "top-0" : "top-14",
        )}
      >
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            title="Back"
            aria-label="Back"
            onClick={() =>
              window.history.length > 1
                ? router.back()
                : router.push(`/entities/${outline.id}`)
            }
          >
            <ArrowLeft className="size-4" />
          </Button>
          {many && (
            <>
              {/* beside the text where there is room for both */}
              {!focused && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="hidden @5xl/main-content:inline-flex"
                  title={beside ? "Hide the contents" : "Show the contents"}
                  aria-label="Contents"
                  aria-pressed={beside}
                  onClick={() => updateSettings({ contents: !settings.contents })}
                >
                  <PanelLeft className="size-4" />
                </Button>
              )}
              <Sheet open={drawer} onOpenChange={setDrawer}>
                <SheetTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className={cn(!focused && "@5xl/main-content:hidden")}
                    title="Contents"
                    aria-label="Open the contents"
                  >
                    <ListTree className="size-4" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="flex flex-col gap-4 p-4">
                  <SheetHeader className="pr-6 text-left">
                    <SheetTitle className="font-display">{title}</SheetTitle>
                    <SheetDescription>
                      {sections.length} chapters, {total} verses
                    </SheetDescription>
                  </SheetHeader>
                  {contents("flex-1")}
                </SheetContent>
              </Sheet>
            </>
          )}
        </div>
        <div className="min-w-0 text-center">
          <h1
            className={cn(
              "truncate",
              many
                ? "font-sans text-xs text-muted-foreground"
                : "text-lg leading-tight",
            )}
          >
            {title}
          </h1>
          {many && (
            <p className="truncate font-display text-base font-medium lining-nums leading-tight">
              {chapterTitle(outline, sections[currentSection], language)}
            </p>
          )}
        </div>
        <div className="flex items-center justify-end gap-1">
          <ReaderSettingsButton
            settings={settings}
            onChange={updateSettings}
            language={language}
            canChooseVoice={voice.servers.speak}
            offline={offline}
          />
          <Button
            variant="ghost"
            size="icon"
            title={focused ? "Leave focus mode (F)" : "Only the text (F)"}
            aria-label="Focus mode"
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
      </header>

      <div
        className={cn(
          "grid flex-1",
          beside &&
            "@5xl/main-content:grid-cols-[17rem_minmax(0,1fr)] @5xl/main-content:gap-8",
        )}
      >
        {beside && (
          <aside className="sticky top-[6.5rem] hidden h-[calc(100dvh-6.5rem)] self-start border-r pr-3 pt-4 @5xl/main-content:block">
            {contents("h-full")}
          </aside>
        )}
        <div className="@container/reader min-w-0">
          <div
            ref={listRef}
            className={cn(
              "mx-auto w-full pb-[40vh] [overflow-anchor:none]",
              READER_WIDTHS[settings.width].className,
            )}
          >
            {hasPreviousPage && (
              <div className="flex flex-wrap items-center justify-center gap-2 py-6">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={isFetchingPreviousPage}
                  onClick={loadEarlier}
                >
                  {isFetchingPreviousPage && <Spinner className="size-4" />}
                  Show earlier verses
                </Button>
                {resumed && start === initialIndex && (
                  <Button variant="ghost" size="sm" onClick={() => goTo(0)}>
                    Start from the beginning
                  </Button>
                )}
              </div>
            )}
            {loaded.map((verse) => (
              <div
                key={`${verse.section}-${verse.id}`}
                data-index={verse.index}
                className="scroll-mt-32"
              >
                {verse.number === 1 && (
                  <ChapterOpening
                    outline={outline}
                    groups={groups}
                    index={verse.section}
                    language={language}
                  />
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
                  preparing={preparing && heardId === verse.id}
                  canSpeak={canRecord || deviceSupported}
                  onToggle={toggleVerse}
                  onStudy={openStudy}
                />
                {verse.number < sections[verse.section].count && (
                  <VerseDivider />
                )}
              </div>
            ))}
            <div
              ref={endRef}
              className="flex justify-center py-12 text-sm text-muted-foreground"
            >
              {verses.isError ? (
                <Button variant="outline" onClick={() => void fetchNextPage()}>
                  Could not load more. Try again
                </Button>
              ) : verses.isLoading || isFetchingNextPage ? (
                <Spinner className="size-5" />
              ) : hasNextPage ? null : (
                <div className="flex w-full flex-col items-center gap-4">
                  <Ornament />
                  End of this {entityTypeLabel(outline.type).toLowerCase()}
                </div>
              )}
            </div>
          </div>
          {hasVerses && (
            <ReaderDock
              listening={!!speakingKey || player.isPlaying}
              preparing={preparing}
              onListen={toggleListening}
              rate={rate}
              onRate={setRate}
              onStep={(by) => goTo(current + by)}
              verse={current - offsets[currentSection] + 1}
              count={sections[currentSection].count}
              onGoTo={(verse) =>
                goTo(
                  offsets[currentSection] +
                    Math.min(verse, sections[currentSection].count) -
                    1,
                )
              }
            />
          )}
        </div>
      </div>
      <VerseStudySheet
        verse={study?.verse ?? null}
        reference={
          study
            ? `${chapterTitle(outline, sections[study.verse.section], language)} · Verse ${study.verse.number}`
            : ""
        }
        href={
          study
            ? `/entities/${sections[study.verse.section].id}/child/${study.verse.id}`
            : ""
        }
        language={language}
        meaningLanguage={settings.meaning ? meaningLanguage : null}
        tab={study?.tab ?? "notes"}
        onTabChange={(tab) =>
          setStudy((prev) => (prev ? { ...prev, tab } : null))
        }
        onClose={() => setStudy(null)}
      />
    </div>
  );
}

const Ornament = () => (
  <div
    aria-hidden
    className="flex w-full max-w-xs items-center gap-3 text-xs text-primary"
  >
    <span className="rule-gilt flex-1" />✦<span className="rule-gilt flex-1" />
  </div>
);

/** Between two verses: small, so that the text stays one text. */
const VerseDivider = () => (
  <div aria-hidden className="flex items-center justify-center gap-2 py-1">
    <span className="rule-gilt w-10" />
    <span className="size-1 rotate-45 bg-primary/50" />
    <span className="rule-gilt w-10" />
  </div>
);

/** The page a chapter begins with. */
function ChapterOpening({
  outline,
  groups,
  index,
  language,
}: {
  outline: ReaderOutline;
  groups: ReaderGroup[];
  index: number;
  language: string;
}) {
  const section = outline.sections[index];
  const group = groups.find(({ from, to }) => index >= from && index <= to);
  const label = entityTypeLabel(section.type);
  return (
    <header className="flex flex-col items-center px-4 pb-6 pt-12 text-center @2xl/reader:pb-8 @2xl/reader:pt-16">
      <p className="text-eyebrow">
        {group && group.to > group.from
          ? `${label} ${index - group.from + 1} of ${group.to - group.from + 1}`
          : label}
      </p>
      {group?.label && (
        <p className="pt-3 text-muted-foreground">{group.label}</p>
      )}
      <h2 className="text-balance break-words pt-2 text-3xl lining-nums leading-tight @2xl/reader:text-5xl">
        {chapterTitle(outline, section, language)}
      </h2>
      <p className="pb-6 pt-3 text-sm text-muted-foreground">
        {section.count} {section.count === 1 ? "verse" : "verses"}
      </p>
      <Ornament />
    </header>
  );
}
