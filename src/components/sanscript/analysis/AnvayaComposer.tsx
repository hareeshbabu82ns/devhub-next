"use client";

import { useState } from "react";
import {
  AlertTriangleIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  LanguagesIcon,
  ListOrderedIcon,
  PlusIcon,
  SparklesIcon,
  SquareIcon,
  XIcon,
} from "lucide-react";
import { useAiModels } from "@/components/features/ai/use-ai-models";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useIsMobile } from "@/hooks/use-mobile";
import { displayGloss, needsAiMeaning } from "@/lib/slokam-analysis/compose";
import {
  changedWordsSinceSynthesis,
  isMeaningStale,
} from "@/lib/slokam-analysis/hash";
import { textFont } from "@/lib/slokam-analysis/source";
import {
  activeWords,
  type AnvayaItem,
  type SlokamAnalysisDoc,
} from "@/lib/slokam-analysis/types";
import { cn } from "@/lib/utils";
import useAnalysisStore from "./analysis-store";
import { languageLabel, ModelPicker, Sanskrit } from "./studio-parts";
import type { AnalysisRuns } from "./use-analysis-runs";

const keyOf = (item: AnvayaItem) =>
  item.kind === "word" ? item.wordId : item.id;

/** From words to a sentence: the prose order, the literal draft, the translation. */
export default function AnvayaComposer({ runs }: { runs: AnalysisRuns }) {
  const doc = useAnalysisStore((s) => s.doc);
  if (!doc) return null;
  return (
    <section
      aria-label="Sentence and translation"
      className="divide-y rounded-xl border bg-card"
    >
      <SentenceOrder doc={doc} runs={runs} />
      <LiteralDraft doc={doc} runs={runs} />
      <Translation doc={doc} runs={runs} />
    </section>
  );
}

function SentenceOrder({
  doc,
  runs,
}: {
  doc: SlokamAnalysisDoc;
  runs: AnalysisRuns;
}) {
  const noAi = useAiModels().configured === false;
  const isSmall = useIsMobile(1024);
  const selectedWordId = useAnalysisStore((s) => s.selectedWordId);
  const setSelectedWord = useAnalysisStore((s) => s.setSelectedWord);
  const moveAnvayaItem = useAnalysisStore((s) => s.moveAnvayaItem);
  const addConnector = useAnalysisStore((s) => s.addConnector);
  const removeConnector = useAnalysisStore((s) => s.removeConnector);
  const [helper, setHelper] = useState("");
  /** The marked item; opening another word in the verse marks that one */
  const [mark, setMark] = useState<{
    key: string | null;
    selected: string | null;
  } | null>(null);
  const heldKey =
    mark && mark.selected === selectedWordId ? mark.key : selectedWordId;
  const [draggedAt, setDraggedAt] = useState<number | null>(null);

  const active = new Set(doc.activeWordIds);
  // places count in the whole list, which also keeps words not in use now
  const shown = doc.anvaya.items.flatMap((item, at) =>
    item.kind === "connector" || active.has(item.wordId) ? [{ item, at }] : [],
  );
  const held = shown.findIndex(
    ({ item }) => keyOf(item) === heldKey,
  );
  const move = (by: -1 | 1) => {
    const to = shown[held + by];
    if (held >= 0 && to) moveAnvayaItem(shown[held].at, to.at);
  };
  const ordering = runs.isRunning("order");

  return (
    <div className="space-y-3 p-3 sm:p-4">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="mr-auto text-sm font-semibold">
          Sentence order (anvaya)
        </h2>
        <ModelPicker disabled={ordering} />
        <Button
          size="sm"
          variant="outline"
          disabled={noAi || ordering || runs.analysing || shown.length < 2}
          onClick={() => void runs.chooseWithAi("order")}
        >
          {ordering ? <Spinner /> : <ListOrderedIcon />}
          Arrange with AI
        </Button>
      </div>

      {shown.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          The words appear here once the verse is split.
        </p>
      ) : (
        <ol className="flex flex-wrap items-stretch gap-1.5">
          {shown.map(({ item, at }, i) => {
            const isHeld = i === held;
            const word = item.kind === "word" ? doc.words[item.wordId] : null;
            const meaning = word ? displayGloss(doc, word) : "";
            return (
              <li
                key={keyOf(item)}
                draggable
                onDragStart={() => setDraggedAt(at)}
                onDragEnd={() => setDraggedAt(null)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (draggedAt !== null) moveAnvayaItem(draggedAt, at);
                  setDraggedAt(null);
                }}
                className={cn(
                  "flex items-center rounded-md border",
                  isHeld ? "border-primary bg-primary/10" : "bg-background",
                  !word && "border-dashed",
                  draggedAt === at && "opacity-50",
                )}
              >
                {isHeld && (
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-full min-h-8 w-8"
                    disabled={i === 0}
                    onClick={() => move(-1)}
                    aria-label="Move earlier"
                  >
                    <ArrowLeftIcon />
                  </Button>
                )}
                <button
                  type="button"
                  aria-pressed={isHeld}
                  onClick={() => {
                    // on a small screen the word would open over this list
                    const opens = !!word && !isHeld && !isSmall;
                    setMark({
                      key: isHeld ? null : keyOf(item),
                      selected: opens ? word.id : selectedWordId,
                    });
                    if (opens) setSelectedWord(word.id);
                  }}
                  className="cursor-pointer rounded-md px-2 py-1 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {word ? (
                    <>
                      <Sanskrit className="block font-medium">
                        {word.surface}
                      </Sanskrit>
                      <span
                        className={cn(
                          "block max-w-44 truncate text-xs text-muted-foreground",
                          textFont(meaning),
                        )}
                      >
                        {meaning || "no meaning yet"}
                      </span>
                    </>
                  ) : (
                    <span
                      className={cn(
                        "italic",
                        item.kind === "connector" && textFont(item.text),
                      )}
                    >
                      {item.kind === "connector" && item.text}
                    </span>
                  )}
                </button>
                {isHeld && item.kind === "connector" && (
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-full min-h-8 w-8"
                    onClick={() => removeConnector(item.id)}
                    aria-label="Remove the helper word"
                  >
                    <XIcon />
                  </Button>
                )}
                {isHeld && (
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-full min-h-8 w-8"
                    disabled={i === shown.length - 1}
                    onClick={() => move(1)}
                    aria-label="Move later"
                  >
                    <ArrowRightIcon />
                  </Button>
                )}
              </li>
            );
          })}
        </ol>
      )}

      {shown.length > 0 && (
        <form
          className="flex flex-wrap items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!helper.trim()) return;
            addConnector(helper, held >= 0 ? shown[held].at + 1 : undefined);
            setHelper("");
          }}
        >
          <Input
            value={helper}
            maxLength={120}
            onChange={(e) => setHelper(e.target.value)}
            aria-label="Helper word"
            placeholder="Helper word, such as “is” or “of”"
            className="h-8 w-60"
          />
          <Button
            type="submit"
            size="sm"
            variant="ghost"
            disabled={!helper.trim()}
          >
            <PlusIcon />
            {held >= 0 ? "Add after the marked word" : "Add at the end"}
          </Button>
          <p className="w-full text-xs text-muted-foreground">
            Tap a word and use its arrows to move it, or drag it.
          </p>
        </form>
      )}
      {doc.anvaya.referenceText && (
        <p className="text-sm text-muted-foreground">
          Traditional order: <Sanskrit>{doc.anvaya.referenceText}</Sanskrit>
        </p>
      )}
    </div>
  );
}

function LiteralDraft({
  doc,
  runs,
}: {
  doc: SlokamAnalysisDoc;
  runs: AnalysisRuns;
}) {
  const noAi = useAiModels().configured === false;
  const open = activeWords(doc).filter((w) => needsAiMeaning(doc, w)).length;
  const language = languageLabel(doc.meaningLanguage);
  const choosing = runs.isRunning("choose");
  return (
    <div className="space-y-2.5 p-3 sm:p-4">
      <h2 className="text-sm font-semibold">Literal draft</h2>
      <p
        className={cn(
          "text-base leading-relaxed",
          textFont(doc.meaning.literalDraft),
        )}
        aria-live="polite"
      >
        {doc.meaning.literalDraft || (
          <span className="text-sm text-muted-foreground">
            The meanings of the words, one after the other, appear here.
          </span>
        )}
      </p>
      {open > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={noAi || choosing || runs.analysing}
            onClick={() => void runs.chooseWithAi("meanings")}
          >
            {choosing ? <Spinner /> : <LanguagesIcon />}
            Put the meanings in {language}
          </Button>
          <ModelPicker disabled={choosing} />
          <p className="text-xs text-muted-foreground">
            {open === 1
              ? `1 word has no ${language} meaning chosen for this verse.`
              : `${open} words have no ${language} meaning chosen for this verse.`}
          </p>
        </div>
      )}
    </div>
  );
}

function Translation({
  doc,
  runs,
}: {
  doc: SlokamAnalysisDoc;
  runs: AnalysisRuns;
}) {
  const noAi = useAiModels().configured === false;
  const setPolishedMeaning = useAnalysisStore((s) => s.setPolishedMeaning);
  const { polishedText, polishedOrigin, polishedModel } = doc.meaning;
  const writing = runs.draft !== null;
  const stale = isMeaningStale(doc);
  const changed = stale ? changedWordsSinceSynthesis(doc) : [];
  return (
    <div className="space-y-2.5 p-3 sm:p-4">
      <div className="flex flex-wrap items-center gap-2">
        <Label htmlFor="verse-translation" className="mr-auto font-semibold">
          Translation in {languageLabel(doc.meaningLanguage)}
        </Label>
        <ModelPicker disabled={writing} />
        {writing ? (
          <Button
            size="sm"
            variant="outline"
            onClick={() => runs.stop("translate")}
          >
            <SquareIcon />
            Stop
          </Button>
        ) : (
          <Button
            size="sm"
            variant={stale || !polishedText ? "default" : "outline"}
            disabled={noAi || runs.analysing || doc.activeWordIds.length === 0}
            onClick={() => void runs.translate()}
          >
            <SparklesIcon />
            {polishedText ? "Write again with AI" : "Write with AI"}
          </Button>
        )}
      </div>
      <Textarea
        id="verse-translation"
        value={runs.draft ?? polishedText}
        readOnly={writing}
        aria-busy={writing}
        onChange={(e) => setPolishedMeaning(e.target.value, "manual")}
        rows={4}
        placeholder="Write the translation yourself, or let AI write it from the words, meanings and order above."
        className={cn(
          "text-base leading-relaxed",
          textFont(runs.draft ?? polishedText),
        )}
      />
      {writing ? (
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <Spinner className="size-3.5" /> Writing from your words, meanings and
          order…
        </p>
      ) : (
        polishedText && (
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            {polishedOrigin === "ai" && (
              <span>Written by {polishedModel || "AI"}</span>
            )}
            {stale && (
              <span className="inline-flex flex-wrap items-center gap-1 text-amber-700 dark:text-amber-300">
                <AlertTriangleIcon className="size-3.5" />
                Your choices changed since
                {changed.length > 0 && (
                  <>
                    :
                    <Sanskrit>{changed.slice(0, 3).join(", ")}</Sanskrit>
                    {changed.length > 3 && ` and ${changed.length - 3} more`}
                  </>
                )}
              </span>
            )}
          </p>
        )
      )}
    </div>
  );
}
