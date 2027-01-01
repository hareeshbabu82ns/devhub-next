import { plainText } from "@/lib/ai/rag/text";
import { db } from "@/lib/db";
import {
  ENTITY_TYPE_CODES,
  entityChildTypes,
  entityTypeLabel,
} from "@/lib/entity-types";
import { quickLookupWords } from "@/lib/dictionary/lookup-service";
import { dictionarySpelling, expandSearchTerms } from "@/lib/sanscript/search-terms";
import {
  EMPTY_GLOBAL_SEARCH_RESULTS,
  type GlobalSearchConceptHit,
  type GlobalSearchDictionaryHit,
  type GlobalSearchEntityHit,
  type GlobalSearchResults,
} from "@/lib/global-search-types";

const CONTAINER_TYPES = ENTITY_TYPE_CODES.filter(
  (code) => entityChildTypes(code).length > 0,
);

const PER_SOURCE_TIMEOUT_MS = 3500;
const ENTITY_HITS = 8;

const pickLang = (
  values: { language: string; value: string }[] | undefined,
  language: string,
) =>
  (values?.find((v) => v.language === language) ?? values?.[0])?.value?.trim() ??
  "";

const firstLine = (value: string, max = 90) => {
  const clean = plainText(value);
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
};

function withTimeout<T>(
  promise: Promise<T>,
  ms: number,
  fallback: T,
  label: string,
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<T>((resolve) => {
    timer = setTimeout(() => {
      console.warn(`[global-search] ${label} timed out after ${ms}ms`);
      resolve(fallback);
    }, ms);
  });
  return Promise.race([promise, timeout])
    .catch((err) => {
      console.warn(`[global-search] ${label} failed:`, err);
      return fallback;
    })
    .finally(() => {
      if (timer) clearTimeout(timer);
    });
}

/**
 * Fast, bounded unified search for the ⌘K command palette.
 * Runs Library (containers only), Dictionary (whole words, then prefixes),
 * and Universe concepts in parallel with per-source timeouts so a slow
 * collection can never leave the palette stuck on "Searching…".
 */
export async function runGlobalSearch(
  rawQuery: string,
  language = "IAST",
): Promise<GlobalSearchResults> {
  const query = rawQuery.trim();
  if (query.length < 2) return EMPTY_GLOBAL_SEARCH_RESULTS;

  const terms = expandSearchTerms(query, 5);

  // Asked apart so a book called by the name comes before the chapters whose
  // summary only mentions it
  const entitiesMatching = (field: "text" | "meaning") =>
    db.entity.findMany({
      where: {
        type: { in: CONTAINER_TYPES },
        OR: terms.map((term) => ({
          [field]: {
            some: { value: { contains: term, mode: "insensitive" as const } },
          },
        })),
      },
      select: {
        id: true,
        type: true,
        bookmarked: true,
        text: true,
        meaning: true,
      },
      orderBy: [{ bookmarked: "desc" }, { order: "asc" }],
      take: ENTITY_HITS,
    });

  const entityPromise = Promise.all([
    entitiesMatching("text"),
    entitiesMatching("meaning"),
  ])
    .then(([named, mentioned]) =>
      [
        ...new Map([...named, ...mentioned].map((row) => [row.id, row])).values(),
      ].slice(0, ENTITY_HITS),
    )
    .then((rows): GlobalSearchEntityHit[] =>
      rows.map((row) => ({
        id: row.id,
        type: row.type,
        typeLabel: entityTypeLabel(row.type),
        title: firstLine(
          pickLang(row.text, language) || entityTypeLabel(row.type),
          80,
        ),
        subtitle: firstLine(
          pickLang(row.meaning, "ENG") || pickLang(row.meaning, language),
          80,
        ),
        bookmarked: row.bookmarked,
        href: `/entities/${row.id}`,
        readHref:
          row.type === "GOD" || row.type === "AUTHOR"
            ? null
            : `/entities/${row.id}/read`,
      })),
    );

  const dictionaryPromise = quickLookupWords(dictionarySpelling(query), 6)
    .then((rows): GlobalSearchDictionaryHit[] =>
      rows.map((row) => {
        const word = pickLang(row.word, language);
        const description = firstLine(
          pickLang(row.description, "ENG") || pickLang(row.description, language),
          90,
        );
        return {
          id: row.id,
          word,
          origin: row.origin,
          description,
          href: `/dictionary?search=${encodeURIComponent(word)}&origins=${encodeURIComponent(row.origin)}`,
        };
      }),
    );

  const conceptsPromise = db.ragConcept
    .findMany({
      where: {
        OR: terms.flatMap((term) => [
          { label: { contains: term, mode: "insensitive" as const } },
          { original: { contains: term, mode: "insensitive" as const } },
          { en: { contains: term, mode: "insensitive" as const } },
        ]),
      },
      select: {
        id: true,
        key: true,
        kind: true,
        label: true,
        original: true,
        en: true,
        count: true,
      },
      orderBy: { count: "desc" },
      take: 6,
    })
    .then((rows): GlobalSearchConceptHit[] =>
      rows.map((c) => ({
        id: c.id,
        key: c.key,
        kind: c.kind,
        label: c.label,
        original: c.original ?? "",
        en: c.en ?? "",
        count: c.count,
        href: `/universe?node=${encodeURIComponent(c.key)}`,
      })),
    );

  const [entities, dictionary, concepts] = await Promise.all([
    withTimeout(entityPromise, PER_SOURCE_TIMEOUT_MS, [], "entities"),
    withTimeout(dictionaryPromise, PER_SOURCE_TIMEOUT_MS, [], "dictionary"),
    withTimeout(conceptsPromise, PER_SOURCE_TIMEOUT_MS, [], "concepts"),
  ]);

  return { entities, dictionary, concepts };
}
