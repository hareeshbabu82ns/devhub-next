"use client";

import type { ReactNode } from "react";
import {
  CheckCheckIcon,
  CheckIcon,
  ChevronDownIcon,
  LanguagesIcon,
  ListOrderedIcon,
  NetworkIcon,
  SearchIcon,
  SparklesIcon,
  SplitIcon,
  SquareIcon,
  WandSparklesIcon,
} from "lucide-react";
import { useAiModels } from "@/components/features/ai/use-ai-models";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { effectiveGloss, isVerseOrder } from "@/lib/slokam-analysis/compose";
import { isMeaningStale, isParseStale } from "@/lib/slokam-analysis/hash";
import {
  activeCandidate,
  activeWords,
  wordStatus,
  type SlokamAnalysisDoc,
} from "@/lib/slokam-analysis/types";
import { cn } from "@/lib/utils";
import useAnalysisStore from "./analysis-store";
import { ModelPicker, useStoredState } from "./studio-parts";
import type { AnalysisRuns, RunKind } from "./use-analysis-runs";

const RUNNING_TEXT: Record<RunKind, string> = {
  splits: "Splitting the lines into words…",
  words: "Looking the words up…",
  parse: "Working out the sentence, which can take 20 seconds…",
  choose: "AI is choosing the meanings that fit…",
  order: "AI is putting the words in prose order…",
  translate: "AI is writing the translation…",
  ask: "Asking AI about the word…",
};

type Step = {
  title: string;
  state: string;
  done: boolean;
  kinds: RunKind[];
  menu: {
    icon: ReactNode;
    label: string;
    hint: string;
    disabled?: boolean;
    run: () => void;
  }[];
};

function progressOf(doc: SlokamAnalysisDoc) {
  const words = activeWords(doc);
  const splitLines = doc.source.lines.filter((l) =>
    words.some((w) => w.lineId === l.id),
  ).length;
  return {
    words: words.length,
    allSplit: words.length > 0 && splitLines === doc.source.lines.length,
    splitsToCheck: doc.lineSplits.filter((ls) => {
      const active = activeCandidate(ls);
      return active?.origin === "service" && active.confirmed === false;
    }).length,
    known: words.filter((w) => effectiveGloss(w).text).length,
    suggested: words
      .filter((w) => wordStatus(w) === "suggested" && effectiveGloss(w).text)
      .map((w) => w.id),
    ordered: !isVerseOrder(doc),
    parsed: doc.parse?.status === "OK" && !isParseStale(doc),
    translated: !!doc.meaning.polishedText.trim(),
    outdated: isMeaningStale(doc),
  };
}

/** The four steps of an analysis: how far each one is, and what can do it. */
export default function StudioGuide({
  runs,
  checkpoint,
}: {
  runs: AnalysisRuns;
  checkpoint: (label: string) => Promise<boolean>;
}) {
  const doc = useAnalysisStore((s) => s.doc);
  const confirmWords = useAnalysisStore((s) => s.confirmWords);
  const { configured } = useAiModels();
  const [aiSwitch, setAiSwitch] = useStoredState(
    "slokam-analysis:ai",
    ["on", "off"],
    "on",
  );
  if (!doc) return null;

  const p = progressOf(doc);
  const noAi = configured === false;
  const noWords = p.words === 0;
  /** Changes the whole verse, so there is a version to return to */
  const safely = (label: string, run: () => unknown) => () =>
    void checkpoint(label).then((saved) => saved && run());

  const steps: Step[] = [
    {
      title: "Words",
      state: noWords
        ? "not split yet"
        : p.splitsToCheck > 0
          ? `${p.words}, check the split`
          : String(p.words),
      done: p.allSplit && p.splitsToCheck === 0,
      kinds: ["splits"],
      menu: [
        {
          icon: <SplitIcon />,
          label: "Split the lines",
          hint: "Adds the ways the Sanskrit service splits every line",
          run: safely("Before splitting again", () => runs.splitLines()),
        },
      ],
    },
    {
      title: "Meanings",
      state: noWords
        ? "none yet"
        : p.suggested.length > 0
          ? `${p.known} of ${p.words}, ${p.suggested.length} to check`
          : `${p.known} of ${p.words}`,
      done: !noWords && p.known === p.words && p.suggested.length === 0,
      kinds: ["words", "choose", "ask"],
      menu: [
        {
          icon: <SearchIcon />,
          label: "Look all words up",
          hint: "Grammar, dictionaries and explained verses of the library",
          disabled: noWords,
          run: safely("Before looking all words up", () =>
            runs.lookUpWords(doc.activeWordIds),
          ),
        },
        {
          icon: <SparklesIcon />,
          label: "Choose the meanings with AI",
          hint: "The one that fits this verse, in your meaning language",
          disabled: noWords || noAi,
          run: safely("Before AI meanings", () => runs.chooseWithAi("meanings")),
        },
        {
          icon: <CheckCheckIcon />,
          label: "Accept all suggestions",
          hint:
            p.suggested.length > 0
              ? `${p.suggested.length} words are waiting for you`
              : "Nothing is waiting",
          disabled: p.suggested.length === 0,
          run: () => confirmWords(p.suggested),
        },
      ],
    },
    {
      title: "Sentence order",
      state: noWords
        ? "none yet"
        : p.ordered
          ? "prose order"
          : p.parsed
            ? "relations found"
            : "as in the verse",
      done: !noWords && (p.ordered || p.parsed),
      kinds: ["parse", "order"],
      menu: [
        {
          icon: <NetworkIcon />,
          label: "Find how the words relate",
          hint: "Subject, object and so on, from the Sanskrit service",
          disabled: noWords,
          run: () => void runs.parseVerse(),
        },
        {
          icon: <ListOrderedIcon />,
          label: "Arrange with AI",
          hint: "Puts the words in the order of a prose sentence",
          disabled: noWords || noAi,
          run: () => void runs.chooseWithAi("order"),
        },
      ],
    },
    {
      title: "Translation",
      state: p.translated ? (p.outdated ? "out of date" : "written") : "none yet",
      done: p.translated && !p.outdated,
      kinds: ["translate"],
      menu: [
        {
          icon: <LanguagesIcon />,
          label: p.translated ? "Write it again with AI" : "Write it with AI",
          hint: "From the words, meanings and order you chose",
          disabled: noWords || noAi,
          run: () => void runs.translate(),
        },
      ],
    },
  ];

  const busy = runs.analysing || runs.running.length > 0;
  const current = runs.running[runs.running.length - 1];
  /** Nothing is left that can be done without the reader */
  const complete =
    p.allSplit &&
    p.known === p.words &&
    (p.ordered || p.parsed) &&
    p.translated &&
    !p.outdated;

  return (
    <section
      aria-label="Steps of the analysis"
      className="space-y-3 rounded-xl border bg-card p-3"
    >
      <ol className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        {steps.map((step, i) => {
          const running = step.kinds.some((kind) => runs.isRunning(kind));
          return (
            <li key={step.title}>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="flex h-full w-full items-center gap-2 rounded-lg border bg-background px-2.5 py-2 text-left transition-colors hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span
                      className={cn(
                        "flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-medium tabular-nums [&_svg]:size-3.5",
                        step.done
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          : "bg-muted text-muted-foreground",
                      )}
                    >
                      {running ? <Spinner /> : step.done ? <CheckIcon /> : i + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium leading-tight">
                        {step.title}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {step.state}
                      </span>
                    </span>
                    <ChevronDownIcon className="size-4 shrink-0 text-muted-foreground" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-72">
                  {step.menu.map((item) => (
                    <DropdownMenuItem
                      key={item.label}
                      disabled={item.disabled || runs.analysing || running}
                      onSelect={item.run}
                      className="items-start"
                    >
                      <span className="mt-0.5 shrink-0">{item.icon}</span>
                      <span>
                        <span className="block">{item.label}</span>
                        <span className="block text-xs text-muted-foreground">
                          {item.hint}
                        </span>
                      </span>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </li>
          );
        })}
      </ol>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {busy ? (
          <Button variant="outline" onClick={() => runs.stop()}>
            <SquareIcon />
            Stop
          </Button>
        ) : (
          <Button
            variant={complete ? "outline" : "default"}
            onClick={() => void runs.analyse(aiSwitch === "on" && !noAi)}
          >
            <WandSparklesIcon />
            Analyse verse
          </Button>
        )}
        {busy ? (
          <p
            className="flex items-center gap-2 text-sm text-muted-foreground"
            role="status"
          >
            <Spinner />
            {current ? RUNNING_TEXT[current] : "Starting…"}
          </p>
        ) : (
          <>
            <Label className="flex items-center gap-2 font-normal">
              <Switch
                checked={aiSwitch === "on" && !noAi}
                disabled={noAi}
                onCheckedChange={(on) => setAiSwitch(on ? "on" : "off")}
              />
              Use AI
            </Label>
            {(aiSwitch === "on" || noAi) && <ModelPicker />}
            <p className="text-xs text-muted-foreground">
              Does the steps that are still open. What you chose stays.
            </p>
          </>
        )}
      </div>
    </section>
  );
}
