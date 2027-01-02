import {
  decodeCaseNumber,
  decodePersonNumber,
  TENSE_MOOD,
} from "@/lib/sahitya/sahitya-fields";
import { composeLiteralDraft } from "./compose";
import { hashSourceText } from "./hash";
import { occurIn, partitionByLine } from "./line-match";
import { splitVerseLines, toNormalizedSlp1 } from "./source";
import type {
  AnvayaItem,
  CompoundMember,
  LineSplits,
  SlokamAnalysisDoc,
  WordAnalysis,
  WordGloss,
  WordReading,
} from "./types";
import { TransliterationScheme } from "@/types/sanscript";

type PcSegment = {
  l?: string;
  inf?: string;
  r?: string;
  s?: string[];
  cn?: string;
  t?: string;
  pn?: number;
  pp?: string;
  vp?: string | string[];
  fin?: string;
  p?: PcSegment[];
};

export type PcWord = {
  w?: string;
  p?: PcSegment[];
  e?: string;
};

type XxAnalysis = {
  w?: string;
  l?: string;
  pos?: string;
  c?: number;
  n?: number;
  g?: number;
  tm?: number;
  pn?: number;
  vp?: string;
  pl?: string;
  inf?: string;
  fin?: string;
};

const CASE_ABBR = [
  "",
  "nom.",
  "acc.",
  "ins.",
  "dat.",
  "abl.",
  "gen.",
  "loc.",
  "voc.",
];
const NUMBER_ABBR = ["", "sg.", "du.", "pl."];
const GENDER_ABBR = ["", "m.", "f.", "n."];

const PADA_LABEL: Record<string, string> = {
  P1: "परस्मैपदम्",
  P2: "परस्मैपदम्",
  A1: "आत्मनेपदम्",
  A2: "आत्मनेपदम्",
};

const isObj = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

function flattenPcSegments(segs: PcSegment[] | undefined): PcSegment[] {
  if (!Array.isArray(segs)) return [];
  return segs.flatMap((s) =>
    Array.isArray(s.p) && s.p.length > 0 ? flattenPcSegments(s.p) : [s],
  );
}

function memberFromPcSegment(seg: PcSegment): CompoundMember {
  const tags: string[] = [];
  const pre = Array.isArray(seg.vp) ? seg.vp.join("-") : seg.vp;
  if (pre) tags.push(`${pre}-`);
  if (seg.inf && seg.inf !== seg.l) tags.push(`→ ${seg.inf}`);
  if (Array.isArray(seg.s) && seg.s.length) {
    tags.push(...seg.s.map((x) => `+${x}`));
  }
  if (seg.cn && seg.cn !== "0.0") {
    const decoded = decodeCaseNumber(seg.cn);
    if (decoded) tags.push(decoded);
  }
  if (seg.t) tags.push(String(seg.t));
  if (seg.pn) {
    const pn = decodePersonNumber(seg.pn);
    if (pn) tags.push(pn);
  }
  if (seg.pp) tags.push(PADA_LABEL[seg.pp] ?? seg.pp);
  const stem = (seg.r || seg.l || seg.inf || "").trim();
  const isRoot = Boolean(seg.r || seg.t || seg.fin || seg.pp || seg.pn);
  return { stem, isRoot, tags };
}

function memberFromXx(a: XxAnalysis): CompoundMember {
  const tags: string[] = [];
  if (a.pos) tags.push(String(a.pos));
  if (a.c && CASE_ABBR[a.c]) tags.push(CASE_ABBR[a.c]);
  if (a.n && NUMBER_ABBR[a.n]) tags.push(NUMBER_ABBR[a.n]);
  if (a.g && GENDER_ABBR[a.g] && !/^[mfn]+$/.test(String(a.pos ?? ""))) {
    tags.push(GENDER_ABBR[a.g]);
  }
  if (a.tm) tags.push(TENSE_MOOD[a.tm] ?? `tm${a.tm}`);
  if (a.pn) {
    const pn = decodePersonNumber(a.pn);
    if (pn) tags.push(pn);
  }
  if (a.vp) tags.push(`${a.vp}-`);
  if (a.inf && a.inf !== a.l) tags.push(`→ ${a.inf}`);
  const stem = (a.pl || a.l || "").trim();
  const isRoot = Boolean(a.pl || a.tm || a.fin || a.pn);
  return { stem, isRoot, tags };
}

/**
 * Extracts Devanagari word tokens from an `anv` string (handles bilingual
 * Ramayana-style strings like "तपस्वी ascetic, वाल्मीकि: Valmiki, ...").
 */
export function extractAnvayaTokens(anvText: string): string[] {
  return anvText
    // ASCII colon immediately after Devanagari represents visarga (e.g. "वाल्मीकि:")
    .replace(/([ऀ-ॿ]):(?=$|[\s,;|।॥?.!])/g, "$1ः")
    .replace(/[।॥|,;:?!.()[\]{}"'0-9०-९]+/g, " ")
    .split(/\s+/)
    .filter((tok) => /[ऀ-ॿ]/.test(tok))
    .map((tok) => tok.trim())
    .filter(Boolean);
}

/**
 * Matches imported `anv` tokens to active `wordIds` one-to-one using SLP1,
 * breaking ties for repeated words (`च`, `तत्`) by nearest global position.
 * Returns null if fewer than half the words align.
 */
function alignAnvaya(
  anvText: string,
  activeWordIds: string[],
  words: Record<string, WordAnalysis>,
): AnvayaItem[] | null {
  const tokens = extractAnvayaTokens(anvText);
  if (tokens.length === 0 || activeWordIds.length === 0) return null;

  const globalPos = new Map<string, number>();
  activeWordIds.forEach((id, i) => globalPos.set(id, i));

  const unused = new Set(activeWordIds);
  const items: AnvayaItem[] = [];
  tokens.forEach((tok, tokIdx) => {
    const key = toNormalizedSlp1(tok, "SAN");
    if (!key) return;
    const expectedPos =
      (tokIdx / Math.max(1, tokens.length - 1)) *
      Math.max(0, activeWordIds.length - 1);
    const matches = [...unused]
      .filter((id) => words[id]?.slp1 === key)
      .sort(
        (a, b) =>
          Math.abs((globalPos.get(a) ?? 0) - expectedPos) -
          Math.abs((globalPos.get(b) ?? 0) - expectedPos),
      );
    const found = matches[0];
    if (found) {
      unused.delete(found);
      items.push({ kind: "word", wordId: found });
    }
  });
  if (items.length < Math.ceil(activeWordIds.length * 0.5)) return null;
  for (const id of activeWordIds) {
    if (unused.has(id)) items.push({ kind: "word", wordId: id });
  }
  return items;
}

/** Builds an empty starter document for a verse before any analysis runs. */
export function createEmptyDoc(params: {
  rawText: string;
  sourceLanguage: string;
  displayScheme?: TransliterationScheme;
  meaningLanguage?: string;
}): SlokamAnalysisDoc {
  const lines = splitVerseLines(params.rawText, params.sourceLanguage);
  return {
    schemaVersion: 1,
    sourceHash: hashSourceText(params.rawText),
    sourceLanguage: params.sourceLanguage,
    displayScheme: params.displayScheme ?? TransliterationScheme.DEVANAGARI,
    meaningLanguage: params.meaningLanguage ?? "ENG",
    source: { rawText: params.rawText, lines },
    lineSplits: lines.map((line) => ({
      lineId: line.id,
      activeCandidateId: `${line.id}-raw`,
      candidates: [],
    })),
    words: {},
    activeWordIds: [],
    parse: null,
    anvaya: { items: [] },
    meaning: {
      literalDraft: "",
      polishedText: "",
      polishedOrigin: "none",
    },
    canvas: {
      positions: {},
      expandedWordIds: [],
      showRelations: true,
      notes: [],
      labNodes: [],
      labEdges: [],
    },
  };
}

function buildReadingFromMembers(
  id: string,
  members: CompoundMember[],
): WordReading[] {
  if (members.length === 0) return [];
  if (members.length === 1) {
    const m = members[0];
    return [
      { id: `${id}-r0`, stem: m.stem, isRoot: m.isRoot, tags: m.tags, origin: "imported" },
    ];
  }
  // Keep compound as ONE reading with non-rival `compoundParts` so parts don't
  // look like competing readings of the same word.
  const combinedStem = members
    .map((m) => m.stem)
    .filter(Boolean)
    .join(" + ");
  const last = members[members.length - 1];
  return [
    {
      id: `${id}-rcomp`,
      stem: combinedStem,
      isRoot: false,
      tags: last.tags.length > 0 ? last.tags : ["compound"],
      origin: "imported",
      compoundParts: members,
    },
  ];
}

/** Grammar of one word of an imported `pc` analysis. */
export const readingsFromPc = (id: string, word: PcWord): WordReading[] =>
  buildReadingFromMembers(
    id,
    flattenPcSegments(word.p).map(memberFromPcSegment),
  );

/**
 * Seeds a `SlokamAnalysisDoc` from a `SahityaRawRecord.row` (`pc`, `xx`, `anv`)
 * when available, giving instant curated word splits, morphology, glosses, and
 * prose order with `origin: "imported"`.
 */
export function seedDocFromSahitya(params: {
  rawText: string;
  sourceLanguage: string;
  displayScheme?: TransliterationScheme;
  meaningLanguage?: string;
  work?: string;
  row: Record<string, unknown> | null | undefined;
}): SlokamAnalysisDoc {
  const doc = createEmptyDoc(params);
  const row = params.row;
  if (!row || !isObj(row)) return doc;

  const fields: Array<"pc" | "xx" | "anv"> = [];
  const lines = doc.source.lines;
  const lineSplits: LineSplits[] = [];
  const words: Record<string, WordAnalysis> = {};
  const activeWordIds: string[] = [];

  const pcRaw = Array.isArray(row.pc)
    ? (row.pc.filter(isObj) as PcWord[]).filter((w) => (w.w ?? "").trim())
    : [];
  const xxRaw = Array.isArray(row.xx) ? row.xx : [];
  const anvText = typeof row.anv === "string" ? row.anv.trim() : "";

  if (pcRaw.length > 0 && lines.length > 0) {
    fields.push("pc");
    const soundOf = (word: PcWord) => toNormalizedSlp1(word.w ?? "", "SAN");
    const buckets = partitionByLine(
      pcRaw,
      soundOf,
      lines.map((l) => l.slp1),
      // a line rewritten or added after the import is left to the service
    ).map((bucket, i) =>
      occurIn(bucket.map(soundOf).join(""), lines[i].slp1) ? bucket : [],
    );
    buckets.forEach((pcLineWords, lineIdx) => {
      const line = lines[lineIdx];
      const tokens = pcLineWords.map((w) => (w.w ?? "").trim());
      const candId = `${line.id}-imp`;
      lineSplits.push({
        lineId: line.id,
        activeCandidateId: candId,
        candidates: tokens.length
          ? [{ id: candId, origin: "imported", tokens, confirmed: true }]
          : [],
      });

      pcLineWords.forEach((pcWord, pos) => {
        const surface = (pcWord.w ?? "").trim();
        const id = `w-${line.id}-${pos}`;
        const readings = readingsFromPc(id, pcWord);

        const glosses: WordGloss[] = [];
        const eng = (pcWord.e ?? "").trim();
        if (eng) {
          glosses.push({
            id: `${id}-g0`,
            text: eng,
            language: "ENG",
            origin: "imported",
          });
        }

        words[id] = {
          id,
          lineId: line.id,
          surface,
          slp1: toNormalizedSlp1(surface, "SAN"),
          position: pos,
          readings,
          glosses,
          chosen: {
            readingId: readings[0]?.id,
            glossIds: glosses[0] ? [glosses[0].id] : [],
            readingBy: readings[0] ? "user" : undefined,
            glossBy: glosses[0] ? "user" : undefined,
          },
          locked: false,
        };
        activeWordIds.push(id);
      });
    });
  } else if (xxRaw.length > 0 && lines.length > 0) {
    fields.push("xx");
    lines.forEach((line, lineIdx) => {
      const half = Array.isArray(xxRaw[lineIdx]) ? xxRaw[lineIdx] : [];
      const tokens: string[] = [];
      half.forEach((rawWord, pos) => {
        const analyses = (Array.isArray(rawWord) ? rawWord : [rawWord]).filter(
          isObj,
        ) as XxAnalysis[];
        const surface = String(analyses[0]?.w ?? "").trim();
        if (!surface) return;
        tokens.push(surface);
        const id = `w-${line.id}-${pos}`;
        const members = analyses.map(memberFromXx);
        const readings = buildReadingFromMembers(id, members);
        words[id] = {
          id,
          lineId: line.id,
          surface,
          slp1: toNormalizedSlp1(surface, "SAN"),
          position: pos,
          readings,
          glosses: [],
          chosen: {
            readingId: readings[0]?.id,
            glossIds: [],
            readingBy: readings[0] ? "user" : undefined,
          },
          locked: false,
        };
        activeWordIds.push(id);
      });
      const candId = `${line.id}-imp`;
      lineSplits.push({
        lineId: line.id,
        activeCandidateId: candId,
        candidates: tokens.length
          ? [{ id: candId, origin: "imported", tokens, confirmed: true }]
          : [],
      });
    });
  }

  if (lineSplits.length > 0) {
    doc.lineSplits = lineSplits;
    doc.words = words;
    doc.activeWordIds = activeWordIds;
  }

  if (anvText) {
    fields.push("anv");
    doc.anvaya.referenceText = anvText;
    const aligned = alignAnvaya(anvText, doc.activeWordIds, doc.words);
    doc.anvaya.items =
      aligned ?? doc.activeWordIds.map((wordId) => ({ kind: "word", wordId }));
  } else {
    doc.anvaya.items = doc.activeWordIds.map((wordId) => ({
      kind: "word",
      wordId,
    }));
  }

  if (fields.length > 0) {
    doc.importedFrom = { work: params.work, fields };
  }

  doc.meaning.literalDraft = composeLiteralDraft(doc);
  return doc;
}
