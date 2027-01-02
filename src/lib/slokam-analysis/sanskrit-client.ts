import type {
  Dhatu,
  LanguageTag,
  SanscriptDictionary,
  SanscriptDictionaryResults,
  SentenceParseResult,
  SplitPair,
  TransliterationScheme,
} from "@/types/sanscript";

const SANSCRIPT_UTILS_URL = process.env.SANSCRIPT_UTILS_URL;

export type GraphQLRequestOptions = {
  timeoutMs?: number;
  signal?: AbortSignal;
};

/** Combines an optional caller AbortSignal with a hard timeout. */
function buildSignal(options: GraphQLRequestOptions = {}): AbortSignal {
  const timeout = AbortSignal.timeout(options.timeoutMs ?? 15_000);
  if (!options.signal) return timeout;
  return AbortSignal.any([options.signal, timeout]);
}

/**
 * Shared GraphQL transport for `sanscript-utils` with timeout and AbortSignal
 * support (used by both streaming route handlers and Server Actions).
 */
export async function fetchSanskritGraphQL<T>(
  query: string,
  variables: Record<string, unknown> = {},
  options: GraphQLRequestOptions = {},
): Promise<T> {
  if (!SANSCRIPT_UTILS_URL) {
    throw new Error("SANSCRIPT_UTILS_URL environment variable is not defined");
  }

  const response = await fetch(SANSCRIPT_UTILS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
    next: { revalidate: 3600 },
    signal: buildSignal(options),
  });

  if (!response.ok) {
    throw new Error(`HTTP error! Status: ${response.status}`);
  }

  const result = (await response.json()) as {
    data?: T;
    errors?: Array<{ message: string }>;
  };
  if (result.errors?.length) {
    throw new Error(
      `GraphQL error: ${result.errors.map((e) => e.message).join(", ")}`,
    );
  }
  return result.data as T;
}

const PARSE_TAG_FIELDS = `
  index
  pada
  root
  tags
`;

export async function querySandhiSplits(
  params: {
    text: string;
    schemeFrom: TransliterationScheme;
    schemeTo: TransliterationScheme;
    limit?: number;
  },
  options?: GraphQLRequestOptions,
): Promise<string[][]> {
  const data = await fetchSanskritGraphQL<{ splits: string[][] }>(
    `query SandhiSplits($text: String!, $schemeFrom: SanscriptScheme!, $schemeTo: SanscriptScheme!, $limit: Int) {
      splits(text: $text, schemeFrom: $schemeFrom, schemeTo: $schemeTo, limit: $limit)
    }`,
    { ...params, limit: params.limit ?? 5 },
    { timeoutMs: 15_000, ...options },
  );
  return data.splits ?? [];
}

export async function querySplitPairs(
  params: {
    text: string;
    schemeFrom: TransliterationScheme;
    schemeTo: TransliterationScheme;
    validOnly?: boolean;
  },
  options?: GraphQLRequestOptions,
): Promise<SplitPair[]> {
  const data = await fetchSanskritGraphQL<{ splitPairs: SplitPair[] }>(
    `query SplitPairs($text: String!, $schemeFrom: SanscriptScheme!, $schemeTo: SanscriptScheme!, $validOnly: Boolean) {
      splitPairs(text: $text, schemeFrom: $schemeFrom, schemeTo: $schemeTo, validOnly: $validOnly) {
        left
        right
        valid
      }
    }`,
    { ...params, validOnly: params.validOnly ?? true },
    { timeoutMs: 12_000, ...options },
  );
  return data.splitPairs ?? [];
}

export async function querySandhiJoins(
  params: {
    words: string[];
    schemeFrom: TransliterationScheme;
    schemeTo: TransliterationScheme;
  },
  options?: GraphQLRequestOptions,
): Promise<string[]> {
  const data = await fetchSanskritGraphQL<{ joins: string[] }>(
    `query SandhiJoins($words: [String!]!, $schemeFrom: SanscriptScheme!, $schemeTo: SanscriptScheme!) {
      joins(words: $words, schemeFrom: $schemeFrom, schemeTo: $schemeTo)
    }`,
    params,
    { timeoutMs: 12_000, ...options },
  );
  return data.joins ?? [];
}

export async function queryLanguageTags(
  params: {
    text: string;
    schemeFrom: TransliterationScheme;
    schemeTo: TransliterationScheme;
  },
  options?: GraphQLRequestOptions,
): Promise<LanguageTag[]> {
  const data = await fetchSanskritGraphQL<{ tags: LanguageTag[] }>(
    `query LanguageTags($text: String!, $schemeFrom: SanscriptScheme!, $schemeTo: SanscriptScheme!) {
      tags(text: $text, schemeFrom: $schemeFrom, schemeTo: $schemeTo, lexicon: COMBINED) {
        form
        word
        tags
      }
    }`,
    params,
    { timeoutMs: 12_000, ...options },
  );
  return data.tags ?? [];
}

export async function queryDhatus(
  params: {
    dhatu: string;
    schemeFrom: TransliterationScheme;
    schemeTo: TransliterationScheme;
  },
  options?: GraphQLRequestOptions,
): Promise<Dhatu[]> {
  const data = await fetchSanskritGraphQL<{ dhatus: Dhatu[] }>(
    `query Dhatus($dhatu: String!, $schemeFrom: SanscriptScheme!, $schemeTo: SanscriptScheme!) {
      dhatus(dhatu: $dhatu, schemeFrom: $schemeFrom, schemeTo: $schemeTo) {
        dhatu
        mulaDhatu
        artha
        gana
        karmakatva
        sakarmaka
        dvikarmaka
        ittva
        pada
        rupa
      }
    }`,
    params,
    { timeoutMs: 10_000, ...options },
  );
  return data.dhatus ?? [];
}

export async function queryServiceDictionary(
  params: {
    search: string;
    searchScheme: TransliterationScheme;
    outputScheme: TransliterationScheme;
    origin?: SanscriptDictionary[];
    limit?: number;
  },
  options?: GraphQLRequestOptions,
): Promise<SanscriptDictionaryResults> {
  const searchWith = {
    search: params.search,
    searchScheme: params.searchScheme,
    outputScheme: params.outputScheme,
    origin: params.origin?.length ? params.origin : undefined,
    searchOnlyKeys: true,
    startsWith: false,
    limit: params.limit ?? 3,
    offset: 0,
  };
  const data = await fetchSanskritGraphQL<{
    dictionarySearch: SanscriptDictionaryResults;
  }>(
    `query DictSearch($searchWith: DictionarySearchInput!) {
      dictionarySearch(searchWith: $searchWith) {
        total
        results { id key description origin }
      }
    }`,
    { searchWith },
    { timeoutMs: 12_000, ...options },
  );
  return {
    total: data.dictionarySearch?.total ?? 0,
    results: data.dictionarySearch?.results ?? [],
  };
}

export async function queryPreSegmentedParse(
  params: {
    text: string;
    schemeFrom: TransliterationScheme;
    schemeTo: TransliterationScheme;
  },
  options?: GraphQLRequestOptions,
): Promise<SentenceParseResult | null> {
  // Compact query: omits heavy analysisSplitDot/Graphviz to keep payloads small.
  const data = await fetchSanskritGraphQL<{ parse: SentenceParseResult[] }>(
    `query ParsePreSeg($text: String!, $schemeFrom: SanscriptScheme!, $schemeTo: SanscriptScheme!) {
      parse(
        text: $text
        schemeFrom: $schemeFrom
        schemeTo: $schemeTo
        preSegmented: true
        limit: 1
        parseLimit: 1
      ) {
        split
        status
        analysis {
          cost
          graph {
            node { ${PARSE_TAG_FIELDS} }
            predecessor { ${PARSE_TAG_FIELDS} }
            relation: sambandha
          }
        }
      }
    }`,
    params,
    { timeoutMs: 25_000, ...options },
  );
  return data.parse?.[0] ?? null;
}
