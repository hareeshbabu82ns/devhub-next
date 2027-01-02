"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import type { AiSelection } from "@/lib/ai/config";
import {
  effectiveGloss,
  isVerseOrder,
  needsAiMeaning,
} from "@/lib/slokam-analysis/compose";
import {
  hashActiveWords,
  hashMeaningInputs,
  isParseStale,
  meaningInputSnapshot,
} from "@/lib/slokam-analysis/hash";
import type { SlokamAnalysisDoc } from "@/lib/slokam-analysis/types";
import { useAnalysisStoreApi } from "./analysis-store";
import {
  AI_URL,
  chooseMeanings,
  postAi,
  RUN_URL,
  streamWords,
} from "./analysis-api";
import { readNdjsonStream } from "./stream-client";

/** Everything the Studio can have running against a server */
export type RunKind =
  | "splits"
  | "words"
  | "parse"
  | "choose"
  | "order"
  | "translate"
  | "ask";

type Run = { kind: RunKind; controller: AbortController };

const messageOf = (err: unknown, fallback: string) =>
  err instanceof Error ? err.message : fallback;

/** Words a look-up could still add something to */
const wordsToLookUp = (doc: SlokamAnalysisDoc) =>
  doc.activeWordIds.filter((id) => {
    const w = doc.words[id];
    return (
      w && !w.locked && (w.readings.length === 0 || !effectiveGloss(w).text)
    );
  });

/**
 * Runs the steps of an analysis and puts what they find into the store. A
 * result that arrives after another branch was opened is dropped.
 */
export function useAnalysisRuns({
  entityId,
  model,
  checkpoint,
}: {
  entityId: string;
  /** The model the reader picked; null for the default */
  model: AiSelection | null;
  /** Saves a version to return to; false when that failed */
  checkpoint: (label: string) => Promise<boolean>;
}) {
  const store = useAnalysisStoreApi();
  const runs = useRef(new Set<Run>());
  const [running, setRunning] = useState<RunKind[]>([]);
  const [analysing, setAnalysing] = useState(false);
  const [lookingUp, setLookingUp] = useState<string[]>([]);
  /** The translation while it is being written; the doc gets the finished one */
  const [draft, setDraft] = useState<string | null>(null);
  const analysisRef = useRef<AbortController | null>(null);

  const stop = useCallback((kind?: RunKind) => {
    if (!kind) analysisRef.current?.abort();
    for (const run of runs.current) {
      if (!kind || run.kind === kind) run.controller.abort();
    }
  }, []);
  useEffect(() => {
    // nothing may go on once another branch is open or the page is left
    const unsubscribe = store.subscribe((state, before) => {
      if (state.sessionEpoch !== before.sessionEpoch) stop();
    });
    return () => {
      unsubscribe();
      stop();
    };
  }, [stop, store]);

  /** Runs one step; true when it finished and its branch is still open. */
  const run = useCallback(
    async (
      kind: RunKind,
      failure: string,
      work: (signal: AbortSignal, isCurrent: () => boolean) => Promise<void>,
    ): Promise<boolean> => {
      const entry: Run = { kind, controller: new AbortController() };
      const { signal } = entry.controller;
      const epoch = store.getState().sessionEpoch;
      const isCurrent = () =>
        !signal.aborted && store.getState().sessionEpoch === epoch;
      const show = () => setRunning([...runs.current].map((r) => r.kind));
      runs.current.add(entry);
      show();
      try {
        await work(signal, isCurrent);
        return isCurrent();
      } catch (err) {
        if (isCurrent()) toast.error(messageOf(err, failure));
        return false;
      } finally {
        runs.current.delete(entry);
        show();
      }
    },
    [store],
  );

  const splitLines = useCallback(
    (lineIds?: string[], options: { quiet?: boolean; step?: string } = {}) =>
      run("splits", "The lines could not be split", async (signal, isCurrent) => {
        const doc = store.getState().doc;
        const lines = (doc?.source.lines ?? []).filter(
          (l) => !lineIds || lineIds.includes(l.id),
        );
        if (!doc || lines.length === 0) return;
        const failed: string[] = [];
        await readNdjsonStream<{
          type: string;
          lineId?: string;
          candidates?: string[][];
          error?: string;
        }>(
          RUN_URL,
          {
            mode: "splits",
            sourceLanguage: doc.sourceLanguage,
            lines: lines.map(({ id, text }) => ({ id, text })),
            limit: 5,
          },
          (ev) => {
            if (!isCurrent()) return;
            if (ev.type === "line-splits" && ev.lineId && ev.candidates) {
              store.getState().applyLineSplitResults(ev.lineId, ev.candidates, {
                // splits found on opening are not work to be saved yet
                markDirty: !options.quiet,
                step: options.step,
              });
            }
            if (ev.type === "line-error" && ev.error) failed.push(ev.error);
            if (ev.type === "error" && ev.error) throw new Error(ev.error);
          },
          signal,
        );
        if (failed.length > 0) throw new Error(failed[0]);
      }),
    [run, store],
  );

  const lookUpWords = useCallback(
    async (
      wordIds: string[],
      options: { quiet?: boolean; step?: string } = {},
    ) => {
      const doc = store.getState().doc;
      const words = wordIds.flatMap((id) => {
        const w = doc?.words[id];
        return w && !w.locked ? [w] : [];
      });
      if (!doc || words.length === 0) {
        if (!options.quiet) toast.info("Nothing to look up: the words are locked");
        return false;
      }
      const ids = words.map((w) => w.id);
      const step = options.step ?? `look-up-${Date.now()}`;
      setLookingUp((prev) => [...prev, ...ids]);
      let found = 0;
      const ok = await run(
        "words",
        "The words could not be looked up",
        async (signal, isCurrent) => {
          await streamWords(
            doc.sourceLanguage,
            words,
            (wordId, patch) => {
              if (!isCurrent()) return;
              if (patch.readings.length || patch.glosses.length) found++;
              store.getState().applyWordResolution(wordId, patch, step);
              setLookingUp((prev) => prev.filter((id) => id !== wordId));
            },
            signal,
          );
        },
      );
      setLookingUp((prev) => prev.filter((id) => !ids.includes(id)));
      if (ok && !options.quiet) {
        if (found === 0) toast.info("No dictionary or grammar entry was found");
        else if (ids.length > 1) {
          toast.success(`Found entries for ${found} of ${ids.length} words`);
        }
      }
      return ok;
    },
    [run, store],
  );

  /** Looks up the words that came with another split of these lines. */
  const lookUpNewWords = useCallback(
    (lineIds: string[], step: string) => {
      const doc = store.getState().doc;
      const fresh = (doc?.activeWordIds ?? []).filter((id) => {
        const w = doc?.words[id];
        return (
          w &&
          lineIds.includes(w.lineId) &&
          !w.readings.length &&
          !w.glosses.length
        );
      });
      if (fresh.length > 0) void lookUpWords(fresh, { quiet: true, step });
    },
    [lookUpWords, store],
  );

  const parseVerse = useCallback(
    (options: { quiet?: boolean; step?: string } = {}) =>
      run("parse", "The sentence could not be parsed", async (signal, isCurrent) => {
        const doc = store.getState().doc;
        if (!doc || doc.activeWordIds.length === 0) return;
        const sentForHash = hashActiveWords(doc);
        await readNdjsonStream<{
          type: string;
          status?: "OK" | "NO_PARSE" | "TIMEOUT";
          relations?: Array<{ from: string; to: string; label: string }>;
          error?: string;
        }>(
          RUN_URL,
          {
            mode: "parse",
            sourceLanguage: doc.sourceLanguage,
            words: doc.activeWordIds.flatMap((id) => {
              const w = doc.words[id];
              return w ? [{ id: w.id, surface: w.surface }] : [];
            }),
          },
          (ev) => {
            if (!isCurrent()) return;
            if (ev.type === "error" && ev.error) throw new Error(ev.error);
            if (ev.type !== "parse" || !ev.status) return;
            const relations = ev.relations ?? [];
            store
              .getState()
              .applyParseResult({ status: ev.status, relations }, sentForHash);
            if (options.quiet) return;
            if (ev.status === "OK") {
              toast.success(`Found ${relations.length} relations between the words`);
            } else if (ev.status === "TIMEOUT") {
              toast.info("The parser ran out of time on this verse");
            } else {
              toast.info("The parser found no sentence in these words");
            }
          },
          signal,
        );
      }),
    [run, store],
  );

  const chooseWithAi = useCallback(
    (
      what: "meanings" | "order" | "both",
      options: { quiet?: boolean; step?: string } = {},
    ) =>
      run(what === "order" ? "order" : "choose", "The AI request failed", async (signal, isCurrent) => {
        const doc = store.getState().doc;
        if (!doc || doc.activeWordIds.length === 0) return;
        const answer = await chooseMeanings({ doc, entityId, model }, signal);
        if (!isCurrent()) return;
        const changed = store.getState().applyAiChoices(
          {
            words: what === "order" ? [] : answer.words,
            order: what === "meanings" ? null : answer.order,
          },
          options.step ?? `choose-${Date.now()}`,
        );
        if (options.quiet) return;
        if (what === "order") {
          if (answer.order) toast.success("The words stand in prose order now");
          else toast.info("The model gave no complete order. Try another model.");
        } else if (changed > 0) {
          toast.success(`Suggested ${changed} meaning${changed === 1 ? "" : "s"}`);
        } else {
          toast.info("No meaning was changed");
        }
      }),
    [entityId, model, run, store],
  );

  /** Asks about one word; returns the parts when it is made of several. */
  const askAboutWord = useCallback(
    async (wordId: string): Promise<string[]> => {
      const doc = store.getState().doc;
      const word = doc?.words[wordId];
      if (!doc || !word || word.locked) return [];
      let parts: string[] = [];
      setLookingUp((prev) => [...prev, wordId]);
      await run("ask", "The AI request failed", async (signal, isCurrent) => {
        const { suggestion } = await postAi<{
          suggestion: {
            splitParts: string[];
            stem: string;
            isRoot: boolean;
            tags: string[];
            gloss: string;
          } | null;
        }>(
          {
            action: "word",
            word: word.surface,
            verseText: doc.source.rawText,
            meaningLanguage: doc.meaningLanguage,
            model,
          },
          signal,
        );
        if (!isCurrent()) return;
        if (!suggestion?.gloss && !suggestion?.stem) {
          toast.info("The model had nothing to say about this word. Try another model.");
          return;
        }
        const { stem, isRoot, tags, gloss } = suggestion;
        store.getState().applyAiWord(wordId, {
          reading: stem ? { stem, isRoot, tags } : undefined,
          gloss: gloss || undefined,
        });
        if (suggestion.splitParts.length >= 2) parts = suggestion.splitParts;
      });
      setLookingUp((prev) => prev.filter((id) => id !== wordId));
      return parts;
    },
    [model, run, store],
  );

  const translate = useCallback(
    (options: { step?: string } = {}) =>
      run("translate", "The AI request failed", async (signal, isCurrent) => {
        const doc = store.getState().doc;
        if (!doc || doc.activeWordIds.length === 0) return;
        const epoch = store.getState().sessionEpoch;
        const madeFrom = {
          forHash: hashMeaningInputs(doc),
          inputs: meaningInputSnapshot(doc),
        };
        let label = "";
        let text = "";
        setDraft("");
        try {
          await readNdjsonStream<{
            type: string;
            model?: string;
            text?: string;
            error?: string;
          }>(
            AI_URL,
            { action: "synthesize", doc, model },
            (ev) => {
              if (!isCurrent()) return;
              if (ev.type === "meta" && ev.model) label = ev.model;
              if (ev.type === "delta" && ev.text) {
                text += ev.text;
                setDraft(text);
              }
              if (ev.type === "error") throw new Error(ev.error || "AI failed");
            },
            signal,
          );
        } finally {
          setDraft(null);
          // stopped by the reader: what was written so far is kept, but never
          // in a branch that was opened in the meantime
          if (text.trim() && store.getState().sessionEpoch === epoch) {
            store
              .getState()
              .setPolishedMeaning(text.trim(), "ai", label, madeFrom, options.step);
          }
        }
      }),
    [model, run, store],
  );

  /** Does every step that is still open, in order. */
  const analyse = useCallback(
    async (withAi: boolean) => {
      if (analysisRef.current) return;
      const controller = new AbortController();
      analysisRef.current = controller;
      setAnalysing(true);
      const epoch = store.getState().sessionEpoch;
      const goesOn = () =>
        !controller.signal.aborted && store.getState().sessionEpoch === epoch;
      const doc = () => store.getState().doc!;
      const step = `analyse-${Date.now()}`;
      const quiet = { quiet: true, step };
      try {
        if (!(await checkpoint("Before analysing"))) return;

        const withoutWords = doc().source.lines.filter(
          (l) => !doc().activeWordIds.some((id) => doc().words[id]?.lineId === l.id),
        );
        if (withoutWords.length > 0) {
          await splitLines(withoutWords.map((l) => l.id), { step });
        }
        if (!goesOn()) return;
        if (doc().activeWordIds.length === 0) {
          toast.info(
            "The verse has no words yet. Split it by hand under “Splits”, then analyse again.",
          );
          return;
        }

        const open = wordsToLookUp(doc());
        if (open.length > 0) await lookUpWords(open, quiet);
        if (goesOn() && isParseStale(doc())) await parseVerse(quiet);
        if (goesOn() && withAi) {
          const meanings = doc().activeWordIds.some((id) => {
            const w = doc().words[id];
            return w && needsAiMeaning(doc(), w);
          });
          const order = isVerseOrder(doc());
          if (meanings || order) {
            await chooseWithAi(
              meanings && order ? "both" : meanings ? "meanings" : "order",
              quiet,
            );
          }
        }
        if (goesOn() && withAi && !doc().meaning.polishedText.trim()) {
          await translate({ step });
        }
        if (!goesOn()) return;
        const words = doc().activeWordIds.map((id) => doc().words[id]);
        const known = words.filter((w) => w && effectiveGloss(w).text).length;
        toast.success(`Done: ${known} of ${words.length} words have a meaning`);
      } finally {
        if (analysisRef.current === controller) analysisRef.current = null;
        setAnalysing(false);
      }
    },
    [checkpoint, chooseWithAi, lookUpWords, parseVerse, splitLines, store, translate],
  );

  return useMemo(
    () => ({
      running,
      isRunning: (kind: RunKind) => running.includes(kind),
      analysing,
      lookingUp,
      draft,
      splitLines,
      lookUpWords,
      lookUpNewWords,
      parseVerse,
      chooseWithAi,
      askAboutWord,
      translate,
      analyse,
      stop,
    }),
    [
      running,
      analysing,
      lookingUp,
      draft,
      splitLines,
      lookUpWords,
      lookUpNewWords,
      parseVerse,
      chooseWithAi,
      askAboutWord,
      translate,
      analyse,
      stop,
    ],
  );
}

export type AnalysisRuns = ReturnType<typeof useAnalysisRuns>;
export { wordsToLookUp };
