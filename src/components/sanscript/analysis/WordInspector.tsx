"use client";

import { useState } from "react";
import {
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  LockIcon,
  MergeIcon,
  PlusIcon,
  ScissorsIcon,
  SearchIcon,
  SparklesIcon,
  Undo2Icon,
  UnlockIcon,
  XIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { effectiveGloss } from "@/lib/slokam-analysis/compose";
import {
  editScheme,
  scriptFont,
  textFont,
  toDisplayScript,
  typedToDevanagari,
} from "@/lib/slokam-analysis/source";
import {
  wordStatus,
  type SlokamAnalysisDoc,
  type WordAnalysis,
} from "@/lib/slokam-analysis/types";
import { cn } from "@/lib/utils";
import useAnalysisStore from "./analysis-store";
import { ORIGIN_LABEL, WORD_STATUS_META } from "./status-styles";
import {
  GrammarTags,
  ModelPicker,
  Sanskrit,
  SpeakButton,
} from "./studio-parts";
import type { AnalysisRuns } from "./use-analysis-runs";
import { useSplitJoin } from "./use-split-join";
import WordLookup from "./WordLookup";
import WordSplitJoin from "./WordSplitJoin";

const TABS = [
  { value: "meaning", label: "Meaning" },
  { value: "grammar", label: "Grammar" },
  { value: "parts", label: "Split & join" },
  { value: "lookup", label: "Look up" },
];

/** The next word, after this one and then from the start, that is not settled. */
function nextToCheck(doc: SlokamAnalysisDoc, wordId: string): string | null {
  const at = doc.activeWordIds.indexOf(wordId);
  const others = [
    ...doc.activeWordIds.slice(at + 1),
    ...doc.activeWordIds.slice(0, at),
  ];
  return (
    others.find((id) =>
      ["unknown", "ambiguous", "suggested"].includes(wordStatus(doc.words[id])),
    ) ?? null
  );
}

/** Everything about one word. Give it the word's id as its `key`. */
export default function WordInspector({
  wordId,
  entityId,
  runs,
  onClose,
  className,
}: {
  wordId: string;
  entityId: string;
  runs: AnalysisRuns;
  onClose?: () => void;
  className?: string;
}) {
  const doc = useAnalysisStore((s) => s.doc);
  const joining = useAnalysisStore((s) => s.joinIds.length > 1);
  const setSelectedWord = useAnalysisStore((s) => s.setSelectedWord);
  const toggleLock = useAnalysisStore((s) => s.toggleLock);
  const confirmWords = useAnalysisStore((s) => s.confirmWords);
  const unSplitWord = useAnalysisStore((s) => s.unSplitWord);
  const unJoinWord = useAnalysisStore((s) => s.unJoinWord);
  const tool = useSplitJoin(wordId, runs);
  const [tab, setTab] = useState("meaning");
  const [aiParts, setAiParts] = useState<string[]>([]);

  // words picked in the verse are joined here
  const [wasJoining, setWasJoining] = useState(joining);
  if (joining !== wasJoining) {
    setWasJoining(joining);
    if (joining) setTab("parts");
  }

  const word = doc?.words[wordId];
  if (!doc || !word) return null;

  const status = wordStatus(word);
  const meta = WORD_STATUS_META[status];
  const at = doc.activeWordIds.indexOf(word.id);
  const beforeId = doc.activeWordIds[at - 1];
  const nextId = doc.activeWordIds[at + 1];
  const nextInLine =
    nextId && doc.words[nextId]?.lineId === word.lineId ? nextId : null;
  const line = doc.source.lines.findIndex((l) => l.id === word.lineId) + 1;
  const acceptable = status === "suggested" && !!effectiveGloss(word).text;
  const toCheck = nextToCheck(doc, word.id);
  const busy = runs.lookingUp.includes(word.id);
  const asking = busy && runs.isRunning("ask");

  const askAi = async () => {
    const parts = await runs.askAboutWord(word.id);
    if (parts.length > 1) setAiParts(parts);
  };

  return (
    <aside
      aria-label="Word"
      className={cn(
        "flex h-full min-h-0 flex-col bg-card text-card-foreground",
        className,
      )}
    >
      <div className="shrink-0 space-y-2 border-b p-3">
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Button
            variant="ghost"
            size="icon"
            className="size-8"
            disabled={!beforeId}
            onClick={() => setSelectedWord(beforeId)}
            aria-label="Previous word"
          >
            <ChevronLeftIcon />
          </Button>
          <span className="tabular-nums">
            {at + 1} of {doc.activeWordIds.length}
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="size-8"
            disabled={!nextId}
            onClick={() => setSelectedWord(nextId)}
            aria-label="Next word"
          >
            <ChevronRightIcon />
          </Button>
          <span>line {line}</span>
          <SpeakButton
            className="ml-auto"
            text={word.surface}
            language="SAN"
            label="Read the word aloud"
          />
          <Button
            variant={word.locked ? "secondary" : "ghost"}
            size="icon"
            className="size-8"
            aria-pressed={word.locked}
            onClick={() => toggleLock(word.id)}
            aria-label={word.locked ? "Unlock the word" : "Lock the word"}
            title={
              word.locked
                ? "Unlock the word"
                : "Lock the word, so that nothing changes it by itself"
            }
          >
            {word.locked ? <LockIcon /> : <UnlockIcon />}
          </Button>
          {onClose && (
            <Button
              variant="ghost"
              size="icon"
              className="size-8"
              onClick={onClose}
              aria-label="Close"
            >
              <XIcon />
            </Button>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <h3 className="min-w-0 break-words text-2xl font-semibold leading-snug">
            <Sanskrit>{word.surface}</Sanskrit>
          </h3>
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-xs font-medium",
              meta.badge,
            )}
          >
            {meta.label}
          </span>
          {busy && <Spinner />}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {acceptable && (
            <Button
              size="sm"
              onClick={() => {
                confirmWords([word.id]);
                if (toCheck) setSelectedWord(toCheck);
              }}
            >
              <CheckIcon />
              {toCheck ? "Accept, next word" : "Accept"}
            </Button>
          )}
          <Button
            size="sm"
            variant="outline"
            disabled={word.locked || busy}
            onClick={() => void runs.lookUpWords([word.id])}
          >
            <SearchIcon />
            Look up
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={word.locked || tool.splits.loading}
            onClick={() => {
              setTab("parts");
              tool.findSplits();
            }}
          >
            <ScissorsIcon />
            Split
          </Button>
          {nextInLine && (
            <Button
              size="sm"
              variant="outline"
              disabled={
                word.locked || doc.words[nextInLine].locked || tool.joins.loading
              }
              onClick={() => {
                setTab("parts");
                tool.findJoins([word.id, nextInLine]);
              }}
            >
              <MergeIcon />
              Join next
            </Button>
          )}
          {word.joinedFrom && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => unJoinWord(word.id)}
            >
              <Undo2Icon />
              Undo join
            </Button>
          )}
          {word.parentId && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => unSplitWord(word.parentId!)}
            >
              <Undo2Icon />
              Undo split
            </Button>
          )}
        </div>
      </div>

      <Tabs
        value={tab}
        onValueChange={setTab}
        className="flex min-h-0 flex-1 flex-col"
      >
        <TabsList className="mx-3 mt-3 grid h-auto shrink-0 grid-cols-4">
          {TABS.map((t) => (
            <TabsTrigger key={t.value} value={t.value} className="px-1 text-xs">
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>
        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          <TabsContent value="meaning" className="mt-0">
            <MeaningTab word={word} doc={doc} />
          </TabsContent>
          <TabsContent value="grammar" className="mt-0">
            <GrammarTab word={word} doc={doc} />
          </TabsContent>
          <TabsContent value="parts" className="mt-0">
            <WordSplitJoin word={word} tool={tool} aiParts={aiParts} />
          </TabsContent>
          <TabsContent value="lookup" className="mt-0">
            <WordLookup word={word} entityId={entityId} />
          </TabsContent>
        </div>
      </Tabs>

      <div className="shrink-0 space-y-2 border-t p-3">
        {aiParts.length > 1 && tab !== "parts" && (
          <p className="text-sm">
            AI reads this as <Sanskrit>{aiParts.join(" + ")}</Sanskrit>.{" "}
            <Button
              variant="link"
              className="h-auto p-0"
              onClick={() => setTab("parts")}
            >
              Split it
            </Button>
          </p>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <ModelPicker className="min-w-0 flex-1" disabled={asking} />
          <Button
            size="sm"
            variant="outline"
            disabled={word.locked || busy}
            onClick={() => void askAi()}
          >
            {asking ? <Spinner /> : <SparklesIcon />}
            Ask AI
          </Button>
        </div>
      </div>
    </aside>
  );
}

function MeaningTab({
  word,
  doc,
}: {
  word: WordAnalysis;
  doc: SlokamAnalysisDoc;
}) {
  const toggleGloss = useAnalysisStore((s) => s.toggleGloss);
  const setCustomGloss = useAnalysisStore((s) => s.setCustomGloss);
  // the reader's language first, otherwise in the order they were found
  const glosses = [...word.glosses].sort(
    (a, b) =>
      Number(b.language === doc.meaningLanguage) -
      Number(a.language === doc.meaningLanguage),
  );
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h4 className="text-sm font-medium">What it means here</h4>
        {glosses.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No meanings yet. Look the word up, ask AI, or write your own.
          </p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {glosses.map((g) => {
              const chosen =
                !word.chosen.customGloss?.trim() &&
                (word.chosen.glossIds.includes(g.id) ||
                  (word.chosen.glossIds.length === 0 && glosses.length === 1));
              return (
                <button
                  key={g.id}
                  type="button"
                  aria-pressed={chosen}
                  onClick={() => toggleGloss(word.id, g.id)}
                  className={cn(
                    "rounded-md border px-2.5 py-1 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    textFont(g.text),
                    chosen
                      ? "border-primary bg-primary/10"
                      : "hover:border-primary/50",
                  )}
                >
                  {g.language === "SAN" ? <Sanskrit>{g.text}</Sanskrit> : g.text}
                  <span className="ml-1.5 text-xs text-muted-foreground">
                    {g.dict ?? ORIGIN_LABEL[g.origin]}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`own-${word.id}`}>Your own wording</Label>
        <Input
          id={`own-${word.id}`}
          value={word.chosen.customGloss ?? ""}
          maxLength={300}
          onChange={(e) => setCustomGloss(word.id, e.target.value)}
          className={textFont(word.chosen.customGloss ?? "")}
        />
        <p className="text-xs text-muted-foreground">
          Used instead of the meanings above.
        </p>
      </div>
    </div>
  );
}

function GrammarTab({
  word,
  doc,
}: {
  word: WordAnalysis;
  doc: SlokamAnalysisDoc;
}) {
  const chooseReading = useAnalysisStore((s) => s.chooseReading);
  const addReading = useAnalysisStore((s) => s.addReading);
  const [adding, setAdding] = useState(false);
  const [stem, setStem] = useState("");
  const [tags, setTags] = useState("");
  const [isRoot, setIsRoot] = useState(false);
  const script = editScheme(doc.displayScheme);
  const chosenId = word.chosen.readingId ?? word.readings[0]?.id;

  return (
    <div className="space-y-4">
      {word.readings.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No grammar yet. Look the word up, or add it by hand.
        </p>
      ) : (
        <ul className="space-y-1.5">
          {word.readings.map((r) => (
            <li key={r.id}>
              <button
                type="button"
                aria-pressed={r.id === chosenId}
                onClick={() => chooseReading(word.id, r.id)}
                className={cn(
                  "w-full space-y-1 rounded-md border px-3 py-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  r.id === chosenId
                    ? "border-primary bg-primary/10"
                    : "hover:border-primary/50",
                )}
              >
                <span className="flex items-baseline justify-between gap-2">
                  <span className="text-base font-medium">
                    {r.isRoot && "√"}
                    <Sanskrit>{r.stem}</Sanskrit>
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {ORIGIN_LABEL[r.origin]}
                  </span>
                </span>
                {r.tags.length > 0 && (
                  <span className="block text-muted-foreground">
                    <GrammarTags tags={r.tags} />
                  </span>
                )}
                {r.compoundParts?.map((part, i) => (
                  <span key={i} className="block text-muted-foreground">
                    {i + 1}. {part.isRoot && "√"}
                    <Sanskrit>{part.stem}</Sanskrit>
                    {part.tags.length > 0 && (
                      <>
                        {" · "}
                        <GrammarTags tags={part.tags} />
                      </>
                    )}
                  </span>
                ))}
              </button>
            </li>
          ))}
        </ul>
      )}

      {adding ? (
        <form
          className="space-y-2.5 rounded-md border p-3"
          onSubmit={(e) => {
            e.preventDefault();
            addReading(word.id, {
              stem: typedToDevanagari(stem, script),
              isRoot,
              tags: tags
                .split(",")
                .map((t) => t.trim())
                .filter(Boolean),
              origin: "manual",
            });
            setAdding(false);
            setStem("");
            setTags("");
            setIsRoot(false);
          }}
        >
          <div className="space-y-1">
            <Label htmlFor={`stem-${word.id}`}>Stem or root</Label>
            <Input
              id={`stem-${word.id}`}
              autoFocus
              value={stem}
              onChange={(e) => setStem(e.target.value)}
              placeholder={toDisplayScript("कृ", "SAN", script)}
              className={scriptFont(script)}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor={`tags-${word.id}`}>Grammar</Label>
            <Input
              id={`tags-${word.id}`}
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="nominative, singular"
            />
          </div>
          <Label className="flex items-center gap-2 font-normal">
            <Checkbox
              checked={isRoot}
              onCheckedChange={(on) => setIsRoot(on === true)}
            />
            It is a verbal root (√)
          </Label>
          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={!stem.trim()}>
              Add
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setAdding(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <Button size="sm" variant="ghost" onClick={() => setAdding(true)}>
          <PlusIcon />
          Add by hand
        </Button>
      )}
    </div>
  );
}
