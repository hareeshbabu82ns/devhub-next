import { TransliterationScheme } from "@/types/sanscript";
import type {
  Dhatu,
  LanguageTag,
  SanscriptDictionary,
  SanscriptDictionaryResults,
  SplitPair,
} from "@/types/sanscript";
import { extractGlossChips } from "./gloss-extract";
import { toDevanagariQuery } from "./source";
import type { WordGloss, WordReading } from "./types";

/**
 * Dependency-injected word resolver so unit tests run cleanly offline and the
 * streaming route handler can pass live MongoDB + AbortSignal-aware callers.
 */
export type WordResolverDeps = {
  getTags: (devanagariWord: string) => Promise<LanguageTag[]>;
  lookupDhatu: (devanagariRoot: string) => Promise<Dhatu[]>;
  /** Must use `quickLookupWords(..., "all")` in Devanagari — never SLP1/smart. */
  quickDict: (
    devanagariTerm: string,
    limit: number,
  ) => Promise<Array<{ id: string; origin: string; word: string; description: string }>>;
  serviceDict: (
    devanagariTerm: string,
    origins: SanscriptDictionary[],
    limit: number,
  ) => Promise<SanscriptDictionaryResults>;
  splitPairs: (devanagariWord: string) => Promise<SplitPair[]>;
};

export type ResolvedWordPatch = {
  readings: WordReading[];
  glosses: WordGloss[];
  suggestedSplit?: [string, string][];
  warnings: string[];
};

const VERBAL_TAG =
  /(?:verb|pres|impf|aor|perf|fut|cond|impv|opt|ger|inf|pass|caus|lat|lan|lot|lit|lrt|lun|vidhi|kta|tumun|ktva|lyap|लट्|लङ्|लोट्|लिट्|लृट्|लुङ्|विधिलिङ्|क्त|तुमुन्|क्त्वा|ल्यप्)/i;

const FALLBACK_SERVICE_DICTS: SanscriptDictionary[] = ["MW", "AP90", "AP"];

const isVerbal = (tags: string[]) => tags.some((t) => VERBAL_TAG.test(t));

const dedupeReadings = (readings: WordReading[]) => {
  const seen = new Set<string>();
  return readings.filter((r) => {
    const key = `${r.stem}|${r.isRoot ? 1 : 0}|${r.tags.join(",")}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const dedupeGlosses = (glosses: WordGloss[]) => {
  const seen = new Set<string>();
  return glosses.filter((g) => {
    const key = `${g.language}|${g.text.toLowerCase()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

/**
 * Resolves one word through the deterministic fallback cascade:
 *   1. `languageTags` (Devanagari query)
 *   2. `dhatuLookup` when a reading looks verbal (labelled `language: "SAN"`, `dict: "DHATU_PATA"`)
 *   3. `quickLookupWords` ("all") in Devanagari (avoids ITRANS collisions & Latin meaning fallback)
 *   4. Service Dictionary (`MW`/`AP90`/`AP`) only when DevHub returns 0 hits
 *   5. `sandhiSplitPairs(validOnly: true)` when unresolved, surfacing a non-destructive hint
 */
export async function resolveWordCascade(params: {
  wordId: string;
  surface: string;
  sourceLanguage: string;
  existingReadings?: WordReading[];
  existingGlosses?: WordGloss[];
  deps: WordResolverDeps;
}): Promise<ResolvedWordPatch> {
  const { wordId, surface, sourceLanguage, deps } = params;
  const devQuery = toDevanagariQuery(surface, sourceLanguage);
  const warnings: string[] = [];
  const readings: WordReading[] = [];
  const glosses: WordGloss[] = [];
  let suggestedSplit: [string, string][] | undefined;

  if (!devQuery) {
    return { readings: [], glosses: [], warnings };
  }

  // 1. Morphological tags (skipped safely if service is down)
  let tags: LanguageTag[] = [];
  try {
    tags = await deps.getTags(devQuery);
  } catch (err) {
    warnings.push(
      `Morphology service unavailable: ${err instanceof Error ? err.message : String(err)}`,
    );
  }

  tags.forEach((tag, i) => {
    const stemDev = toDevanagariQuery(tag.word, "SAN") || tag.word.trim();
    const verb = isVerbal(tag.tags);
    readings.push({
      id: `${wordId}-t${i}`,
      stem: stemDev,
      isRoot: verb,
      tags: tag.tags,
      origin: "service",
    });
  });

  // Collect unique stems to look up (expand compoundParts instead of querying "धर्म + क्षेत्र"!)
  const seedReadings = [...(params.existingReadings ?? []), ...readings];
  const rawStems: string[] = [];
  for (const r of seedReadings) {
    if (r.compoundParts?.length) {
      for (const part of r.compoundParts) {
        if (part.stem.trim()) rawStems.push(part.stem.trim());
      }
    } else if (r.stem.trim() && !r.stem.includes(" + ")) {
      rawStems.push(r.stem.trim());
    }
  }
  const stemsToQuery = [
    ...new Set(rawStems.map((s) => toDevanagariQuery(s, "SAN")).filter(Boolean)),
  ].slice(0, 4);
  if (stemsToQuery.length === 0) stemsToQuery.push(devQuery);

  // 2. Dhātupāṭha lookup for verbal readings (artha is Sanskrit, kept as SAN!)
  const verbalStems: string[] = [];
  for (const r of seedReadings) {
    if (r.compoundParts?.length) {
      for (const part of r.compoundParts) {
        if (part.isRoot || isVerbal(part.tags)) verbalStems.push(part.stem);
      }
    } else if ((r.isRoot || isVerbal(r.tags)) && !r.stem.includes(" + ")) {
      verbalStems.push(r.stem);
    }
  }
  for (const root of [
    ...new Set(verbalStems.map((s) => toDevanagariQuery(s, "SAN")).filter(Boolean)),
  ].slice(0, 2)) {
    try {
      const dhatus = await deps.lookupDhatu(root);
      dhatus.slice(0, 2).forEach((d, di) => {
        if (d.artha) {
          glosses.push({
            id: `${wordId}-dh-${root}-${di}`,
            text: `${d.artha}${d.gana ? ` (${d.gana})` : ""}`,
            language: "SAN",
            origin: "service",
            dict: "DHATU_PATA",
          });
        }
      });
    } catch {
      // Dhātu lookup is best-effort enrichment
    }
  }

  // 3. DevHub MongoDB dictionary (`quickLookupWords` in Devanagari!)
  let devhubHitsTotal = 0;
  for (const term of stemsToQuery) {
    try {
      const hits = await deps.quickDict(term, 4);
      devhubHitsTotal += hits.length;
      for (const hit of hits) {
        glosses.push(
          ...extractGlossChips({
            description: hit.description,
            dict: hit.origin,
            origin: "devhub",
            entryId: hit.id,
            max: 3,
          }).map((g, gi) => ({
            ...g,
            id: `${wordId}-dv-${hit.id.slice(-6)}-${gi}`,
          })),
        );
      }
      if (devhubHitsTotal >= 4) break;
    } catch (err) {
      warnings.push(
        `DevHub dictionary lookup failed: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }

  // 4. Service dictionary fallback ONLY when DevHub found nothing
  const hasEnglishGloss =
    (params.existingGlosses ?? []).some((g) => g.language === "ENG") ||
    glosses.some((g) => g.language === "ENG");
  if (devhubHitsTotal === 0 && !hasEnglishGloss) {
    for (const term of stemsToQuery.slice(0, 2)) {
      try {
        const res = await deps.serviceDict(term, FALLBACK_SERVICE_DICTS, 3);
        for (const item of res.results) {
          glosses.push(
            ...extractGlossChips({
              description: item.description,
              dict: item.origin,
              origin: "service",
              entryId: item.id,
              max: 3,
            }).map((g, gi) => ({
              ...g,
              id: `${wordId}-sv-${item.id.slice(-6)}-${gi}`,
            })),
          );
        }
        if (res.results.length > 0) break;
      } catch {
        // Fallback is best-effort
      }
    }
  }

  // 5. Suggest a two-part split when the word still looks unresolved/compound
  const totalReadings = (params.existingReadings?.length ?? 0) + readings.length;
  const totalGlosses = (params.existingGlosses?.length ?? 0) + glosses.length;
  if (totalReadings === 0 || (totalGlosses === 0 && devQuery.length >= 6)) {
    try {
      const pairs = await deps.splitPairs(devQuery);
      const valid = pairs
        .filter((p) => p.valid && p.left && p.right)
        .slice(0, 5)
        .map((p): [string, string] => [p.left, p.right]);
      if (valid.length > 0) suggestedSplit = valid;
    } catch {
      // Optional hint
    }
  }

  return {
    readings: dedupeReadings(readings).slice(0, 12),
    glosses: dedupeGlosses(glosses).slice(0, 16),
    suggestedSplit,
    warnings,
  };
}

export const DEVANAGARI_SCHEME = TransliterationScheme.DEVANAGARI;
