import { db } from "@/lib/db";
import { seedDocFromSahitya } from "../seed-from-sahitya";
import {
  applyAnalysisToVerse,
  ConflictError,
  ensureMainBranch,
  forkBranch,
  NotFoundError,
  saveBranchDraft,
  saveCheckpoint,
} from "../storage";

jest.mock("@/lib/db", () => {
  const mockDb: Record<string, unknown> = {
    slokamAnalysisBranch: {
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      findUniqueOrThrow: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
    },
    slokamAnalysisVersion: {
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
    },
    entity: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    entityAnnotation: {
      deleteMany: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
    },
    $transaction: jest.fn(),
  };
  mockDb.$transaction = jest.fn(async (fn: (tx: typeof mockDb) => unknown) => fn(mockDb));
  return { db: mockDb };
});

const mockedDb = db as unknown as Record<string, Record<string, jest.Mock>>;

const makeDoc = () =>
  seedDocFromSahitya({
    rawText: "धर्मक्षेत्रे कुरुक्षेत्रे समवेता युयुत्सवः ।",
    sourceLanguage: "SAN",
    meaningLanguage: "ENG",
    row: {
      pc: [
        { w: "धर्मक्षेत्रे", p: [{ l: "धर्मक्षेत्र", cn: "7.1" }], e: "on the holy field" },
      ],
    },
  });

const makeBranchRow = (overrides: Record<string, unknown> = {}) => ({
  id: "65f000000000000000000001",
  entityId: "65f000000000000000000010",
  userId: "user-1",
  slug: "main",
  title: "Main",
  description: "",
  status: "exploring",
  parentBranchId: null,
  parentBranchTitle: null,
  forkedFromVersionId: null,
  forkedFromVersionNo: null,
  draftDoc: makeDoc(),
  revision: 2,
  headVersionNumber: 1,
  activeSplitPreview: "धर्मक्षेत्रे",
  meaningPreview: "on the holy field",
  wordCount: 1,
  unresolvedCount: 0,
  createdAt: new Date("2027-01-01T00:00:00Z"),
  updatedAt: new Date("2027-01-01T00:00:00Z"),
  ...overrides,
});

describe("slokam analysis storage guards", () => {
  it("recovers cleanly from duplicate-key race when creating main branch", async () => {
    const doc = makeDoc();
    const winner = makeBranchRow();
    mockedDb.slokamAnalysisBranch.findFirst
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(winner);
    mockedDb.slokamAnalysisBranch.create.mockRejectedValueOnce({ code: "P2002" });

    const res = await ensureMainBranch({
      entityId: winner.entityId,
      userId: "user-1",
      doc,
    });
    expect(res.created).toBe(false);
    expect(res.branch.id).toBe(winner.id);
  });

  it("throws ConflictError when updateMany revision check returns 0", async () => {
    mockedDb.slokamAnalysisBranch.updateMany.mockResolvedValueOnce({ count: 0 });
    mockedDb.slokamAnalysisBranch.findUnique.mockResolvedValueOnce({
      userId: "user-1",
      revision: 4,
    });

    await expect(
      saveBranchDraft({
        branchId: "65f000000000000000000001",
        userId: "user-1",
        expectedRevision: 2,
        doc: makeDoc(),
      }),
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it("blocks another user from saving or forking a private branch", async () => {
    mockedDb.slokamAnalysisBranch.updateMany.mockResolvedValueOnce({ count: 0 });
    mockedDb.slokamAnalysisBranch.findUnique.mockResolvedValueOnce({
      userId: "owner",
      revision: 1,
    });
    await expect(
      saveBranchDraft({
        branchId: "65f000000000000000000001",
        userId: "intruder",
        expectedRevision: 1,
        doc: makeDoc(),
      }),
    ).rejects.toBeInstanceOf(NotFoundError);

    mockedDb.slokamAnalysisBranch.findUnique.mockResolvedValueOnce(makeBranchRow({ userId: "owner" }));
    await expect(
      forkBranch({
        sourceBranchId: "65f000000000000000000001",
        userId: "intruder",
        title: "Steal",
      }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it("creates immutable version and advances branch revision in one transaction", async () => {
    const row = makeBranchRow();
    mockedDb.slokamAnalysisBranch.findUnique.mockResolvedValueOnce(row);
    mockedDb.slokamAnalysisVersion.findFirst.mockResolvedValueOnce(null);
    mockedDb.slokamAnalysisVersion.create.mockResolvedValueOnce({
      id: "v2",
      branchId: row.id,
      versionNumber: 2,
      label: "First check",
      summary: "Initial snapshot",
      reason: "manual",
      createdAt: new Date("2027-01-01T00:00:00Z"),
    });
    mockedDb.slokamAnalysisBranch.update.mockResolvedValueOnce({
      ...row,
      revision: 3,
      headVersionNumber: 2,
    });

    const res = await saveCheckpoint({
      branchId: row.id,
      userId: "user-1",
      expectedRevision: 2,
      doc: makeDoc(),
      label: "First check",
    });
    expect(res.version.versionNumber).toBe(2);
    expect(res.branch.revision).toBe(3);
  });

  it("checks expectedRevision and expectedMeaning BEFORE creating a version, updates meaning cleanly on double apply, and clears empty annotations", async () => {
    const row = makeBranchRow();
    // Conflict on expectedMeaning MUST NOT create a version snapshot!
    mockedDb.slokamAnalysisBranch.findUnique.mockResolvedValueOnce(row);
    mockedDb.entity.findUnique.mockResolvedValueOnce({
      id: row.entityId,
      meaning: [{ language: "ENG", value: "edited elsewhere" }],
    });

    await expect(
      applyAnalysisToVerse({
        branchId: row.id,
        userId: "user-1",
        expectedRevision: row.revision,
        doc: makeDoc(),
        applyMeaning: true,
        expectedMeaning: "old value",
        meaningLanguage: "ENG",
        applyWordMeaning: false,
        applyAnvaya: false,
        applyWordAnalysis: false,
      }),
    ).rejects.toBeInstanceOf(ConflictError);
    expect(mockedDb.slokamAnalysisVersion.create).not.toHaveBeenCalled();

    // Conflict on expectedRevision MUST NOT create a version snapshot!
    mockedDb.slokamAnalysisBranch.findUnique.mockResolvedValueOnce(row);
    await expect(
      applyAnalysisToVerse({
        branchId: row.id,
        userId: "user-1",
        expectedRevision: 99,
        doc: makeDoc(),
        applyMeaning: false,
        meaningLanguage: "ENG",
        applyWordMeaning: true,
        applyAnvaya: false,
        applyWordAnalysis: false,
      }),
    ).rejects.toBeInstanceOf(ConflictError);
    expect(mockedDb.slokamAnalysisVersion.create).not.toHaveBeenCalled();

    // Atomic transaction apply returns updatedMeanings and replaces owned annotations idempotently
    mockedDb.slokamAnalysisBranch.findUnique.mockResolvedValueOnce(row);
    mockedDb.entity.findUnique.mockResolvedValueOnce({
      id: row.entityId,
      meaning: [{ language: "ENG", value: "old value" }],
    });
    mockedDb.slokamAnalysisVersion.findFirst.mockResolvedValueOnce(null);
    mockedDb.slokamAnalysisVersion.create.mockResolvedValueOnce({
      id: "v3",
      branchId: row.id,
      versionNumber: 3,
      label: "Applied to verse",
      summary: "Initial snapshot",
      reason: "auto-before-apply",
      createdAt: new Date(),
    });
    mockedDb.entity.update.mockResolvedValueOnce({});
    mockedDb.entityAnnotation.deleteMany.mockResolvedValueOnce({ count: 1 });
    mockedDb.entityAnnotation.findFirst.mockResolvedValueOnce({ order: 0 });
    mockedDb.entityAnnotation.create.mockResolvedValueOnce({ id: "a1" });
    mockedDb.slokamAnalysisBranch.update.mockResolvedValueOnce({
      ...row,
      revision: row.revision + 1,
      headVersionNumber: 3,
      status: "finalized",
    });

    const docWithMeaning = makeDoc();
    docWithMeaning.meaning.polishedText = "On the holy field";
    docWithMeaning.meaning.polishedOrigin = "manual";

    const res = await applyAnalysisToVerse({
      branchId: row.id,
      userId: "user-1",
      expectedRevision: row.revision,
      doc: docWithMeaning,
      applyMeaning: true,
      expectedMeaning: "old value",
      meaningLanguage: "ENG",
      applyWordMeaning: true,
      applyAnvaya: false,
      applyWordAnalysis: false,
    });
    expect(res.applied).toEqual(["meaning", "WORD_MEANING"]);
    expect(res.updatedMeanings).toEqual([
      { language: "ENG", value: "On the holy field" },
    ]);
    expect(mockedDb.entityAnnotation.deleteMany).toHaveBeenCalledWith({
      where: {
        entityId: row.entityId,
        userId: "user-1",
        kind: "WORD_MEANING",
        source: `analysis:${row.id}`,
      },
    });
  });
});
