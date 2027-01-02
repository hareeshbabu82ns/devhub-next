import { randomBytes } from "node:crypto";
import type { Prisma } from "@/app/generated/prisma";

const shortId = (len = 8) => randomBytes(Math.ceil(len / 2)).toString("hex").slice(0, len);
import { db } from "@/lib/db";
import {
  anvayaText,
  wordAnalysisMarkdown,
  wordMeaningMarkdown,
} from "./compose";
import { diffAnalysisDocs, summarizeDiff } from "./diff";
import { applyLineSplitChange } from "./remap";
import { seedDocFromSahitya } from "./seed-from-sahitya";
import { selectCanonicalSource, type SourceGate } from "./source";
import {
  activeSplitPreview,
  activeWords,
  countUnresolved,
  slokamAnalysisDocSchema,
  type BranchStatus,
  type BranchSummary,
  type SlokamAnalysisDoc,
  type VersionReason,
  type VersionSummary,
} from "./types";
import type { TransliterationScheme } from "@/types/sanscript";

export class ConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConflictError";
  }
}

export class NotFoundError extends Error {
  constructor(message = "Not found") {
    super(message);
    this.name = "NotFoundError";
  }
}

const toJson = (value: unknown): Prisma.InputJsonValue =>
  JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;

const isDuplicateKeyError = (error: unknown): boolean => {
  if (!error || typeof error !== "object") return false;
  const code = (error as { code?: unknown }).code;
  return code === "P2002" || String((error as { message?: unknown }).message ?? "").includes("E11000");
};

const denormalize = (doc: SlokamAnalysisDoc) => ({
  activeSplitPreview: activeSplitPreview(doc),
  meaningPreview: (doc.meaning.polishedText || doc.meaning.literalDraft).slice(0, 240),
  wordCount: activeWords(doc).length,
  unresolvedCount: countUnresolved(doc),
});

function toBranchSummary(row: {
  id: string;
  entityId: string;
  slug: string;
  title: string;
  description: string | null;
  status: string;
  parentBranchId: string | null;
  parentBranchTitle: string | null;
  forkedFromVersionId: string | null;
  forkedFromVersionNo: number | null;
  revision: number;
  headVersionNumber: number;
  activeSplitPreview: string | null;
  meaningPreview: string | null;
  wordCount: number;
  unresolvedCount: number;
  createdAt: Date;
  updatedAt: Date;
}): BranchSummary {
  return {
    id: row.id,
    entityId: row.entityId,
    slug: row.slug,
    title: row.title,
    description: row.description ?? "",
    status: (row.status as BranchStatus) || "exploring",
    parentBranchId: row.parentBranchId,
    parentBranchTitle: row.parentBranchTitle,
    forkedFromVersionId: row.forkedFromVersionId,
    forkedFromVersionNo: row.forkedFromVersionNo,
    revision: row.revision,
    headVersionNumber: row.headVersionNumber,
    activeSplitPreview: row.activeSplitPreview ?? "",
    meaningPreview: row.meaningPreview ?? "",
    wordCount: row.wordCount,
    unresolvedCount: row.unresolvedCount,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function toVersionSummary(row: {
  id: string;
  branchId: string;
  versionNumber: number;
  label: string | null;
  summary: string;
  reason: string;
  createdAt: Date;
}): VersionSummary {
  return {
    id: row.id,
    branchId: row.branchId,
    versionNumber: row.versionNumber,
    label: row.label ?? "",
    summary: row.summary,
    reason: (row.reason as VersionReason) || "manual",
    createdAt: row.createdAt.toISOString(),
  };
}

export function validateDoc(raw: unknown): SlokamAnalysisDoc {
  return slokamAnalysisDocSchema.parse(raw);
}

/** Loads the verse entity, its SahityaRawRecord (if any), and the user's branches. */
export async function loadAnalysisContext(params: {
  entityId: string;
  userId: string;
  preferredScheme?: TransliterationScheme;
  meaningLanguage?: string;
}): Promise<{
  entity: {
    id: string;
    type: string;
    text: Array<{ language: string; value: string }>;
    meaning: Array<{ language: string; value: string }>;
  };
  sourceGate: SourceGate;
  seededDoc: SlokamAnalysisDoc | null;
  branches: BranchSummary[];
  sahityaWork: string | null;
  sahityaRow: Record<string, unknown> | null;
}> {
  const { entityId, userId, preferredScheme, meaningLanguage } = params;
  const entity = await db.entity.findUnique({
    where: { id: entityId },
    select: { id: true, type: true, text: true, meaning: true },
  });
  if (!entity) throw new NotFoundError("Verse not found");

  const [branches, sahitya] = await Promise.all([
    db.slokamAnalysisBranch.findMany({
      where: { entityId, userId },
      orderBy: { updatedAt: "desc" },
    }),
    db.sahityaRawRecord.findFirst({
      where: { entityId },
      select: { work: true, row: true },
    }),
  ]);

  const sourceGate = selectCanonicalSource(entity.text, preferredScheme);
  const rawRow =
    sahitya?.row && typeof sahitya.row === "object"
      ? (sahitya.row as Record<string, unknown>)
      : null;
  let seededDoc: SlokamAnalysisDoc | null = null;
  if (sourceGate.status === "ready") {
    seededDoc = seedDocFromSahitya({
      rawText: sourceGate.text,
      sourceLanguage: sourceGate.sourceLanguage,
      displayScheme: sourceGate.displayScheme,
      meaningLanguage: meaningLanguage ?? "ENG",
      work: sahitya?.work,
      row: rawRow,
    });
  }

  return {
    entity,
    sourceGate,
    seededDoc,
    branches: branches.map(toBranchSummary),
    sahityaWork: sahitya?.work ?? null,
    sahityaRow: rawRow,
  };
}

/**
 * Creates the initial `"main"` branch for `(entityId, userId)` lazily on the
 * first edit/save/analyze. Uses the non-null unique `(entityId, userId, slug)`
 * constraint so two tabs racing never create duplicate Main branches.
 */
export async function ensureMainBranch(params: {
  entityId: string;
  userId: string;
  doc: SlokamAnalysisDoc;
}): Promise<{ branch: BranchSummary; doc: SlokamAnalysisDoc; created: boolean }> {
  const { entityId, userId } = params;
  const valid = validateDoc(params.doc);

  const existing = await db.slokamAnalysisBranch.findFirst({
    where: { entityId, userId, slug: "main" },
  });
  if (existing) {
    return {
      branch: toBranchSummary(existing),
      doc: existing.draftDoc as SlokamAnalysisDoc,
      created: false,
    };
  }

  try {
    const created = await db.slokamAnalysisBranch.create({
      data: {
        entityId,
        userId,
        slug: "main",
        title: "Main",
        status: "exploring",
        draftDoc: toJson(valid),
        revision: 1,
        headVersionNumber: 0,
        ...denormalize(valid),
      },
    });
    return {
      branch: toBranchSummary(created),
      doc: valid,
      created: true,
    };
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      const winner = await db.slokamAnalysisBranch.findFirst({
        where: { entityId, userId, slug: "main" },
      });
      if (winner) {
        return {
          branch: toBranchSummary(winner),
          doc: winner.draftDoc as SlokamAnalysisDoc,
          created: false,
        };
      }
    }
    throw err;
  }
}

export async function loadBranch(branchId: string, userId: string): Promise<{
  branch: BranchSummary;
  doc: SlokamAnalysisDoc;
  versions: VersionSummary[];
}> {
  const row = await db.slokamAnalysisBranch.findUnique({
    where: { id: branchId },
  });
  if (!row || row.userId !== userId) throw new NotFoundError("Branch not found");
  const versions = await db.slokamAnalysisVersion.findMany({
    where: { branchId, userId },
    orderBy: { versionNumber: "desc" },
    select: {
      id: true,
      branchId: true,
      versionNumber: true,
      label: true,
      summary: true,
      reason: true,
      createdAt: true,
    },
  });
  return {
    branch: toBranchSummary(row),
    doc: row.draftDoc as SlokamAnalysisDoc,
    versions: versions.map(toVersionSummary),
  };
}

/**
 * Atomic optimistic-concurrency draft autosave: one conditional `updateMany`
 * filtered by `(id, userId, revision)`. Prevents two tabs from silently
 * overwriting each other without a read-modify-write race.
 */
export async function saveBranchDraft(params: {
  branchId: string;
  userId: string;
  expectedRevision: number;
  doc: SlokamAnalysisDoc;
  title?: string;
}): Promise<BranchSummary> {
  const valid = validateDoc(params.doc);
  const res = await db.slokamAnalysisBranch.updateMany({
    where: {
      id: params.branchId,
      userId: params.userId,
      revision: params.expectedRevision,
    },
    data: {
      draftDoc: toJson(valid),
      revision: { increment: 1 },
      ...(params.title?.trim() ? { title: params.title.trim().slice(0, 120) } : {}),
      ...denormalize(valid),
    },
  });
  if (res.count === 0) {
    const exists = await db.slokamAnalysisBranch.findUnique({
      where: { id: params.branchId },
      select: { userId: true, revision: true },
    });
    if (!exists || exists.userId !== params.userId) {
      throw new NotFoundError("Branch not found");
    }
    throw new ConflictError(
      `This branch was updated in another tab (revision ${exists.revision}). Reload the latest draft or fork your changes.`,
    );
  }
  const updated = await db.slokamAnalysisBranch.findUniqueOrThrow({
    where: { id: params.branchId },
  });
  return toBranchSummary(updated);
}

/**
 * Creates an immutable checkpoint version AND updates the branch's head draft
 * inside a single MongoDB transaction.
 */
export async function saveCheckpoint(params: {
  branchId: string;
  userId: string;
  expectedRevision?: number;
  doc: SlokamAnalysisDoc;
  label?: string;
  reason?: VersionReason;
}): Promise<{ branch: BranchSummary; version: VersionSummary }> {
  const valid = validateDoc(params.doc);

  return db.$transaction(async (tx) => {
    const branch = await tx.slokamAnalysisBranch.findUnique({
      where: { id: params.branchId },
    });
    if (!branch || branch.userId !== params.userId) {
      throw new NotFoundError("Branch not found");
    }
    if (
      params.expectedRevision !== undefined &&
      branch.revision !== params.expectedRevision
    ) {
      throw new ConflictError(
        `This branch was updated in another tab (revision ${branch.revision}). Reload or fork your changes before saving a version.`,
      );
    }

    const lastVersion = await tx.slokamAnalysisVersion.findFirst({
      where: { branchId: branch.id, userId: params.userId },
      orderBy: { versionNumber: "desc" },
      select: { snapshot: true, versionNumber: true },
    });

    const nextVersionNo = (lastVersion?.versionNumber ?? branch.headVersionNumber) + 1;
    const summary = lastVersion?.snapshot
      ? summarizeDiff(diffAnalysisDocs(lastVersion.snapshot as SlokamAnalysisDoc, valid))
      : "Initial snapshot";

    const version = await tx.slokamAnalysisVersion.create({
      data: {
        branchId: branch.id,
        entityId: branch.entityId,
        userId: params.userId,
        versionNumber: nextVersionNo,
        label: params.label?.trim().slice(0, 120) ?? "",
        summary,
        reason: params.reason ?? "manual",
        snapshot: toJson(valid),
      },
    });

    const updated = await tx.slokamAnalysisBranch.update({
      where: { id: branch.id },
      data: {
        draftDoc: toJson(valid),
        revision: { increment: 1 },
        headVersionNumber: nextVersionNo,
        ...denormalize(valid),
      },
    });

    return {
      branch: toBranchSummary(updated),
      version: toVersionSummary(version),
    };
  });
}

export async function loadVersionSnapshot(
  versionId: string,
  userId: string,
): Promise<{ version: VersionSummary; doc: SlokamAnalysisDoc }> {
  const row = await db.slokamAnalysisVersion.findUnique({
    where: { id: versionId },
  });
  if (!row || row.userId !== userId) throw new NotFoundError("Version not found");
  return {
    version: toVersionSummary(row),
    doc: row.snapshot as SlokamAnalysisDoc,
  };
}

/**
 * Forks a new independent branch from either:
 *   - a specific immutable version (`sourceVersionId`), OR
 *   - the source branch's current draft (optionally applying a line split override
 *     for "Fork with Split 2"!)
 */
export async function forkBranch(params: {
  sourceBranchId: string;
  sourceVersionId?: string;
  userId: string;
  title: string;
  overrideDoc?: SlokamAnalysisDoc;
  applyLineSplit?: { lineId: string; candidateId: string; tokens: string[] };
}): Promise<{ branch: BranchSummary; doc: SlokamAnalysisDoc }> {
  const source = await db.slokamAnalysisBranch.findUnique({
    where: { id: params.sourceBranchId },
  });
  if (!source || source.userId !== params.userId) {
    throw new NotFoundError("Source branch not found");
  }

  let baseDoc: SlokamAnalysisDoc;
  let forkedFromVersionId: string | null = null;
  let forkedFromVersionNo: number | null = null;

  if (params.sourceVersionId) {
    const ver = await db.slokamAnalysisVersion.findUnique({
      where: { id: params.sourceVersionId },
    });
    if (!ver || ver.userId !== params.userId || ver.branchId !== source.id) {
      throw new NotFoundError("Source version not found");
    }
    baseDoc = ver.snapshot as SlokamAnalysisDoc;
    forkedFromVersionId = ver.id;
    forkedFromVersionNo = ver.versionNumber;
  } else {
    baseDoc = params.overrideDoc
      ? validateDoc(params.overrideDoc)
      : (source.draftDoc as SlokamAnalysisDoc);
    forkedFromVersionNo = source.headVersionNumber || null;
  }

  if (params.applyLineSplit) {
    baseDoc = applyLineSplitChange(
      baseDoc,
      params.applyLineSplit.lineId,
      params.applyLineSplit.candidateId,
      params.applyLineSplit.tokens,
      () => `w-${shortId(8)}`,
    );
  }
  const valid = validateDoc(baseDoc);
  const title = params.title.trim().slice(0, 120) || `Fork of ${source.title}`;

  const created = await db.$transaction(async (tx) => {
    const branch = await tx.slokamAnalysisBranch.create({
      data: {
        entityId: source.entityId,
        userId: params.userId,
        slug: `fork-${shortId(10)}`,
        title,
        status: "exploring",
        parentBranchId: source.id,
        parentBranchTitle: source.title,
        forkedFromVersionId,
        forkedFromVersionNo,
        draftDoc: toJson(valid),
        revision: 1,
        headVersionNumber: 1,
        ...denormalize(valid),
      },
    });
    await tx.slokamAnalysisVersion.create({
      data: {
        branchId: branch.id,
        entityId: source.entityId,
        userId: params.userId,
        versionNumber: 1,
        label: forkedFromVersionNo
          ? `Forked from ${source.title} v${forkedFromVersionNo}`
          : `Forked from ${source.title}`,
        summary: params.applyLineSplit
          ? `Forked with alternate split on line ${params.applyLineSplit.lineId.replace(/^l/, "")}`
          : "Fork base snapshot",
        reason: "fork-base",
        snapshot: toJson(valid),
      },
    });
    return branch;
  });

  return { branch: toBranchSummary(created), doc: valid };
}

/**
 * Archives a branch by default (preserves lineage for child forks).
 * Hard deletion is allowed only when no child forks exist.
 */
export async function archiveBranch(
  branchId: string,
  userId: string,
  status: BranchStatus = "archived",
): Promise<BranchSummary> {
  const row = await db.slokamAnalysisBranch.findUnique({
    where: { id: branchId },
  });
  if (!row || row.userId !== userId) throw new NotFoundError("Branch not found");
  const updated = await db.slokamAnalysisBranch.update({
    where: { id: branchId },
    data: { status },
  });
  return toBranchSummary(updated);
}

/**
 * Applies selected analysis outputs back to the verse in ONE atomic transaction:
 *   - Checks `expectedRevision` and `expectedMeaning` FIRST (before creating any
 *     version snapshot), so a conflict never creates a phantom checkpoint or
 *     desyncs autosave revision.
 *   - Idempotently replaces only rows matching `{ entityId, userId, kind, source: "analysis:<branchId>" }`.
 */
export async function applyAnalysisToVerse(params: {
  branchId: string;
  userId: string;
  expectedRevision: number;
  doc: SlokamAnalysisDoc;
  applyMeaning: boolean;
  expectedMeaning?: string;
  meaningLanguage: string;
  applyWordMeaning: boolean;
  applyAnvaya: boolean;
  applyWordAnalysis: boolean;
}): Promise<{
  branch: BranchSummary;
  version: VersionSummary;
  applied: string[];
  updatedMeanings: Array<{ language: string; value: string }>;
}> {
  const valid = validateDoc(params.doc);

  return db.$transaction(async (tx) => {
    const existingBranch = await tx.slokamAnalysisBranch.findUnique({
      where: { id: params.branchId },
    });
    if (!existingBranch || existingBranch.userId !== params.userId) {
      throw new NotFoundError("Branch not found");
    }
    if (existingBranch.revision !== params.expectedRevision) {
      throw new ConflictError(
        `This branch was updated in another tab (revision ${existingBranch.revision}). Reload or fork your changes before applying.`,
      );
    }

    const entity = await tx.entity.findUnique({
      where: { id: existingBranch.entityId },
      select: { id: true, meaning: true },
    });
    if (!entity) throw new NotFoundError("Verse not found");

    const newMeaningText = params.applyMeaning
      ? (valid.meaning.polishedText || valid.meaning.literalDraft).trim()
      : "";
    if (params.applyMeaning && newMeaningText) {
      const currentVal =
        entity.meaning.find((m) => m.language === params.meaningLanguage)?.value ?? "";
      if (
        params.expectedMeaning !== undefined &&
        currentVal !== params.expectedMeaning
      ) {
        throw new ConflictError(
          "The verse meaning was changed elsewhere since you opened the Studio. Refresh and compare before applying.",
        );
      }
    }

    // Create the immutable auto-before-apply checkpoint
    const lastVersion = await tx.slokamAnalysisVersion.findFirst({
      where: { branchId: existingBranch.id, userId: params.userId },
      orderBy: { versionNumber: "desc" },
      select: { snapshot: true, versionNumber: true },
    });
    const nextVersionNo =
      (lastVersion?.versionNumber ?? existingBranch.headVersionNumber) + 1;
    const summary = lastVersion?.snapshot
      ? summarizeDiff(diffAnalysisDocs(lastVersion.snapshot as SlokamAnalysisDoc, valid))
      : "Initial snapshot";

    const version = await tx.slokamAnalysisVersion.create({
      data: {
        branchId: existingBranch.id,
        entityId: existingBranch.entityId,
        userId: params.userId,
        versionNumber: nextVersionNo,
        label: "Applied to verse",
        summary,
        reason: "auto-before-apply",
        snapshot: toJson(valid),
      },
    });

    const applied: string[] = [];
    let updatedMeanings = entity.meaning;
    if (params.applyMeaning && newMeaningText) {
      updatedMeanings = [
        ...entity.meaning.filter((m) => m.language !== params.meaningLanguage),
        { language: params.meaningLanguage, value: newMeaningText },
      ].filter((m) => m.value.trim());
      await tx.entity.update({
        where: { id: entity.id },
        data: { meaning: updatedMeanings },
      });
      applied.push("meaning");
    }

    const sourceTag = `analysis:${existingBranch.id}`;
    const replaceAnnotation = async (
      kind: string,
      language: string,
      title: string,
      text: string,
    ) => {
      await tx.entityAnnotation.deleteMany({
        where: {
          entityId: entity.id,
          userId: params.userId,
          kind,
          source: sourceTag,
        },
      });
      const trimmed = text.trim();
      if (!trimmed) return;
      const last = await tx.entityAnnotation.findFirst({
        where: { entityId: entity.id, kind },
        orderBy: { order: "desc" },
        select: { order: true },
      });
      await tx.entityAnnotation.create({
        data: {
          entityId: entity.id,
          userId: params.userId,
          kind,
          language,
          title,
          text: trimmed,
          order: (last?.order ?? -1) + 1,
          source: sourceTag,
        },
      });
      applied.push(kind);
    };

    if (params.applyWordMeaning) {
      await replaceAnnotation(
        "WORD_MEANING",
        params.meaningLanguage,
        `Analysis · ${existingBranch.title} (v${version.versionNumber})`,
        wordMeaningMarkdown(valid),
      );
    }
    if (params.applyAnvaya) {
      await replaceAnnotation(
        "ANVAYA",
        valid.sourceLanguage,
        `Analysis · ${existingBranch.title} (v${version.versionNumber})`,
        anvayaText(valid),
      );
    }
    if (params.applyWordAnalysis) {
      await replaceAnnotation(
        "WORD_ANALYSIS",
        params.meaningLanguage,
        `Analysis · ${existingBranch.title} (v${version.versionNumber})`,
        wordAnalysisMarkdown(valid),
      );
    }

    const finalized = await tx.slokamAnalysisBranch.update({
      where: { id: existingBranch.id },
      data: {
        draftDoc: toJson(valid),
        revision: { increment: 1 },
        headVersionNumber: nextVersionNo,
        status: "finalized",
        ...denormalize(valid),
      },
    });

    return {
      branch: toBranchSummary(finalized),
      version: toVersionSummary(version),
      applied,
      updatedMeanings,
    };
  });
}
