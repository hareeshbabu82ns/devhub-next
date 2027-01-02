"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import {
  ensureMainBranchAction,
  forkBranchAction,
  getAnalysisContextAction,
  loadBranchAction,
  saveCheckpointAction,
  saveDraftAction,
} from "@/app/(app)/entities/analysis-actions";
import {
  useLanguageAtomValue,
  useMeaningLanguageAtomValue,
} from "@/hooks/use-config";
import { seedDocFromSahitya } from "@/lib/slokam-analysis/seed-from-sahitya";
import {
  schemeForAppLanguage,
  type SourceGate,
} from "@/lib/slokam-analysis/source";
import type {
  BranchSummary,
  SlokamAnalysisDoc,
  VersionReason,
  VersionSummary,
} from "@/lib/slokam-analysis/types";
import useAnalysisStore, { useAnalysisStoreApi } from "./analysis-store";

const AUTOSAVE_MS = 3000;
/** Wait after a failed save, e.g. without a connection */
const RETRY_MS = 15_000;
const LOCAL_DRAFT_MS = 600;

const draftKey = (entityId: string, branchId = "new") =>
  `slokam-analysis:${entityId}:${branchId}`;

export type LocalDraft = {
  doc: SlokamAnalysisDoc;
  baseRevision: number;
  savedAt: string;
};

function readLocalDraft(
  entityId: string,
  branch: BranchSummary | null,
): LocalDraft | null {
  try {
    const raw = localStorage.getItem(draftKey(entityId, branch?.id));
    const draft = raw ? (JSON.parse(raw) as LocalDraft) : null;
    if (!draft?.doc || !draft.savedAt) return null;
    const saved = branch ? new Date(branch.updatedAt).getTime() : 0;
    return new Date(draft.savedAt).getTime() > saved + 2000 ? draft : null;
  } catch {
    return null;
  }
}

function dropLocalDraft(entityId: string, branchId?: string) {
  try {
    localStorage.removeItem(draftKey(entityId, branchId));
  } catch {
    // storage is blocked: there was no draft either
  }
}

/** Lines without any words yet, such as those the import has none for */
const linesWithoutWords = (doc: SlokamAnalysisDoc) =>
  doc.source.lines
    .filter(
      (line) =>
        !doc.lineSplits.find((split) => split.lineId === line.id)?.candidates
          .length,
    )
    .map((line) => line.id);

/**
 * Loads the analysis of a verse and keeps it saved: branches, versions,
 * autosave and the copy in the browser. Everything that writes to the
 * database waits for the write before it and then sends what is open at that
 * moment, so two saves of this page never conflict with each other.
 */
export function useStudioSession(entityId: string) {
  const router = useRouter();
  const requestedBranch = useSearchParams().get("branch");
  const store = useAnalysisStoreApi();

  // Read once: changing the app's language must not reload an open analysis
  const appLanguage = useRef(useLanguageAtomValue());
  const appMeaningLanguage = useRef(useMeaningLanguageAtomValue() || "ENG");

  const doc = useAnalysisStore((s) => s.doc);
  const branch = useAnalysisStore((s) => s.branch);
  const dirty = useAnalysisStore((s) => s.dirty);
  const saving = useAnalysisStore((s) => s.saving);
  const saveFailed = useAnalysisStore((s) => !!s.saveError);
  const conflictMessage = useAnalysisStore((s) => s.conflictMessage);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [sourceGate, setSourceGate] = useState<SourceGate | null>(null);
  const [sourceText, setSourceText] = useState("");
  const [entityMeanings, setEntityMeanings] = useState<
    Array<{ language: string; value: string }>
  >([]);
  const [localDraft, setLocalDraft] = useState<LocalDraft | null>(null);
  /** Lines of a new analysis that are to be split right away */
  const [needsSplit, setNeedsSplit] = useState<string[]>([]);

  const loadedEntity = useRef<string | null>(null);
  const loadedBranch = useRef<string | null>(null);
  const imported = useRef<{
    work?: string;
    row: Record<string, unknown> | null;
  }>({ row: null });
  const lastVersionOf = useRef<SlokamAnalysisDoc | null>(null);

  const queue = useRef<Promise<void>>(Promise.resolve());
  /** Runs `work` once every write before it has ended. */
  const inTurn = useCallback(<T,>(work: () => Promise<T>): Promise<T> => {
    const result = queue.current.then(work);
    queue.current = result.then(
      () => {},
      () => {},
    );
    return result;
  }, []);

  const goTo = useCallback(
    (branchId: string) =>
      router.replace(`/entities/${entityId}/analyze?branch=${branchId}`, {
        scroll: false,
      }),
    [entityId, router],
  );

  /* ---------- writing; only to be called in turn ---------- */

  const reportFailure = useCallback(
    (res: { error: string; code?: string }, what: string) => {
      if (res.code === "conflict") {
        store.getState().setSaveStatus(null, res.error);
      } else {
        toast.error(`${what}: ${res.error}`);
      }
    },
    [store],
  );

  /** The open branch. Main is created with the first change, not before. */
  const ensureBranch = useCallback(async (): Promise<BranchSummary | null> => {
    const state = store.getState();
    if (state.branch) return state.branch;
    if (!state.doc) return null;
    const res = await ensureMainBranchAction({ entityId, doc: state.doc });
    if (res.status === "error") {
      toast.error(res.error);
      return null;
    }
    loadedBranch.current = res.data.branch.id;
    if (!res.data.created) {
      state.setSaveStatus(
        null,
        "This verse already has a Main branch, made in another tab or on another device. Load it, or keep your work here as a branch of its own.",
      );
      return null;
    }
    state.setBranchMeta(res.data.branch);
    if (store.getState().doc === state.doc) dropLocalDraft(entityId);
    goTo(res.data.branch.id);
    return res.data.branch;
  }, [entityId, goTo, store]);

  const markSaved = useCallback(
    (saved: BranchSummary, savedDoc: SlokamAnalysisDoc) => {
      store.getState().markClean(saved, savedDoc);
      if (store.getState().doc !== savedDoc) return;
      dropLocalDraft(entityId, saved.id);
      dropLocalDraft(entityId);
    },
    [entityId, store],
  );

  const writeDraft = useCallback(async (): Promise<boolean> => {
    const state = store.getState();
    if (!state.doc || !state.dirty) return true;
    if (state.conflictMessage) return false;
    state.setSaving(true);
    try {
      const target = state.branch ?? (await ensureBranch());
      if (!target) return false;
      if (!state.branch) {
        // the new branch was created with this very doc
        markSaved(target, state.doc);
        return true;
      }
      const res = await saveDraftAction({
        branchId: target.id,
        expectedRevision: target.revision,
        doc: state.doc,
      });
      if (res.status === "error") {
        if (res.code === "conflict") state.setSaveStatus(null, res.error);
        else state.setSaveStatus(res.error);
        return false;
      }
      markSaved(res.data, state.doc);
      return true;
    } catch (err) {
      state.setSaveStatus(err instanceof Error ? err.message : "Autosave failed");
      return false;
    } finally {
      store.getState().setSaving(false);
    }
  }, [ensureBranch, markSaved, store]);

  const writeVersion = useCallback(
    async (
      label: string | undefined,
      reason: VersionReason,
    ): Promise<VersionSummary | null> => {
      const { doc: current, setSaving } = store.getState();
      if (!current) return null;
      setSaving(true);
      try {
        const target = await ensureBranch();
        if (!target) return null;
        const res = await saveCheckpointAction({
          branchId: target.id,
          expectedRevision: target.revision,
          doc: current,
          label,
          reason,
        });
        if (res.status === "error") {
          reportFailure(res, "The version could not be saved");
          return null;
        }
        lastVersionOf.current = current;
        markSaved(res.data.branch, current);
        store
          .getState()
          .setBranchMeta(res.data.branch, [
            res.data.version,
            ...store.getState().versions,
          ]);
        return res.data.version;
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "The version could not be saved");
        return null;
      } finally {
        store.getState().setSaving(false);
      }
    },
    [ensureBranch, markSaved, reportFailure, store],
  );

  const openBranch = useCallback(
    async (branchId: string): Promise<boolean> => {
      const state = store.getState();
      state.endSession();
      // in a conflict the open doc belongs to no branch: it is not saved
      if (state.dirty && state.branch && !state.conflictMessage) {
        if (!(await writeDraft())) return false;
      }
      const res = await loadBranchAction(branchId);
      if (res.status === "error") {
        toast.error(res.error);
        return false;
      }
      loadedBranch.current = res.data.branch.id;
      store.getState().hydrate({
        doc: res.data.doc,
        branch: res.data.branch,
        branches: store.getState().branches,
        versions: res.data.versions,
      });
      setLocalDraft(readLocalDraft(entityId, res.data.branch));
      goTo(branchId);
      return true;
    },
    [entityId, goTo, store, writeDraft],
  );

  /* ---------- loading ---------- */

  const seed = useCallback(
    (gate: Extract<SourceGate, { text: string }>, current?: SlokamAnalysisDoc | null) =>
      seedDocFromSahitya({
        rawText: gate.text,
        sourceLanguage: gate.sourceLanguage,
        displayScheme: current?.displayScheme ?? gate.displayScheme,
        meaningLanguage: current?.meaningLanguage ?? appMeaningLanguage.current,
        ...imported.current,
      }),
    [],
  );

  useEffect(() => {
    // the address follows the open branch; that is no reason to load again
    if (
      loadedEntity.current === entityId &&
      (!requestedBranch || requestedBranch === loadedBranch.current)
    ) {
      return;
    }

    let active = true;
    const load = async () => {
      setLoading(true);
      setLoadError(null);
      setLocalDraft(null);
      try {
        const res = await getAnalysisContextAction({
          entityId,
          preferredScheme: schemeForAppLanguage(appLanguage.current),
          meaningLanguage: appMeaningLanguage.current,
        });
        if (!active) return;
        if (res.status === "error") throw new Error(res.error);
        const ctx = res.data;
        const wanted =
          ctx.branches.find((b) => b.id === requestedBranch) ??
          ctx.branches.find((b) => b.status !== "archived") ??
          ctx.branches[0];
        const opened = wanted ? await loadBranchAction(wanted.id) : null;
        if (!active) return;
        if (opened?.status === "error") throw new Error(opened.error);

        imported.current = {
          work: ctx.sahityaWork ?? undefined,
          row: ctx.sahityaRow,
        };
        setEntityMeanings(ctx.entity.meaning);
        setSourceGate(ctx.sourceGate);
        setSourceText(
          ctx.sourceGate.status === "unsupported" ? "" : ctx.sourceGate.text,
        );
        loadedEntity.current = entityId;
        loadedBranch.current = opened?.data.branch.id ?? null;

        const startDoc = opened?.data.doc ?? ctx.seededDoc;
        if (!startDoc) return;
        store.getState().hydrate({
          doc: startDoc,
          branch: opened?.data.branch ?? null,
          branches: ctx.branches,
          versions: opened?.data.versions ?? [],
        });
        setLocalDraft(readLocalDraft(entityId, opened?.data.branch ?? null));
        if (!opened) setNeedsSplit(linesWithoutWords(startDoc));
      } catch (err) {
        if (active) {
          setLoadError(
            err instanceof Error ? err.message : "The verse could not be loaded",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [entityId, requestedBranch, store]);

  /** The reader confirmed that the Telugu text is Sanskrit. */
  const confirmSource = useCallback(() => {
    if (sourceGate?.status !== "confirm-telugu") return;
    const seeded = seed(sourceGate);
    setSourceGate({ ...sourceGate, status: "ready" });
    store.getState().hydrate({
      doc: seeded,
      branch: null,
      branches: store.getState().branches,
      versions: [],
    });
    setNeedsSplit(linesWithoutWords(seeded));
  }, [seed, sourceGate, store]);

  /* ---------- saving by itself ---------- */

  useEffect(() => {
    if (!doc || !dirty) return;
    const timer = setTimeout(() => {
      try {
        const draft: LocalDraft = {
          doc,
          baseRevision: branch?.revision ?? 0,
          savedAt: new Date().toISOString(),
        };
        localStorage.setItem(
          draftKey(entityId, branch?.id),
          JSON.stringify(draft),
        );
      } catch {
        // storage is full or blocked; the database copy still follows
      }
    }, LOCAL_DRAFT_MS);
    return () => clearTimeout(timer);
  }, [doc, dirty, entityId, branch?.id, branch?.revision]);

  useEffect(() => {
    if (!doc || !dirty || saving || conflictMessage) return;
    const timer = setTimeout(
      () => void inTurn(writeDraft),
      saveFailed ? RETRY_MS : AUTOSAVE_MS,
    );
    return () => clearTimeout(timer);
  }, [doc, dirty, saving, saveFailed, conflictMessage, inTurn, writeDraft]);

  /* ---------- what the page can ask for ---------- */

  const saveVersion = useCallback(
    () =>
      inTurn(async () => {
        const version = await writeVersion(undefined, "manual");
        if (version) toast.success(`Saved version ${version.versionNumber}`);
      }),
    [inTurn, writeVersion],
  );

  /** A version to return to, before something changes the whole verse. */
  const checkpoint = useCallback(
    (label: string) =>
      inTurn(async () => {
        const state = store.getState();
        const nothingToKeep =
          !state.branch ||
          !state.doc?.activeWordIds.length ||
          state.doc === lastVersionOf.current;
        return (
          nothingToKeep ||
          !!(await writeVersion(label, "auto-before-reanalyze"))
        );
      }),
    [inTurn, store, writeVersion],
  );

  const switchBranch = useCallback(
    (branchId: string) => inTurn(() => openBranch(branchId)),
    [inTurn, openBranch],
  );

  const fork = useCallback(
    (
      title: string,
      options: {
        versionId?: string;
        lineSplit?: { lineId: string; candidateId: string; tokens: string[] };
      } = {},
    ) =>
      inTurn(async () => {
        const state = store.getState();
        const source =
          state.branch?.id ?? loadedBranch.current ?? (await ensureBranch())?.id;
        if (!source) return;
        const res = await forkBranchAction({
          sourceBranchId: source,
          sourceVersionId: options.versionId,
          title,
          overrideDoc: options.versionId
            ? undefined
            : (store.getState().doc ?? undefined),
          applyLineSplit: options.lineSplit,
        });
        if (res.status === "error") {
          toast.error(res.error);
          return;
        }
        store
          .getState()
          .setBranches([res.data.branch, ...store.getState().branches]);
        if (await openBranch(res.data.branch.id)) {
          toast.success(`Now working in “${res.data.branch.title}”`);
        }
      }),
    [ensureBranch, inTurn, openBranch, store],
  );

  const restoreVersion = useCallback(
    (snapshot: SlokamAnalysisDoc, versionNumber: number) =>
      inTurn(async () => {
        store.getState().endSession();
        if (!store.getState().branch) return;
        const kept = await writeVersion(
          `Before restoring v${versionNumber}`,
          "auto-before-reanalyze",
        );
        const current = store.getState().branch;
        if (!kept || !current) return;
        const res = await saveCheckpointAction({
          branchId: current.id,
          expectedRevision: current.revision,
          doc: snapshot,
          label: `Restored v${versionNumber}`,
          reason: "manual",
        });
        if (res.status === "error") {
          reportFailure(res, "The version could not be restored");
          return;
        }
        const state = store.getState();
        state.hydrate({
          doc: snapshot,
          branch: res.data.branch,
          branches: [
            res.data.branch,
            ...state.branches.filter((b) => b.id !== res.data.branch.id),
          ],
          versions: [res.data.version, ...state.versions],
        });
        toast.success(`Version ${versionNumber} is open again`);
      }),
    [inTurn, reportFailure, store, writeVersion],
  );

  /** Starts over from the verse as it reads now; the old work stays a version. */
  const rebuild = useCallback(
    () =>
      inTurn(async () => {
        if (!sourceGate || sourceGate.status === "unsupported") return;
        store.getState().endSession();
        if (
          store.getState().branch &&
          !(await writeVersion("Before source rebuild", "auto-before-reanalyze"))
        ) {
          return;
        }
        const state = store.getState();
        const rebuilt = seed(sourceGate, state.doc);
        state.hydrate({
          doc: rebuilt,
          branch: state.branch,
          branches: state.branches,
          versions: state.versions,
          dirty: true,
        });
        setNeedsSplit(linesWithoutWords(rebuilt));
        toast.success("The analysis starts again from the new verse text");
      }),
    [inTurn, seed, sourceGate, store, writeVersion],
  );

  /** Lets a write of its own (Apply to verse) take its turn. */
  const withBranch = useCallback(
    <T,>(work: (branch: BranchSummary) => Promise<T>): Promise<T | null> =>
      inTurn(async () => {
        const target = await ensureBranch();
        return target ? work(target) : null;
      }),
    [ensureBranch, inTurn],
  );

  const applied = useCallback(
    (
      result: {
        branch: BranchSummary;
        version: VersionSummary;
        updatedMeanings: Array<{ language: string; value: string }>;
      },
      appliedDoc: SlokamAnalysisDoc,
    ) => {
      setEntityMeanings(result.updatedMeanings);
      lastVersionOf.current = appliedDoc;
      markSaved(result.branch, appliedDoc);
      store
        .getState()
        .setBranchMeta(result.branch, [
          result.version,
          ...store.getState().versions,
        ]);
    },
    [markSaved, store],
  );

  const restoreLocalDraft = useCallback(() => {
    if (!localDraft) return;
    const { branch: open, branches, versions, hydrate } = store.getState();
    hydrate({ doc: localDraft.doc, branch: open, branches, versions, dirty: true });
    setLocalDraft(null);
  }, [localDraft, store]);

  const discardLocalDraft = useCallback(() => {
    dropLocalDraft(entityId, store.getState().branch?.id);
    setLocalDraft(null);
  }, [entityId, store]);

  const splitStarted = useCallback(() => setNeedsSplit([]), []);

  /** Leaves the conflict by opening what the other tab or device saved. */
  const loadLatest = useCallback(() => {
    const target = store.getState().branch?.id ?? loadedBranch.current;
    if (target) void switchBranch(target);
  }, [store, switchBranch]);

  return useMemo(
    () => ({
      loading,
      loadError,
      sourceGate,
      sourceText,
      entityMeanings,
      localDraft,
      needsSplit,
      splitStarted,
      confirmSource,
      saveVersion,
      checkpoint,
      switchBranch,
      fork,
      restoreVersion,
      rebuild,
      withBranch,
      applied,
      restoreLocalDraft,
      discardLocalDraft,
      loadLatest,
    }),
    [
      loading,
      loadError,
      sourceGate,
      sourceText,
      entityMeanings,
      localDraft,
      needsSplit,
      splitStarted,
      confirmSource,
      saveVersion,
      checkpoint,
      switchBranch,
      fork,
      restoreVersion,
      rebuild,
      withBranch,
      applied,
      restoreLocalDraft,
      discardLocalDraft,
      loadLatest,
    ],
  );
}

export type StudioSession = ReturnType<typeof useStudioSession>;
