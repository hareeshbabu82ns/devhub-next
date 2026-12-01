/**
 * Shapes of a Viśvarūpa Tradition Pack (github.com/HimanshuMohanty-Git24/visvarupa,
 * contract `visvarupa.pack/1`), as its JSON schemas (schemas/*.schema.json)
 * define them. Graph data is CC BY 4.0; each source text keeps its own licence
 * (manifest.sources[].licence / redistribute).
 */

/** Where a claim comes from: a verse address (`mbh:5.186.11`), optionally a range end and a verbatim quote. */
export type VvProv = {
  by?: string | null;
  cite?: string | null;
  locus?: string | null;
  quote?: string | null;
  run?: string | null;
  src?: string | null;
  to?: string | null;
};

/** How a node or edge is justified. */
export type VvBasis = "text" | "commentary" | "editorial" | "derived" | "adapter";
export type VvStatus = "auto" | "review" | "approved";

export type VvNode = {
  id: string; // "<pack>:<kind>/<slug>"
  kind: string;
  label: string;
  basis: VvBasis;
  class?: string | null;
  desc?: string | null;
  en?: string | null;
  sa?: string | null;
  props?: Record<string, unknown>;
  prov?: VvProv[];
  quality?: Record<string, string>;
  status?: VvStatus;
};

export type VvEdge = {
  s: string; // node id or locus
  p: string; // predicate, e.g. FATHER_OF
  t: string; // node id or locus
  basis: VvBasis;
  prov: VvProv[];
  conf?: number | null;
  props?: Record<string, unknown> & { layer?: string };
  status?: VvStatus;
  why?: string | null;
};

/** One verse of a corpus (corpus/<id>/<unit>.jsonl). */
export type VvPassage = {
  locus: string;
  dev?: string | null; // Devanāgarī
  sa?: string | null; // IAST
  en?: string | null;
  meter?: string | null;
  speaker?: string | null; // node id
  gloss?: Record<string, unknown> | null;
  props?: Record<string, unknown>;
  quality?: Record<string, string>;
};

/** One verse of an English overlay (english/<source-key>/<corpus>.jsonl). */
export type VvEnglishLine = {
  locus: string;
  en: string;
  src: string;
  span?: [string, string] | null;
};

/** Chapter-level English (gloss/<key>/<book>.jsonl), used by the itihāsas. */
export type VvGlossChapter = {
  ref: string;
  src: string;
  text: string;
  aligned?: Record<string, string[]>;
  quality?: string;
  section?: number;
  sarga?: string;
};

/** A speech frame: who speaks to whom over a run of verses, nested by depth. */
export type VvSegment = {
  id: string;
  corpus: string;
  from: string;
  to: string;
  depth?: number;
  parent?: string | null;
  speaker?: string | null;
  speaker_raw?: string | null;
  addressee?: string | null;
};

export type VvSpineUnit = {
  path: string; // "1.2", "katha.1.1"
  n?: number | null; // verse count when verses are 1..n
  name?: string | null;
  verses?: string[] | null; // explicit verse numbers ("0", "1", …)
};

export type VvSection = {
  name: string;
  from: string;
  to: string;
  kind?: string;
  note?: string | null;
  slug?: string | null;
};

export type VvSpine = {
  corpus: string;
  levels: string[];
  units: VvSpineUnit[];
  books?: Record<string, string>;
  sections?: VvSection[];
};

export type VvSource = {
  id: string;
  title: string;
  lang?: string;
  licence?: string;
  redistribute?: boolean;
  role?: string;
  url?: string;
  author?: string;
  notes?: string;
};

export type VvCorpusRef = {
  id: string;
  title: string;
  edition?: string;
  levels: string[];
  passages: string;
  structure: string;
  sources?: string[];
};

export type VvManifest = {
  contract: string;
  id: string; // short pack id used in node ids ("mbh", "gita")
  slug: string; // folder name ("mahabharata")
  title?: string | { en?: string; iast?: string; sa?: string };
  thesis?: string;
  corpora?: VvCorpusRef[];
  sources?: VvSource[];
  licence?: { graph?: string; text?: string };
  coverage?: Record<string, string>;
  ui?: {
    accent?: string;
    accent_light?: string;
    order?: number;
    short?: string;
    featured?: string[];
    default_view?: string;
    [k: string]: unknown;
  };
  [k: string]: unknown;
};

/** A cause-and-effect chain (karma_chains.json). */
export type VvKarmaLink = {
  from: string;
  to: string;
  p: string;
  locus?: string;
  quote?: string;
  causal?: string;
  status?: string;
};
export type VvKarmaChain = {
  id: string;
  books?: string[];
  length?: number;
  explicit_ratio?: number;
  links: VvKarmaLink[];
  title?: string;
  summary?: string;
};

/** A curated ladder of states or teachings (paths.json). */
export type VvPath = {
  id: string;
  steps: string[];
  summary?: string;
  title?: string;
  loci?: string[];
  [k: string]: unknown;
};

export type VvHub = {
  id: string; // "canon:concept/abhasa"
  kind: string;
  label: string;
  keys?: string[];
  origin?: string;
  packs: string[];
};

export type VvLink = VvEdge & { kind?: string; method?: string; cite?: string };

export type VvAlias = {
  a: string;
  lang?: string;
  t?: string;
  scope?: string;
  tradition?: "text" | "later";
  ambiguous?: boolean;
  note?: string | null;
  w?: number | null;
};
export type VvAliasEntity = {
  id: string;
  kind: string;
  label: string;
  class?: string | null;
  en?: string | null;
  sa?: string | null;
  note?: string | null;
  aliases?: VvAlias[];
};
