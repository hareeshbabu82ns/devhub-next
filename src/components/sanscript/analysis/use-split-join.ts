"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { toDisplayScript } from "@/lib/slokam-analysis/source";
import useAnalysisStore, { useAnalysisStoreApi } from "./analysis-store";
import { fetchJoinedForms, fetchWordSplits } from "./analysis-api";
import type { AnalysisRuns } from "./use-analysis-runs";

export type Choices<T> = { loading: boolean; error: string | null; found: T[] | null };

const NOTHING: Choices<never> = { loading: false, error: null, found: null };
const LOADING: Choices<never> = { loading: true, error: null, found: null };

/**
 * Joins the open word with its neighbours or splits it, with the forms of the
 * Sanskrit service. A single way to join is taken right away; several are
 * returned for the reader to choose from.
 */
export function useSplitJoin(wordId: string, runs: AnalysisRuns) {
  const store = useAnalysisStoreApi();
  const [joins, setJoins] = useState<Choices<string>>(NOTHING);
  /** The words that `joins` belongs to */
  const [joinsOf, setJoinsOf] = useState("");
  const picked = useAnalysisStore((s) => s.joinIds.join());
  const [splits, setSplits] = useState<Choices<string[]>>(NOTHING);
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);

  /** What changed a moment ago is looked up in the same undo step. */
  const join = (wordIds: string[], form: string) => {
    const step = `join-${Date.now()}`;
    const joined = store.getState().joinWords(wordIds, form, step);
    if (!joined) {
      toast.error("These words changed in the meantime. Pick them again.");
      return;
    }
    const doc = store.getState().doc!;
    toast.success(
      `Joined as ${toDisplayScript(form, doc.sourceLanguage, doc.displayScheme)}`,
    );
    void runs.lookUpWords([joined], { quiet: true, step });
  };

  const split = (parts: string[]) => {
    const step = `part-${Date.now()}`;
    const ids = store.getState().subSplitWord(wordId, parts, step);
    if (ids.length > 0) void runs.lookUpWords(ids, { quiet: true, step });
  };

  async function ask<T>(
    show: (choices: Choices<T>) => void,
    fetchChoices: (signal: AbortSignal) => Promise<T[]>,
    take?: (only: T) => unknown,
  ) {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    const epoch = store.getState().sessionEpoch;
    show(LOADING);
    try {
      const found = await fetchChoices(controller.signal);
      if (controller.signal.aborted || store.getState().sessionEpoch !== epoch) {
        return;
      }
      show({ loading: false, error: null, found });
      if (take && found.length === 1) take(found[0]);
    } catch (err) {
      if (controller.signal.aborted) return;
      show({
        loading: false,
        error: err instanceof Error ? err.message : "The Sanskrit service failed",
        found: null,
      });
    }
  }

  const findJoins = (wordIds: string[]) => {
    const doc = store.getState().doc;
    if (!doc || wordIds.length < 2) return;
    store.getState().setJoinIds(wordIds);
    setJoinsOf(wordIds.join());
    setSplits((s) => (s.loading ? NOTHING : s));
    void ask(
      setJoins,
      (signal) =>
        fetchJoinedForms(
          doc.sourceLanguage,
          wordIds.map((id) => doc.words[id].surface),
          signal,
        ),
      // other words may have been picked while the service was thinking
      (only) =>
        store.getState().joinIds.join() === wordIds.join() &&
        join(wordIds, only),
    );
  };

  const findSplits = () => {
    const doc = store.getState().doc;
    if (!doc) return;
    setJoins((j) => (j.loading ? NOTHING : j));
    void ask(setSplits, (signal) =>
      fetchWordSplits(doc.sourceLanguage, doc.words[wordId].surface, signal),
    );
  };

  return {
    // once other words are picked, the forms on show no longer belong to them
    joins: joinsOf === picked ? joins : NOTHING,
    splits,
    join,
    split,
    findJoins,
    findSplits,
  };
}

export type SplitJoin = ReturnType<typeof useSplitJoin>;
