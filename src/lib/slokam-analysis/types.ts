import { z } from "zod";
import { TransliterationScheme } from "@/types/sanscript";

export const ORIGINS = [
  "imported",
  "service",
  "devhub",
  "ai",
  "manual",
] as const;
export type Origin = (typeof ORIGINS)[number];

export type BranchStatus = "exploring" | "finalized" | "archived";
export type VersionReason =
  | "manual"
  | "auto-before-reanalyze"
  | "auto-before-apply"
  | "fork-base";

export type AnalysisLine = {
  id: string;
  /** Canonical line text as displayed (in sourceLanguage script) */
  text: string;
  /** Internal normalised SLP1 key — never sent to DevHub dictionary */
  slp1: string;
};

export type SplitCandidate = {
  id: string;
  origin: Origin;
  tokens: string[];
  /** False for an auto-loaded service split until the reader confirms it */
  confirmed?: boolean;
};

export type LineSplits = {
  lineId: string;
  activeCandidateId: string;
  candidates: SplitCandidate[];
};

export type CompoundMember = {
  stem: string;
  isRoot: boolean;
  tags: string[];
};

export type WordReading = {
  id: string;
  stem: string;
  isRoot: boolean;
  tags: string[];
  origin: Origin;
  /** Constituent parts when this reading describes a compound (non-rival!) */
  compoundParts?: CompoundMember[];
};

export type WordGloss = {
  id: string;
  text: string;
  /** Language of the gloss itself (e.g. "ENG", "SAN"), independent of meaningLanguage */
  language: string;
  origin: Origin;
  /** Reference to DictWords id or service dictionary id for lazy full-entry viewing */
  entryId?: string;
  /** Dictionary code such as "MW", "AP90", "DHATU_PATA" */
  dict?: string;
};

export type ChoiceSource = "auto" | "user";

export type WordAnalysis = {
  id: string;
  lineId: string;
  /** Surface word as written in the chosen split */
  surface: string;
  /** Normalised SLP1 key for matching across splits */
  slp1: string;
  /** 0-based position within its line (breaks ties for repeated words like ca/tat) */
  position: number;
  /** Set on parts created by splitting a compound word */
  parentId?: string;
  /** Ordered child wordIds when this word has been decomposed into parts */
  childIds?: string[];
  /** Ordered ids of the words this one was joined from */
  joinedFrom?: string[];
  readings: WordReading[];
  glosses: WordGloss[];
  chosen: {
    readingId?: string;
    glossIds: string[];
    customGloss?: string;
    /** Distinguishes program-picked guesses ("auto") from reader/imported choices ("user") */
    readingBy?: ChoiceSource;
    glossBy?: ChoiceSource;
  };
  locked: boolean;
  /** Non-destructive split hints from sandhiSplitPairs when word is unresolved */
  suggestedSplit?: [string, string][];
};

export type ParseRelation = {
  from: string;
  to: string;
  label: string;
  origin: Origin;
};

export type Parse = {
  /** Hash of active ordered word surfaces/ids across ALL lines when parsed */
  forHash: string;
  status: "OK" | "NO_PARSE" | "TIMEOUT";
  relations: ParseRelation[];
};

export type AnvayaItem =
  | { kind: "word"; wordId: string }
  | { kind: "connector"; id: string; text: string };

export type CanvasNote = {
  id: string;
  text: string;
  color: "amber" | "sky" | "emerald" | "rose";
  x: number;
  y: number;
};

export type SlokamAnalysisDoc = {
  schemaVersion: 1;
  /** Hash of canonical source text to detect later edits to the verse entity */
  sourceHash: string;
  /** Canonical source script chosen ("SAN", "TEL", "IAST", "SLP1", "ITRANS") */
  sourceLanguage: string;
  displayScheme: TransliterationScheme;
  meaningLanguage: string;
  /** Whether Sahitya imported data seeded this doc (and which fields) */
  importedFrom?: {
    work?: string;
    fields: Array<"pc" | "xx" | "anv">;
  };

  source: {
    rawText: string;
    lines: AnalysisLine[];
  };

  /** Split choices are kept per line to avoid N×M whole-verse combinations */
  lineSplits: LineSplits[];
  words: Record<string, WordAnalysis>;
  /** Active ordered wordIds across all lines (sub-words replace their parent) */
  activeWordIds: string[];

  /** Whole-verse parse run with preSegmented: true, tied to `forHash` */
  parse: Parse | null;

  anvaya: {
    items: AnvayaItem[];
    /** Original Sahitya `anv` text when present, for reference */
    referenceText?: string;
  };

  meaning: {
    literalDraft: string;
    polishedText: string;
    polishedOrigin: "none" | "ai" | "manual";
    polishedModel?: string;
    polishedForHash?: string;
    /** Snapshot of word signatures at last polished generation for stale summaries */
    polishedInputs?: Record<string, string>;
  };

  /** Pure layout metadata — ignored by semantic diff and input hashing */
  canvas: {
    positions: Record<string, { x: number; y: number }>;
    expandedWordIds: string[];
    showRelations: boolean;
    notes: CanvasNote[];
    labNodes: unknown[];
    labEdges: unknown[];
    viewport?: { x: number; y: number; zoom: number };
  };
};

export type WordStatus =
  | "locked"
  | "unknown"
  | "ambiguous"
  | "suggested"
  | "manual"
  | "resolved";

/**
 * Computed status for a word — never persisted in the document.
 * Requires a meaning before a word can be "resolved"; program-picked choices
 * show as "suggested" until confirmed by the reader.
 */
export function wordStatus(word: WordAnalysis): WordStatus {
  if (word.locked) return "locked";
  const hasCustom = Boolean(word.chosen.customGloss?.trim());
  if (word.readings.length === 0 && word.glosses.length === 0 && !hasCustom) {
    return "unknown";
  }
  if (hasCustom) return "manual";

  const chosenReading = word.chosen.readingId
    ? word.readings.find((r) => r.id === word.chosen.readingId)
    : undefined;
  const chosenGlosses = word.glosses.filter((g) =>
    word.chosen.glossIds.includes(g.id),
  );
  if (
    chosenReading?.origin === "manual" ||
    chosenGlosses.some((g) => g.origin === "manual")
  ) {
    return "manual";
  }

  const hasMeaning = chosenGlosses.length > 0;
  // Auto-picked choices stay "suggested" until confirmed by the reader
  if (word.chosen.glossBy === "auto" || word.chosen.readingBy === "auto") {
    return "suggested";
  }
  // Grammar alone without any meaning (e.g. Rāmāyaṇa/Mahābhārata `xx`) is NOT resolved
  if (!hasMeaning) {
    return word.glosses.length > 1 ? "ambiguous" : "suggested";
  }
  if (word.readings.length > 1 && !chosenReading) {
    return "ambiguous";
  }
  // Only imported or user-confirmed glosses count as resolved
  const confirmed =
    word.chosen.glossBy === "user" ||
    chosenGlosses.every((g) => g.origin === "imported");
  return confirmed ? "resolved" : "suggested";
}

/** Active candidate for a line (falls back to first candidate if stale id). */
export function activeCandidate(
  lineSplit: LineSplits,
): SplitCandidate | undefined {
  return (
    lineSplit.candidates.find((c) => c.id === lineSplit.activeCandidateId) ??
    lineSplit.candidates[0]
  );
}

/** Ordered active word objects from a document. */
export function activeWords(doc: SlokamAnalysisDoc): WordAnalysis[] {
  return doc.activeWordIds
    .map((id) => doc.words[id])
    .filter((w): w is WordAnalysis => Boolean(w));
}

export function countUnresolved(doc: SlokamAnalysisDoc): number {
  return activeWords(doc).filter((w) => {
    const s = wordStatus(w);
    return s === "unknown" || s === "ambiguous" || s === "suggested";
  }).length;
}

export function activeSplitPreview(doc: SlokamAnalysisDoc): string {
  return activeWords(doc)
    .map((w) => w.surface)
    .join(" ")
    .slice(0, 200);
}

// ---------------------------------------------------------------------------
// Zod validation schemas (boundary checks for API / Server Actions)
// ---------------------------------------------------------------------------

const originSchema = z.enum(ORIGINS);
const choiceSourceSchema = z.enum(["auto", "user"]);

const compoundMemberSchema = z.object({
  stem: z.string().max(200),
  isRoot: z.boolean(),
  tags: z.array(z.string().max(120)).max(30),
});

const wordReadingSchema = z.object({
  id: z.string().min(1).max(120),
  stem: z.string().max(200),
  isRoot: z.boolean(),
  tags: z.array(z.string().max(120)).max(30),
  origin: originSchema,
  compoundParts: z.array(compoundMemberSchema).max(20).optional(),
});

const wordGlossSchema = z.object({
  id: z.string().min(1).max(120),
  text: z.string().max(300),
  language: z.string().min(1).max(16),
  origin: originSchema,
  entryId: z.string().max(120).optional(),
  dict: z.string().max(64).optional(),
});

const wordAnalysisSchema = z.object({
  id: z.string().min(1).max(120),
  lineId: z.string().min(1).max(120),
  surface: z.string().max(300),
  slp1: z.string().max(300),
  position: z.number().int().min(0),
  parentId: z.string().max(120).optional(),
  childIds: z.array(z.string().max(120)).max(30).optional(),
  joinedFrom: z.array(z.string().max(120)).max(30).optional(),
  readings: z.array(wordReadingSchema).max(40),
  glosses: z.array(wordGlossSchema).max(40),
  chosen: z.object({
    readingId: z.string().max(120).optional(),
    glossIds: z.array(z.string().max(120)).max(12),
    customGloss: z.string().max(300).optional(),
    readingBy: choiceSourceSchema.optional(),
    glossBy: choiceSourceSchema.optional(),
  }),
  locked: z.boolean(),
  suggestedSplit: z
    .array(z.tuple([z.string().max(200), z.string().max(200)]))
    .max(10)
    .optional(),
});

export const slokamAnalysisDocSchema = z.object({
  schemaVersion: z.literal(1),
  sourceHash: z.string().max(64),
  sourceLanguage: z.string().min(1).max(16),
  displayScheme: z.nativeEnum(TransliterationScheme),
  meaningLanguage: z.string().min(1).max(16),
  importedFrom: z
    .object({
      work: z.string().max(120).optional(),
      fields: z.array(z.enum(["pc", "xx", "anv"])).max(3),
    })
    .optional(),
  source: z.object({
    rawText: z.string().max(20_000),
    lines: z
      .array(
        z.object({
          id: z.string().min(1).max(120),
          text: z.string().max(2000),
          slp1: z.string().max(2000),
        }),
      )
      .max(100),
  }),
  lineSplits: z
    .array(
      z.object({
        lineId: z.string().min(1).max(120),
        activeCandidateId: z.string().min(1).max(120),
        candidates: z
          .array(
            z.object({
              id: z.string().min(1).max(120),
              origin: originSchema,
              tokens: z.array(z.string().max(300)).max(100),
              confirmed: z.boolean().optional(),
            }),
          )
          .max(20),
      }),
    )
    .max(100),
  words: z.record(z.string(), wordAnalysisSchema),
  activeWordIds: z.array(z.string().max(120)).max(400),
  parse: z
    .object({
      forHash: z.string().max(64),
      status: z.enum(["OK", "NO_PARSE", "TIMEOUT"]),
      relations: z
        .array(
          z.object({
            from: z.string().max(120),
            to: z.string().max(120),
            label: z.string().max(120),
            origin: originSchema,
          }),
        )
        .max(400),
    })
    .nullable(),
  anvaya: z.object({
    items: z
      .array(
        z.discriminatedUnion("kind", [
          z.object({ kind: z.literal("word"), wordId: z.string().min(1).max(120) }),
          z.object({
            kind: z.literal("connector"),
            id: z.string().min(1).max(120),
            text: z.string().max(120),
          }),
        ]),
      )
      .max(500),
    referenceText: z.string().max(10_000).optional(),
  }),
  meaning: z.object({
    literalDraft: z.string().max(10_000),
    polishedText: z.string().max(20_000),
    polishedOrigin: z.enum(["none", "ai", "manual"]),
    polishedModel: z.string().max(200).optional(),
    polishedForHash: z.string().max(64).optional(),
    polishedInputs: z.record(z.string(), z.string().max(400)).optional(),
  }),
  canvas: z.object({
    positions: z.record(
      z.string(),
      z.object({ x: z.number(), y: z.number() }),
    ),
    expandedWordIds: z.array(z.string().max(120)).max(400),
    showRelations: z.boolean(),
    notes: z
      .array(
        z.object({
          id: z.string().min(1).max(120),
          text: z.string().max(4000),
          color: z.enum(["amber", "sky", "emerald", "rose"]),
          x: z.number(),
          y: z.number(),
        }),
      )
      .max(100),
    labNodes: z.array(z.unknown()).max(200),
    labEdges: z.array(z.unknown()).max(600),
    viewport: z
      .object({ x: z.number(), y: z.number(), zoom: z.number() })
      .optional(),
  }),
});

export type BranchSummary = {
  id: string;
  entityId: string;
  slug: string;
  title: string;
  description: string;
  status: BranchStatus;
  parentBranchId: string | null;
  parentBranchTitle: string | null;
  forkedFromVersionId: string | null;
  forkedFromVersionNo: number | null;
  revision: number;
  headVersionNumber: number;
  activeSplitPreview: string;
  meaningPreview: string;
  wordCount: number;
  unresolvedCount: number;
  updatedAt: string;
  createdAt: string;
};

export type VersionSummary = {
  id: string;
  branchId: string;
  versionNumber: number;
  label: string;
  summary: string;
  reason: VersionReason;
  createdAt: string;
};
