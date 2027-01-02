"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  AlertTriangleIcon,
  ArrowLeftIcon,
  CheckIcon,
  GitBranchIcon,
  InfoIcon,
  MapIcon,
  MessageCircleQuestionIcon,
  MoreHorizontalIcon,
  Redo2Icon,
  SaveIcon,
  SendIcon,
  TextIcon,
  Undo2Icon,
  WorkflowIcon,
} from "lucide-react";
import { toast } from "sonner";
import EntityPlayground from "@/components/blocks/EntityPlayground";
import AskAISheet from "@/components/features/ai/AskAISheet";
import { useAiModels } from "@/components/features/ai/use-ai-models";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useIsMobile } from "@/hooks/use-mobile";
import { isSourceStale } from "@/lib/slokam-analysis/hash";
import { matchSplitToLines } from "@/lib/slokam-analysis/line-match";
import {
  editScheme,
  toDisplayScript,
  typedToDevanagari,
} from "@/lib/slokam-analysis/source";
import { cn } from "@/lib/utils";
import {
  TRANSLITERATION_SCHEME_LABELS,
  TRANSLITERATION_SCHEMES,
  type TransliterationScheme,
} from "@/types/sanscript";
import useAnalysisStore, {
  AnalysisStoreContext,
  createAnalysisStore,
  useAnalysisStoreApi,
} from "./analysis-store";
import AnalysisCanvasView from "./AnalysisCanvasView";
import AnalysisCardsView from "./AnalysisCardsView";
import AnvayaComposer from "./AnvayaComposer";
import ApplyToVerseDialog from "./ApplyToVerseDialog";
import BranchTreeDrawer from "./BranchTreeDrawer";
import { MeaningLanguageSelect, useStoredState } from "./studio-parts";
import StudioGuide from "./StudioGuide";
import { useAnalysisRuns } from "./use-analysis-runs";
import { useStudioSession, type StudioSession } from "./use-studio-session";
import WordInspector from "./WordInspector";

const inTextField = (e: KeyboardEvent) =>
  !!(e.target as HTMLElement | null)?.closest("input, textarea, [contenteditable]");

function StudioInner({ entityId }: { entityId: string }) {
  const session = useStudioSession(entityId);
  const { selection } = useAiModels();
  const runs = useAnalysisRuns({
    entityId,
    model: selection,
    checkpoint: session.checkpoint,
  });

  const doc = useAnalysisStore((s) => s.doc);
  const branch = useAnalysisStore((s) => s.branch);
  const selectedWordId = useAnalysisStore((s) => s.selectedWordId);
  const setSelectedWord = useAnalysisStore((s) => s.setSelectedWord);
  const undo = useAnalysisStore((s) => s.undo);
  const redo = useAnalysisStore((s) => s.redo);

  const isSmall = useIsMobile(1024);
  const [view, setView] = useStoredState(
    "slokam-analysis:layout",
    ["words", "map"],
    "words",
  );
  const [branchesOpen, setBranchesOpen] = useState(false);
  const [applyOpen, setApplyOpen] = useState(false);
  const [classicOpen, setClassicOpen] = useState(false);
  const [askOpen, setAskOpen] = useState(false);

  // lines without imported words are split as soon as the verse is opened
  const { needsSplit, splitStarted, saveVersion } = session;
  const { splitLines } = runs;
  useEffect(() => {
    if (needsSplit.length === 0) return;
    splitStarted();
    void splitLines(needsSplit, { quiet: true });
  }, [needsSplit, splitLines, splitStarted]);

  useEffect(() => {
    // Classic Lab has the same keys for its own canvas
    if (classicOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey)) return;
      const key = e.key.toLowerCase();
      if (key === "s") {
        e.preventDefault();
        void saveVersion();
      } else if (key === "f" && e.shiftKey) {
        e.preventDefault();
        setBranchesOpen(true);
      } else if (key === "z" && !inTextField(e)) {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [classicOpen, saveVersion, undo, redo]);

  const store = useAnalysisStoreApi();
  /** A split made in Classic Lab becomes the split of its line, or lines */
  const takeSplit = (words: string[], scheme?: TransliterationScheme) => {
    const current = store.getState().doc;
    if (!current) return;
    const tokens = words
      .map((w) => typedToDevanagari(w, scheme ?? current.displayScheme))
      .filter(Boolean);
    const parts = matchSplitToLines(tokens, current.source.lines);
    if (!parts) {
      toast.error("These words do not match a line of this verse.");
      return;
    }
    const step = `lab-${Date.now()}`;
    for (const part of parts) {
      store.getState().setCustomLineSplit(part.lineId, part.tokens, step);
    }
    const lineIds = parts.map((part) => part.lineId);
    runs.lookUpNewWords(lineIds, step);
    const numbers = lineIds.map(
      (id) => current.source.lines.findIndex((l) => l.id === id) + 1,
    );
    toast.success(
      `The Studio uses this split for ${numbers.length > 1 ? "lines" : "line"} ${numbers.join(" and ")} now. You can undo it there.`,
    );
  };

  if (session.loading) {
    return (
      <div className="flex h-[70dvh] items-center justify-center gap-2 text-sm text-muted-foreground">
        <Spinner /> Opening the verse…
      </div>
    );
  }
  if (session.loadError) {
    return (
      <Notice entityId={entityId} title="The analysis could not be opened">
        {session.loadError}
      </Notice>
    );
  }
  if (session.sourceGate?.status === "unsupported") {
    return (
      <Notice entityId={entityId} title="This verse has no Sanskrit text yet">
        {session.sourceGate.reason}
      </Notice>
    );
  }
  // only asked while nothing is saved for the verse
  if (!branch && session.sourceGate?.status === "confirm-telugu") {
    return (
      <Notice
        entityId={entityId}
        title="Is this Sanskrit in Telugu script?"
        action={<Button onClick={session.confirmSource}>Yes, analyse it</Button>}
      >
        <span className="mb-3 block whitespace-pre-line rounded-md bg-muted/50 p-3 text-base text-foreground">
          {session.sourceGate.text}
        </span>
        The verse is only kept in Telugu letters. A poem in the Telugu language
        can&rsquo;t be analysed here.
      </Notice>
    );
  }
  if (!doc) return null;

  const selected = selectedWordId ? doc.words[selectedWordId] : undefined;
  const inspector = selected && (
    <WordInspector
      key={selected.id}
      wordId={selected.id}
      entityId={entityId}
      runs={runs}
      // the sheet on small screens has a close button of its own
      onClose={isSmall ? undefined : () => setSelectedWord(null)}
      className={isSmall ? "rounded-t-xl pt-8" : undefined}
    />
  );

  return (
    <div className="mx-auto flex max-w-[1600px] flex-col gap-3">
      <StudioHeader
        entityId={entityId}
        session={session}
        view={view}
        onView={setView}
        onBranches={() => setBranchesOpen(true)}
        onAsk={() => setAskOpen(true)}
        onClassic={() => setClassicOpen(true)}
        onApply={() => setApplyOpen(true)}
      />
      <StudioNotices session={session} />

      <div
        className={cn(
          "grid grid-cols-1 items-start gap-3",
          selected && "lg:grid-cols-[minmax(0,1fr)_380px]",
        )}
      >
        <div className="min-w-0 space-y-3">
          <StudioGuide runs={runs} checkpoint={session.checkpoint} />
          {view === "words" ? (
            <AnalysisCardsView
              runs={runs}
              onFork={(line, candidate) =>
                void session.fork(
                  `Line ${doc.source.lines.indexOf(line) + 1}, other split`,
                  {
                    lineSplit: {
                      lineId: line.id,
                      candidateId: candidate.id,
                      tokens: candidate.tokens,
                    },
                  },
                )
              }
            />
          ) : (
            <AnalysisCanvasView />
          )}
          <AnvayaComposer runs={runs} />
        </div>

        {inspector && !isSmall && (
          <div className="sticky top-4 h-[calc(100dvh-7rem)] max-h-[780px] overflow-hidden rounded-xl border">
            {inspector}
          </div>
        )}
      </div>

      <Sheet
        open={!!inspector && isSmall}
        onOpenChange={(open) => !open && setSelectedWord(null)}
      >
        <SheetContent
          side="bottom"
          className="h-[85dvh] rounded-t-xl p-0"
          onOpenAutoFocus={(e) => e.preventDefault()}
        >
          <SheetTitle className="sr-only">Word</SheetTitle>
          <SheetDescription className="sr-only">
            Meaning, grammar, splits and dictionaries of the word
          </SheetDescription>
          {inspector}
        </SheetContent>
      </Sheet>

      <BranchTreeDrawer
        open={branchesOpen}
        onOpenChange={setBranchesOpen}
        onSwitchBranch={(id) =>
          void session
            .switchBranch(id)
            .then((opened) => opened && setBranchesOpen(false))
        }
        onForkFromVersion={(title, versionId) =>
          void session.fork(title, { versionId }).then(() => setBranchesOpen(false))
        }
        onRestoreDoc={(snapshot, versionNumber) =>
          void session.restoreVersion(snapshot, versionNumber)
        }
      />
      <ApplyToVerseDialog
        open={applyOpen}
        onOpenChange={setApplyOpen}
        entityMeanings={session.entityMeanings}
        withBranch={session.withBranch}
        onApplied={session.applied}
      />
      <AskAISheet scopeId={entityId} open={askOpen} onOpenChange={setAskOpen} />
      <EntityPlayground
        entityId={entityId}
        text={toDisplayScript(
          session.sourceText || doc.source.rawText,
          doc.sourceLanguage,
          editScheme(doc.displayScheme),
        )}
        open={classicOpen}
        onOpenChange={setClassicOpen}
        onUseSplit={takeSplit}
      />
    </div>
  );
}

/** What is shown instead of the Studio when there is nothing to analyse yet. */
function Notice({
  entityId,
  title,
  action,
  children,
}: {
  entityId: string;
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto mt-10 max-w-lg space-y-4 rounded-xl border bg-card p-6">
      <h1 className="text-lg font-semibold">{title}</h1>
      <p className="text-sm text-muted-foreground">{children}</p>
      <div className="flex gap-2">
        {action}
        <Button variant="outline" asChild>
          <Link href={`/entities/${entityId}`}>Back to the verse</Link>
        </Button>
      </div>
    </div>
  );
}

function SaveState() {
  const saving = useAnalysisStore((s) => s.saving);
  const dirty = useAnalysisStore((s) => s.dirty);
  const saved = useAnalysisStore((s) => !!s.branch);
  if (saving) {
    return (
      <>
        <Spinner className="size-3.5" /> Saving…
      </>
    );
  }
  if (dirty) return "Not saved yet";
  return (
    saved && (
      <>
        <CheckIcon className="size-3.5 text-emerald-600 dark:text-emerald-400" />{" "}
        Saved
      </>
    )
  );
}

function StudioHeader({
  entityId,
  session,
  view,
  onView,
  onBranches,
  onAsk,
  onClassic,
  onApply,
}: {
  entityId: string;
  session: StudioSession;
  view: "words" | "map";
  onView: (view: "words" | "map") => void;
  onBranches: () => void;
  onAsk: () => void;
  onClassic: () => void;
  onApply: () => void;
}) {
  const scheme = useAnalysisStore((s) => s.doc?.displayScheme);
  const meaningLanguage = useAnalysisStore((s) => s.doc?.meaningLanguage);
  const branch = useAnalysisStore((s) => s.branch);
  const saving = useAnalysisStore((s) => s.saving);
  const canUndo = useAnalysisStore((s) => s.past.length > 0);
  const canRedo = useAnalysisStore((s) => s.future.length > 0);
  const setDisplayScheme = useAnalysisStore((s) => s.setDisplayScheme);
  const setMeaningLanguage = useAnalysisStore((s) => s.setMeaningLanguage);
  const undo = useAnalysisStore((s) => s.undo);
  const redo = useAnalysisStore((s) => s.redo);

  return (
    <header className="flex flex-wrap items-center gap-2 rounded-xl border bg-card p-2">
      <div className="flex min-w-0 flex-1 items-center gap-1 sm:flex-none">
        <Button variant="ghost" size="icon" asChild>
          <Link href={`/entities/${entityId}`} aria-label="Back to the verse">
            <ArrowLeftIcon />
          </Link>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="min-w-0"
          onClick={onBranches}
          title="Branches and versions"
        >
          <GitBranchIcon />
          <span className="max-w-40 truncate">{branch?.title ?? "Main"}</span>
        </Button>
        <span
          className="flex items-center gap-1 whitespace-nowrap text-xs text-muted-foreground"
          role="status"
        >
          <SaveState />
        </span>
      </div>

      <div className="order-last flex w-full items-center gap-2 sm:order-none sm:w-auto sm:flex-1 sm:justify-center">
        <label className="flex min-w-0 flex-1 items-center gap-1.5 text-xs text-muted-foreground sm:flex-none">
          Script
          <Select
            value={scheme}
            onValueChange={(v) => setDisplayScheme(v as TransliterationScheme)}
          >
            <SelectTrigger
              className="h-8 w-full min-w-0 text-xs text-foreground sm:w-32"
              aria-label="Script of the Sanskrit text"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TRANSLITERATION_SCHEMES.map((s) => (
                <SelectItem key={s} value={s}>
                  {TRANSLITERATION_SCHEME_LABELS[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </label>
        <label className="flex min-w-0 flex-1 items-center gap-1.5 text-xs text-muted-foreground sm:flex-none">
          Meanings
          <MeaningLanguageSelect
            value={meaningLanguage}
            onChange={setMeaningLanguage}
            className="h-8 w-full text-xs text-foreground sm:w-28"
          />
        </label>
      </div>

      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="size-8"
          onClick={undo}
          disabled={!canUndo}
          title="Undo (⌘Z)"
          aria-label="Undo"
        >
          <Undo2Icon />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="size-8"
          onClick={redo}
          disabled={!canRedo}
          title="Redo (⇧⌘Z)"
          aria-label="Redo"
        >
          <Redo2Icon />
        </Button>
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          value={view}
          onValueChange={(v) => v && onView(v as "words" | "map")}
          aria-label="View"
          className="hidden gap-0 sm:flex"
        >
          <ToggleGroupItem value="words" className="rounded-r-none">
            <TextIcon /> Words
          </ToggleGroupItem>
          <ToggleGroupItem value="map" className="-ml-px rounded-l-none">
            <MapIcon /> Map
          </ToggleGroupItem>
        </ToggleGroup>
        <Button
          variant="ghost"
          size="sm"
          className="hidden md:inline-flex"
          onClick={onAsk}
        >
          <MessageCircleQuestionIcon />
          Ask AI
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="size-8"
              aria-label="More"
            >
              <MoreHorizontalIcon />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            <DropdownMenuItem
              className="sm:hidden"
              onSelect={() => onView(view === "map" ? "words" : "map")}
            >
              {view === "map" ? <TextIcon /> : <MapIcon />}
              {view === "map" ? "Show the words" : "Show the map"}
            </DropdownMenuItem>
            <DropdownMenuItem className="md:hidden" onSelect={onAsk}>
              <MessageCircleQuestionIcon />
              Ask AI about the verse
            </DropdownMenuItem>
            <DropdownMenuItem
              disabled={saving}
              onSelect={() => void session.saveVersion()}
            >
              <SaveIcon />
              Save a version (⌘S)
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={onBranches}>
              <GitBranchIcon />
              Branches and versions
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={onClassic}>
              <WorkflowIcon />
              Classic Lab
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Button size="sm" onClick={onApply}>
          <SendIcon />
          Apply
        </Button>
      </div>
    </header>
  );
}

function Banner({
  tone,
  children,
  actions,
}: {
  tone: "info" | "warning" | "error";
  children: ReactNode;
  actions?: ReactNode;
}) {
  const Icon = tone === "info" ? InfoIcon : AlertTriangleIcon;
  return (
    <div
      role="status"
      className={cn(
        "flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border px-3 py-2 text-sm",
        tone === "info" && "border-sky-500/40 bg-sky-500/10",
        tone === "warning" && "border-amber-500/50 bg-amber-500/10",
        tone === "error" && "border-destructive/40 bg-destructive/10",
      )}
    >
      <Icon className="size-4 shrink-0" />
      <p className="min-w-0 flex-1 basis-52">{children}</p>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

/** What needs a decision before the work goes on. */
function StudioNotices({ session }: { session: StudioSession }) {
  const doc = useAnalysisStore((s) => s.doc);
  const title = useAnalysisStore((s) => s.branch?.title ?? "Main");
  const conflictMessage = useAnalysisStore((s) => s.conflictMessage);
  const saveError = useAnalysisStore((s) => s.saveError);
  const { localDraft, sourceText } = session;
  return (
    <>
      {localDraft && (
        <Banner
          tone="info"
          actions={
            <>
              <Button size="sm" onClick={session.restoreLocalDraft}>
                Open it
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={session.discardLocalDraft}
              >
                Discard it
              </Button>
            </>
          }
        >
          This browser has unsaved work from{" "}
          {new Date(localDraft.savedAt).toLocaleString()}.
        </Banner>
      )}
      {conflictMessage && (
        <Banner
          tone="warning"
          actions={
            <>
              <Button size="sm" variant="outline" onClick={session.loadLatest}>
                Load the other one
              </Button>
              <Button
                size="sm"
                onClick={() => void session.fork(`${title}, my copy`)}
              >
                Keep mine as a branch
              </Button>
            </>
          }
        >
          {conflictMessage}
        </Banner>
      )}
      {saveError && (
        <Banner tone="error">
          Your last changes are not saved yet: {saveError}. Saving is tried
          again by itself.
        </Banner>
      )}
      {doc && sourceText && isSourceStale(doc, sourceText) && (
        <Banner
          tone="warning"
          actions={
            <Button
              size="sm"
              variant="outline"
              onClick={() => void session.rebuild()}
            >
              Start again from the new text
            </Button>
          }
        >
          The text of the verse was changed after this analysis was made.
        </Banner>
      )}
    </>
  );
}

export default function AnalysisStudio({ entityId }: { entityId: string }) {
  const [store] = useState(createAnalysisStore);
  return (
    <AnalysisStoreContext.Provider value={store}>
      <StudioInner entityId={entityId} />
    </AnalysisStoreContext.Provider>
  );
}
