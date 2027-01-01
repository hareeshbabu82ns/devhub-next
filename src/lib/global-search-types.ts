/**
 * Shapes shared by the search endpoint and the pages that call it. Kept apart
 * from ./global-search, which talks to the database and must stay on the server.
 */

export type GlobalSearchEntityHit = {
  id: string;
  type: string;
  typeLabel: string;
  title: string;
  subtitle: string;
  bookmarked: boolean;
  href: string;
  readHref: string | null;
};

export type GlobalSearchDictionaryHit = {
  id: string;
  word: string;
  origin: string;
  description: string;
  href: string;
};

export type GlobalSearchConceptHit = {
  id: string;
  key: string;
  kind: string;
  label: string;
  original: string;
  en: string;
  count: number;
  href: string;
};

export type GlobalSearchResults = {
  entities: GlobalSearchEntityHit[];
  dictionary: GlobalSearchDictionaryHit[];
  concepts: GlobalSearchConceptHit[];
};

export const EMPTY_GLOBAL_SEARCH_RESULTS: GlobalSearchResults = {
  entities: [],
  dictionary: [],
  concepts: [],
};
