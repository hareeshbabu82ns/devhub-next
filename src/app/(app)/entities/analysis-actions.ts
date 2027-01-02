"use server";

import { auth } from "@/lib/auth";
import { quickLookupWords } from "@/lib/dictionary/lookup-service";
import { dictionarySpelling } from "@/lib/sanscript/search-terms";
import { extractGlossChips } from "@/lib/slokam-analysis/gloss-extract";
import {
  findVersesWith,
  findWordUses,
  type VerseWithWord,
  type WordUse,
} from "@/lib/slokam-analysis/library";
import { queryServiceDictionary } from "@/lib/slokam-analysis/sanskrit-client";
import { toDevanagariQuery } from "@/lib/slokam-analysis/source";
import {
  applyAnalysisToVerse,
  archiveBranch,
  ConflictError,
  ensureMainBranch,
  forkBranch,
  loadAnalysisContext,
  loadBranch,
  loadVersionSnapshot,
  NotFoundError,
  saveBranchDraft,
  saveCheckpoint,
} from "@/lib/slokam-analysis/storage";
import type {
  BranchStatus,
  BranchSummary,
  SlokamAnalysisDoc,
  VersionReason,
  VersionSummary,
  WordGloss,
} from "@/lib/slokam-analysis/types";
import {
  TransliterationScheme,
  type SanscriptDictionary,
} from "@/types/sanscript";

export type ActionResult<T> =
  | { status: "success"; data: T }
  | { status: "error"; error: string; code?: "conflict" | "not_found" | "auth" };

function fail(err: unknown): ActionResult<never> {
  if (err instanceof ConflictError) {
    return { status: "error", error: err.message, code: "conflict" };
  }
  if (err instanceof NotFoundError) {
    return { status: "error", error: err.message, code: "not_found" };
  }
  console.error("analysis action failed:", err);
  return {
    status: "error",
    error: err instanceof Error ? err.message : "Unexpected error",
  };
}

async function requireUser(): Promise<string | null> {
  const session = await auth();
  return session?.user?.id ?? null;
}

export async function getAnalysisContextAction(input: {
  entityId: string;
  preferredScheme?: TransliterationScheme;
  meaningLanguage?: string;
}) {
  const userId = await requireUser();
  if (!userId) return { status: "error" as const, error: "Unauthorized", code: "auth" as const };
  try {
    return {
      status: "success" as const,
      data: await loadAnalysisContext({ ...input, userId }),
    };
  } catch (err) {
    return fail(err);
  }
}

export async function ensureMainBranchAction(input: {
  entityId: string;
  doc: SlokamAnalysisDoc;
}): Promise<ActionResult<{ branch: BranchSummary; doc: SlokamAnalysisDoc; created: boolean }>> {
  const userId = await requireUser();
  if (!userId) return { status: "error", error: "Unauthorized", code: "auth" };
  try {
    return {
      status: "success",
      data: await ensureMainBranch({ ...input, userId }),
    };
  } catch (err) {
    return fail(err);
  }
}

export async function loadBranchAction(
  branchId: string,
): Promise<ActionResult<{ branch: BranchSummary; doc: SlokamAnalysisDoc; versions: VersionSummary[] }>> {
  const userId = await requireUser();
  if (!userId) return { status: "error", error: "Unauthorized", code: "auth" };
  try {
    return { status: "success", data: await loadBranch(branchId, userId) };
  } catch (err) {
    return fail(err);
  }
}

export async function saveDraftAction(input: {
  branchId: string;
  expectedRevision: number;
  doc: SlokamAnalysisDoc;
  title?: string;
}): Promise<ActionResult<BranchSummary>> {
  const userId = await requireUser();
  if (!userId) return { status: "error", error: "Unauthorized", code: "auth" };
  try {
    return {
      status: "success",
      data: await saveBranchDraft({ ...input, userId }),
    };
  } catch (err) {
    return fail(err);
  }
}

export async function saveCheckpointAction(input: {
  branchId: string;
  expectedRevision?: number;
  doc: SlokamAnalysisDoc;
  label?: string;
  reason?: VersionReason;
}): Promise<ActionResult<{ branch: BranchSummary; version: VersionSummary }>> {
  const userId = await requireUser();
  if (!userId) return { status: "error", error: "Unauthorized", code: "auth" };
  try {
    return {
      status: "success",
      data: await saveCheckpoint({ ...input, userId }),
    };
  } catch (err) {
    return fail(err);
  }
}

export async function loadVersionAction(
  versionId: string,
): Promise<ActionResult<{ version: VersionSummary; doc: SlokamAnalysisDoc }>> {
  const userId = await requireUser();
  if (!userId) return { status: "error", error: "Unauthorized", code: "auth" };
  try {
    return {
      status: "success",
      data: await loadVersionSnapshot(versionId, userId),
    };
  } catch (err) {
    return fail(err);
  }
}

export async function forkBranchAction(input: {
  sourceBranchId: string;
  sourceVersionId?: string;
  title: string;
  overrideDoc?: SlokamAnalysisDoc;
  applyLineSplit?: { lineId: string; candidateId: string; tokens: string[] };
}): Promise<ActionResult<{ branch: BranchSummary; doc: SlokamAnalysisDoc }>> {
  const userId = await requireUser();
  if (!userId) return { status: "error", error: "Unauthorized", code: "auth" };
  try {
    return {
      status: "success",
      data: await forkBranch({ ...input, userId }),
    };
  } catch (err) {
    return fail(err);
  }
}

export async function archiveBranchAction(
  branchId: string,
  status: BranchStatus = "archived",
): Promise<ActionResult<BranchSummary>> {
  const userId = await requireUser();
  if (!userId) return { status: "error", error: "Unauthorized", code: "auth" };
  try {
    return {
      status: "success",
      data: await archiveBranch(branchId, userId, status),
    };
  } catch (err) {
    return fail(err);
  }
}

export async function applyToVerseAction(input: {
  branchId: string;
  expectedRevision: number;
  doc: SlokamAnalysisDoc;
  applyMeaning: boolean;
  expectedMeaning?: string;
  meaningLanguage: string;
  applyWordMeaning: boolean;
  applyAnvaya: boolean;
  applyWordAnalysis: boolean;
}): Promise<
  ActionResult<{
    branch: BranchSummary;
    version: VersionSummary;
    applied: string[];
    updatedMeanings: Array<{ language: string; value: string }>;
  }>
> {
  const userId = await requireUser();
  if (!userId) return { status: "error", error: "Unauthorized", code: "auth" };
  try {
    return {
      status: "success",
      data: await applyAnalysisToVerse({ ...input, userId }),
    };
  } catch (err) {
    return fail(err);
  }
}

/** On-demand Service Dictionary search (`MW`, `AP90`, `AP`) for Word Inspector. */
export async function searchServiceDictionaryAction(input: {
  query: string;
  sourceLanguage?: string;
  origins?: SanscriptDictionary[];
  limit?: number;
}): Promise<
  ActionResult<
    Array<{
      id: string;
      origin: string;
      word: string;
      description: string;
      glossChips: WordGloss[];
    }>
  >
> {
  const userId = await requireUser();
  if (!userId) return { status: "error", error: "Unauthorized", code: "auth" };
  try {
    const dev = toDevanagariQuery(input.query, input.sourceLanguage ?? "SAN");
    if (!dev) return { status: "success", data: [] };
    const res = await queryServiceDictionary({
      search: dev,
      searchScheme: TransliterationScheme.DEVANAGARI,
      outputScheme: TransliterationScheme.DEVANAGARI,
      origin: input.origins?.length ? input.origins : ["MW", "AP90", "AP"],
      limit: Math.min(Math.max(1, input.limit ?? 6), 15),
    });
    return {
      status: "success",
      data: res.results.map((item) => ({
        id: item.id,
        origin: item.origin,
        word: item.key,
        description: item.description ?? "",
        glossChips: extractGlossChips({
          description: item.description,
          dict: item.origin,
          origin: "service",
          entryId: item.id,
          max: 5,
        }),
      })),
    };
  } catch (err) {
    return fail(err);
  }
}

/**
 * Interactive Devanagari-normalised dictionary search for the Word Inspector.
 * Always queries DevHub `quickLookupWords(..., "all")` in Devanagari.
 */
export async function searchWordDictionaryAction(input: {
  query: string;
  sourceLanguage?: string;
  limit?: number;
}): Promise<
  ActionResult<
    Array<{
      id: string;
      origin: string;
      word: string;
      description: string;
      glossChips: WordGloss[];
    }>
  >
> {
  const userId = await requireUser();
  if (!userId) return { status: "error", error: "Unauthorized", code: "auth" };
  try {
    const dev = toDevanagariQuery(
      input.query,
      input.sourceLanguage ?? "SAN",
    );
    if (!dev) return { status: "success", data: [] };
    const hits = await quickLookupWords(
      dictionarySpelling(dev),
      Math.min(Math.max(1, input.limit ?? 8), 20),
      "all",
    );
    return {
      status: "success",
      data: hits.map((h) => {
        const word =
          h.word.find((w) => w.language === "SAN")?.value ??
          h.word[0]?.value ??
          "";
        const description =
          h.description.find((d) => d.language === "ENG")?.value ??
          h.description[0]?.value ??
          "";
        return {
          id: h.id,
          origin: h.origin,
          word,
          description,
          glossChips: extractGlossChips({
            description,
            dict: h.origin,
            origin: "devhub",
            entryId: h.id,
            max: 5,
          }),
        };
      }),
    };
  } catch (err) {
    return fail(err);
  }
}

/**
 * Where else the library has a word: verses it was explained in word by word,
 * and verses whose text contains it.
 */
export async function findWordInLibraryAction(input: {
  word: string;
  sourceLanguage: string;
  entityId: string;
}): Promise<ActionResult<{ uses: WordUse[]; verses: VerseWithWord[] }>> {
  const userId = await requireUser();
  if (!userId) return { status: "error", error: "Unauthorized", code: "auth" };
  try {
    const word = toDevanagariQuery(input.word, input.sourceLanguage).slice(0, 300);
    if (!word) return { status: "success", data: { uses: [], verses: [] } };
    const [uses, verses] = await Promise.allSettled([
      findWordUses([word], 6),
      findVersesWith([word], userId, input.entityId),
    ]);
    if (uses.status === "rejected" && verses.status === "rejected") {
      throw verses.reason;
    }
    return {
      status: "success",
      data: {
        uses: uses.status === "fulfilled" ? (uses.value.get(word) ?? []) : [],
        verses: verses.status === "fulfilled" ? verses.value : [],
      },
    };
  } catch (err) {
    return fail(err);
  }
}
