/**
 * Which Viśvarūpa corpora are texts this library already holds through
 * Sanskrit Sahitya, and whether the verse numbering really matches.
 *
 * A Viśvarūpa locus `mbh:5.186.11` becomes the Sahitya key `v:5.186:11`
 * (chapter "5.186", verse 11) of the work `mahabharatam`. The importer only
 * attaches graph data through a mapping whose numbering has been checked here
 * against the verse text itself: it never guesses.
 */
import Sanscript from "@indic-transliteration/sanscript";
import { findWork, readWorkFile, sahityaDataDir } from "@/lib/sahitya/sahitya-sources";
import { parseLocus } from "./ontology";
import { iterEdges, iterPassages, readAlignment } from "./reader";

export type CorpusMapping = {
  /** Viśvarūpa corpus id (the locus prefix) */
  corpus: string;
  /** Sanskrit Sahitya work (data folder) */
  work: string;
  /** another numbering is first translated through bridges/align/<via>.tsv */
  via?: string;
  note?: string;
};

/** Corpora that are the same text as a Sahitya work. Every one is checked before use. */
export const SAHITYA_MAPPINGS: CorpusMapping[] = [
  { corpus: "bg", work: "srimadbhagavadgita", note: "Vulgate 700 verses; bg:13.1 (non-canonical) has no Sahitya verse" },
  { corpus: "vr-ce", work: "ramayanam", note: "Baroda critical edition numbering" },
  { corpus: "vr", work: "ramayanam", via: "vr~vr-ce", note: "Vulgate loci, aligned to the critical edition" },
  { corpus: "mbh", work: "mahabharatam", note: "BORI critical edition numbering; Viśvarūpa ships no Mahābhārata text, so prov quotes are checked" },
];

export const mappingFor = (corpus: string) => SAHITYA_MAPPINGS.find((m) => m.corpus === corpus);

/** Sahitya record key of a locus: `mbh:5.186.11` → `v:5.186:11`; null when the locus cannot be expressed. */
export function sahityaKey(locus: string, alignment?: Map<string, string>): string | null {
  let target = locus;
  if (alignment) {
    const aligned = alignment.get(locus);
    if (!aligned) return null;
    target = aligned;
  }
  const p = parseLocus(target);
  if (!p || p.parts.length < 2) return null;
  return `v:${p.path}:${p.verse}`;
}

/** Folds Devanāgarī or IAST into one comparable form: IAST letters only, no spaces, marks or digits. */
export function foldVerse(text: string, script: "devanagari" | "iast"): string {
  const iast = script === "devanagari" ? Sanscript.t(text, "devanagari", "iast") : text;
  return iast
    .toLowerCase()
    .normalize("NFC")
    .replace(/ḻ/g, "ḍ")
    .replace(/[|।॥'’‘`"0-9०-९.,;:!?()\[\]{}\-–—_/\\]/g, "")
    .replace(/\s+/g, "");
}

/** Share of character bigrams two folded strings have in common (Dice). */
export function similarity(a: string, b: string): number {
  if (!a || !b) return 0;
  if (a === b) return 1;
  const grams = (s: string) => {
    const m = new Map<string, number>();
    for (let i = 0; i < s.length - 1; i++) {
      const g = s.slice(i, i + 2);
      m.set(g, (m.get(g) ?? 0) + 1);
    }
    return m;
  };
  const ga = grams(a);
  const gb = grams(b);
  let common = 0;
  for (const [g, n] of ga) common += Math.min(n, gb.get(g) ?? 0);
  return (2 * common) / (Math.max(1, a.length - 1) + Math.max(1, b.length - 1));
}

export type AlignmentReport = {
  corpus: string;
  work: string;
  via?: string;
  /** "text" compared corpus verses; "quote" checked prov quotes inside the verse */
  method: "text" | "quote";
  checked: number;
  matched: number;
  /** locus has no verse at that address in the Sahitya work */
  missing: number;
  rate: number;
  ok: boolean;
  mismatches: { locus: string; key: string; score: number; vv: string; sahitya: string }[];
  error?: string;
};

/** Verses of a Sahitya work straight from its data files: key → Devanāgarī. No database needed. */
export async function sahityaVerses(work: string): Promise<Map<string, string>> {
  const dir = sahityaDataDir();
  const files = (await findWork(work, dir)).files;
  const out = new Map<string, string>();
  for (const f of files) {
    const wf = await readWorkFile(f, dir);
    for (const row of (wf.rows ?? []) as Record<string, unknown>[]) {
      const v = row.v;
      if (typeof v !== "string") continue;
      const c = row.c === undefined ? "" : String(row.c).trim();
      const n = row.n === undefined ? "" : String(row.n).trim();
      if (!n) continue;
      const key = `v:${c}:${n}`;
      out.set(key, out.has(key) ? `${out.get(key)} ${v}` : v);
    }
  }
  return out;
}

const PASS_RATE = 0.9;

/** Sahitya keys near a key in the same chapter, nearest first: v:13:5 → v:13:4, v:13:6, v:13:3, v:13:7. */
function neighbours(key: string, reach = 2): string[] {
  const m = /^v:(.*):(\d+)$/.exec(key);
  if (!m) return [];
  const n = Number(m[2]);
  const out: string[] = [];
  for (let d = 1; d <= reach; d++) {
    if (n - d >= 0) out.push(`v:${m[1]}:${n - d}`);
    out.push(`v:${m[1]}:${n + d}`);
  }
  return out;
}

export type ResolveMethod = "exact" | "shifted" | "trusted";

/**
 * Resolves the loci of one mapped corpus to Sahitya keys, verse by verse:
 *
 *  - with the pack's own verse text (Gītā, Rāmāyaṇa CE): the verse is matched
 *    by text at its address or up to two verses away in the same chapter
 *    (the Gītā counts 13.1 as a verse, Sahitya does not), else left out;
 *  - with a verbatim quote (Mahābhārata prov): the quote must be inside the
 *    verse at the address or a neighbour;
 *  - with neither: the address is used as it is only when the corpus as a
 *    whole passed `checkAlignment`.
 */
export class LocusResolver {
  readonly report: AlignmentReport;
  private verses: Map<string, string>;
  private byText = new Map<string, { key: string; method: ResolveMethod } | null>();
  private alignment?: Map<string, string>;
  private folded = new Map<string, string>();

  private constructor(report: AlignmentReport, verses: Map<string, string>, alignment?: Map<string, string>) {
    this.report = report;
    this.verses = verses;
    this.alignment = alignment;
  }

  /** Set for a `via` mapping: loci are translated, then resolved by the target corpus's resolver. */
  private target?: LocusResolver;

  static async create(pack: string, mapping: CorpusMapping): Promise<LocusResolver> {
    if (mapping.via) {
      // the align table is Viśvarūpa's own text alignment; the target corpus is then matched by text
      const targetCorpus = mapping.via.split("~")[1];
      const targetMapping = mappingFor(targetCorpus);
      if (targetMapping) {
        const target = await LocusResolver.create(pack, targetMapping);
        const report: AlignmentReport = { ...target.report, corpus: mapping.corpus, via: mapping.via };
        const r = new LocusResolver(report, new Map(), readAlignment(mapping.via));
        r.target = target;
        return r;
      }
    }
    const report = await checkAlignment(pack, mapping);
    const verses = report.error ? new Map<string, string>() : await sahityaVerses(mapping.work);
    const r = new LocusResolver(report, verses, mapping.via ? readAlignment(mapping.via) : undefined);
    if (report.method === "text" && !report.error) {
      for await (const p of iterPassages(pack, mapping.corpus)) {
        const text = p.dev ?? p.sa;
        if (!text) continue;
        r.byText.set(p.locus, r.matchText(p.locus, foldVerse(text, p.dev ? "devanagari" : "iast")));
      }
    }
    return r;
  }

  private fold(key: string): string {
    let f = this.folded.get(key);
    if (f === undefined) {
      f = foldVerse(this.verses.get(key) ?? "", "devanagari");
      this.folded.set(key, f);
    }
    return f;
  }

  private matchText(locus: string, text: string) {
    const key = sahityaKey(locus, this.alignment);
    if (!key) return null;
    for (const [i, k] of [key, ...neighbours(key)].entries()) {
      if (!this.verses.has(k)) continue;
      if (similarity(text, this.fold(k)) >= 0.6) return { key: k, method: (i === 0 ? "exact" : "shifted") as ResolveMethod };
    }
    return null;
  }

  /** The Sahitya key a locus stands for, or null when it cannot be confirmed. */
  resolve(locus: string, quote?: string | null): { key: string; method: ResolveMethod } | null {
    if (this.target) {
      const aligned = this.alignment?.get(locus);
      return aligned ? this.target.resolve(aligned, quote) : null;
    }
    if (this.byText.size > 0) return this.byText.get(locus) ?? null;
    const key = sahityaKey(locus, this.alignment);
    if (!key) return null;
    if (quote && quote.length >= 6) {
      const q = foldVerse(quote, "iast");
      for (const [i, k] of [key, ...neighbours(key)].entries()) {
        if (this.verses.has(k) && this.fold(k).includes(q))
          return { key: k, method: i === 0 ? "exact" : "shifted" };
      }
      return null;
    }
    return this.report.ok && this.verses.has(key) ? { key, method: "trusted" } : null;
  }
}

/**
 * Checks a mapping on up to `sample` verses spread across the corpus: corpus
 * text when the pack ships it, otherwise the verbatim prov quotes of its edges.
 */
export async function checkAlignment(
  pack: string,
  mapping: CorpusMapping,
  sample = 240,
): Promise<AlignmentReport> {
  const base: AlignmentReport = {
    corpus: mapping.corpus,
    work: mapping.work,
    via: mapping.via,
    method: "text",
    checked: 0,
    matched: 0,
    missing: 0,
    rate: 0,
    ok: false,
    mismatches: [],
  };
  let verses: Map<string, string>;
  try {
    verses = await sahityaVerses(mapping.work);
  } catch (error) {
    return { ...base, error: error instanceof Error ? error.message : String(error) };
  }
  const alignment = mapping.via ? readAlignment(mapping.via) : undefined;

  // candidates: [locus, comparable text, script, whole-verse?]
  const candidates: { locus: string; text: string; script: "devanagari" | "iast"; whole: boolean }[] = [];
  for await (const p of iterPassages(pack, mapping.corpus)) {
    if (p.dev) candidates.push({ locus: p.locus, text: p.dev, script: "devanagari", whole: true });
    else if (p.sa) candidates.push({ locus: p.locus, text: p.sa, script: "iast", whole: true });
  }
  if (candidates.length === 0) {
    base.method = "quote";
    const seen = new Set<string>();
    for await (const e of iterEdges(pack)) {
      for (const pr of e.prov) {
        if (!pr.locus || !pr.quote || seen.has(pr.locus)) continue;
        if (!pr.locus.startsWith(`${mapping.corpus}:`)) continue;
        if (pr.quote.length < 12) continue;
        seen.add(pr.locus);
        candidates.push({ locus: pr.locus, text: pr.quote, script: "iast", whole: false });
      }
    }
  }
  if (candidates.length === 0) return { ...base, error: "nothing to compare: no corpus text or quotes" };

  const step = Math.max(1, Math.floor(candidates.length / sample));
  for (let i = 0; i < candidates.length && base.checked < sample; i += step) {
    const c = candidates[i];
    const key = sahityaKey(c.locus, alignment);
    base.checked++;
    const sv = key ? verses.get(key) : undefined;
    if (!key || !sv) {
      base.missing++;
      continue;
    }
    const a = foldVerse(c.text, c.script);
    const b = foldVerse(sv, "devanagari");
    const score = c.whole ? similarity(a, b) : b.includes(a) ? 1 : similarity(a, b.slice(0, a.length * 2));
    if (score >= (c.whole ? 0.6 : 0.75)) base.matched++;
    else if (base.mismatches.length < 8)
      base.mismatches.push({ locus: c.locus, key, score: Math.round(score * 100) / 100, vv: c.text.slice(0, 80), sahitya: sv.slice(0, 80) });
  }
  base.rate = base.checked ? base.matched / base.checked : 0;
  base.ok = base.rate >= PASS_RATE;
  return base;
}
