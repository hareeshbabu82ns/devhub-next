"use client";

import { useMemo, useState } from "react";
import {
  CheckIcon,
  ChevronDownIcon,
  GitForkIcon,
  LockIcon,
  PencilIcon,
  SearchIcon,
  SplitIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
} from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { detectMetre } from "@/lib/sanscript/metre";
import { displayGloss, effectiveGloss } from "@/lib/slokam-analysis/compose";
import {
  editScheme,
  scriptFont,
  textFont,
  toDevanagariQuery,
  toDisplayScript,
  typedToDevanagari,
} from "@/lib/slokam-analysis/source";
import {
  activeCandidate,
  wordStatus,
  type AnalysisLine,
  type SplitCandidate,
  type WordAnalysis,
} from "@/lib/slokam-analysis/types";
import { toggleMergeRange } from "@/lib/slokam-analysis/word-forms";
import { cn } from "@/lib/utils";
import useAnalysisStore from "./analysis-store";
import { ORIGIN_LABEL, WORD_STATUS_META } from "./status-styles";
import { GrammarTags, Sanskrit, SpeakButton } from "./studio-parts";
import type { AnalysisRuns } from "./use-analysis-runs";

type OnFork = (line: AnalysisLine, candidate: SplitCandidate) => void;

/** The verse line by line, with every word, its grammar and meaning below it. */
export default function AnalysisCardsView({
  runs,
  onFork,
}: {
  runs: AnalysisRuns;
  onFork: OnFork;
}) {
  const lines = useAnalysisStore((s) => s.doc?.source.lines);
  const sourceLanguage = useAnalysisStore((s) => s.doc?.sourceLanguage ?? "SAN");
  const work = useAnalysisStore((s) => s.doc?.importedFrom?.work);
  const imported = useAnalysisStore((s) => !!s.doc?.importedFrom);
  const metre = useMemo(
    () =>
      lines
        ? detectMetre(
            lines.map((l) => toDevanagariQuery(l.text, sourceLanguage)),
          )
        : null,
    [lines, sourceLanguage],
  );
  if (!lines) return null;

  return (
    <section aria-label="Verse" className="rounded-xl border bg-card">
      <div className="flex flex-wrap items-center gap-2 px-3 pt-2 sm:px-4">
        <h2 className="text-sm font-semibold">Verse</h2>
        {metre?.name && (
          <Badge
            variant="secondary"
            className="font-normal"
            title={`${metre.syllables} syllables`}
          >
            Metre:&nbsp;<Sanskrit>{metre.name}</Sanskrit>
          </Badge>
        )}
        {imported && (
          <Badge variant="outline" className="font-normal">
            {work ? `Words from ${work}` : "Words imported"}
          </Badge>
        )}
        <SpeakButton
          className="ml-auto"
          label="Read the verse aloud"
          language="SAN"
          text={lines
            .map((l) => toDevanagariQuery(l.text, sourceLanguage))
            .join(" ।\n")}
        />
      </div>
      <div className="divide-y">
        {lines.map((line) => (
          <VerseLine key={line.id} line={line} runs={runs} onFork={onFork} />
        ))}
      </div>
    </section>
  );
}

function VerseLine({
  line,
  runs,
  onFork,
}: {
  line: AnalysisLine;
  runs: AnalysisRuns;
  onFork: OnFork;
}) {
  const doc = useAnalysisStore((s) => s.doc);
  const selectLineCandidate = useAnalysisStore((s) => s.selectLineCandidate);
  const confirmLineCandidate = useAnalysisStore((s) => s.confirmLineCandidate);
  const setCustomLineSplit = useAnalysisStore((s) => s.setCustomLineSplit);
  const [open, setOpen] = useState<"splits" | "edit" | null>(null);
  const [typed, setTyped] = useState("");
  if (!doc) return null;

  const split = doc.lineSplits.find((ls) => ls.lineId === line.id);
  const candidates = split?.candidates ?? [];
  const active = split && activeCandidate(split);
  const toCheck = active?.origin === "service" && active.confirmed === false;
  const wordIds = doc.activeWordIds.filter(
    (id) => doc.words[id]?.lineId === line.id,
  );
  const splitting = runs.isRunning("splits");
  const script = editScheme(doc.displayScheme);

  /** Words that came with another split are looked up right away */
  const replaceWords = (change: (step: string) => void) => {
    const step = `split-${line.id}-${Date.now()}`;
    change(step);
    runs.lookUpNewWords([line.id], step);
  };

  return (
    <div className="space-y-2.5 px-3 py-3 sm:px-4">
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
        <p className="min-w-0 flex-1 basis-60 text-lg leading-relaxed">
          <Sanskrit>{line.text}</Sanskrit>
        </p>
        <div className="flex items-center">
          {candidates.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              aria-expanded={open === "splits"}
              onClick={() => setOpen(open === "splits" ? null : "splits")}
            >
              {candidates.length === 1
                ? "1 split"
                : `${candidates.length} splits`}
              <ChevronDownIcon
                className={cn(
                  "transition-transform",
                  open === "splits" && "rotate-180",
                )}
              />
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            aria-expanded={open === "edit"}
            onClick={() => {
              if (open === "edit") return setOpen(null);
              const words = active?.tokens.join(" ") ?? line.text;
              setTyped(toDisplayScript(words, doc.sourceLanguage, script));
              setOpen("edit");
            }}
          >
            <PencilIcon />
            Edit split
          </Button>
        </div>
      </div>

      {open === "edit" && (
        <form
          className="flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const words = typed
              .split(/\s+/)
              .map((w) => typedToDevanagari(w, script))
              .filter(Boolean);
            if (words.length === 0) return;
            replaceWords((step) => setCustomLineSplit(line.id, words, step));
            setOpen(null);
          }}
        >
          <Input
            autoFocus
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            aria-label="Words of the line, separated by spaces"
            className={cn("min-w-0 flex-1 basis-60", scriptFont(script))}
          />
          <Button type="submit">Use these words</Button>
          <Button type="button" variant="ghost" onClick={() => setOpen(null)}>
            Cancel
          </Button>
          <p className="w-full text-xs text-muted-foreground">
            Put a space between the words. Any script works, also ITRANS.
          </p>
        </form>
      )}

      <Collapsible open={open === "splits"}>
        <CollapsibleContent className="space-y-1.5">
          <ul className="space-y-1">
            {candidates.map((candidate) => {
              const chosen = candidate.id === active?.id;
              return (
                <li key={candidate.id} className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-pressed={chosen}
                    onClick={() => {
                      if (!chosen) {
                        replaceWords((step) =>
                          selectLineCandidate(line.id, candidate.id, step),
                        );
                      } else if (toCheck) {
                        confirmLineCandidate(line.id, candidate.id);
                      }
                    }}
                    className={cn(
                      "flex min-w-0 flex-1 items-center gap-2 rounded-md border px-2.5 py-1.5 text-left text-sm transition-colors",
                      chosen
                        ? "border-primary bg-primary/10"
                        : "hover:border-primary/50",
                    )}
                  >
                    <CheckIcon
                      className={cn("size-4 shrink-0", !chosen && "invisible")}
                    />
                    <span className="min-w-0 flex-1">
                      <Sanskrit>{candidate.tokens.join("  ")}</Sanskrit>
                    </span>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {ORIGIN_LABEL[candidate.origin]}
                    </span>
                  </button>
                  {!chosen && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8 shrink-0"
                      aria-label="Try this split in a new branch"
                      title="Try this split in a new branch"
                      onClick={() => onFork(line, candidate)}
                    >
                      <GitForkIcon />
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
          <Button
            variant="ghost"
            size="sm"
            disabled={splitting}
            onClick={() =>
              void runs.splitLines([line.id], { step: `more-${Date.now()}` })
            }
          >
            {splitting ? <Spinner /> : <SearchIcon />}
            Find more splits
          </Button>
        </CollapsibleContent>
      </Collapsible>

      {wordIds.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {wordIds.map((id) => (
            <WordTile
              key={id}
              word={doc.words[id]}
              lineWordIds={wordIds}
              busy={runs.lookingUp.includes(id)}
            />
          ))}
        </div>
      ) : splitting ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Spinner /> Splitting this line…
        </p>
      ) : (
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            void runs.splitLines([line.id], { step: `first-${Date.now()}` })
          }
        >
          <SplitIcon />
          Split this line
        </Button>
      )}

      {toCheck && active && wordIds.length > 0 && (
        <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
          The split is a suggestion of the Sanskrit service.
          <Button
            variant="link"
            size="sm"
            className="h-auto p-0"
            onClick={() => confirmLineCandidate(line.id, active.id)}
          >
            It is right
          </Button>
        </p>
      )}
    </div>
  );
}

function WordTile({
  word,
  lineWordIds,
  busy,
}: {
  word: WordAnalysis;
  lineWordIds: string[];
  busy: boolean;
}) {
  const doc = useAnalysisStore((s) => s.doc);
  const selectedId = useAnalysisStore((s) => s.selectedWordId);
  const joinIds = useAnalysisStore((s) => s.joinIds);
  const setSelectedWord = useAnalysisStore((s) => s.setSelectedWord);
  const setJoinIds = useAnalysisStore((s) => s.setJoinIds);
  const confirmWords = useAnalysisStore((s) => s.confirmWords);
  if (!doc) return null;

  const status = wordStatus(word);
  const meta = WORD_STATUS_META[status];
  const reading =
    word.readings.find((r) => r.id === word.chosen.readingId) ??
    word.readings[0];
  const meaning = displayGloss(doc, word);
  const acceptable = status === "suggested" && !!effectiveGloss(word).text;

  return (
    <div
      className={cn(
        "relative flex max-w-full rounded-lg border border-l-4 bg-background transition-shadow hover:shadow-sm",
        meta.border,
        selectedId === word.id && "ring-2 ring-primary",
        joinIds.length > 1 &&
          joinIds.includes(word.id) &&
          "bg-primary/10 ring-2 ring-primary",
      )}
    >
      <button
        type="button"
        aria-pressed={selectedId === word.id}
        onClick={(e) => {
          const extend = e.shiftKey || e.metaKey || e.ctrlKey;
          if (extend && selectedId && lineWordIds.includes(selectedId)) {
            setJoinIds(
              toggleMergeRange(lineWordIds, selectedId, joinIds, word.id),
            );
          } else {
            setSelectedWord(word.id);
          }
        }}
        className={cn(
          "min-w-20 max-w-60 rounded-lg px-2.5 py-1.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          acceptable && "pr-9",
        )}
      >
        <span className="flex items-center gap-1.5">
          <Sanskrit className="text-lg font-semibold leading-snug">
            {word.surface}
          </Sanskrit>
          {word.locked && (
            <LockIcon
              className="size-3.5 shrink-0 text-indigo-500"
              aria-label="Locked"
            />
          )}
          {busy && <Spinner className="size-3.5" />}
        </span>
        {reading && (
          <span className="block truncate text-xs text-muted-foreground">
            {reading.isRoot && "√"}
            <Sanskrit>{reading.stem}</Sanskrit>
            {reading.tags.length > 0 && (
              <>
                {" · "}
                <GrammarTags tags={reading.tags.slice(0, 2)} />
              </>
            )}
          </span>
        )}
        <span
          className={cn(
            "line-clamp-2 block text-sm leading-snug",
            meaning ? textFont(meaning) : "text-muted-foreground",
          )}
        >
          {meaning || "no meaning yet"}
        </span>
        <span className="sr-only">{meta.label}</span>
      </button>
      {acceptable && (
        <button
          type="button"
          onClick={() => confirmWords([word.id])}
          aria-label="Accept the suggested meaning"
          title="Accept the suggested meaning"
          className="absolute right-1 top-1 flex size-7 items-center justify-center rounded-md text-emerald-700 hover:bg-emerald-500/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-emerald-300"
        >
          <CheckIcon className="size-4" />
        </button>
      )}
    </div>
  );
}
