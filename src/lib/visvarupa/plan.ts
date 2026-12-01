/**
 * Turns one Tradition Pack into what this app's graph stores, without
 * writing anything: the summary the scraper UI lists, and the import plan
 * (dry run) that the importer then writes verbatim.
 */
import { conceptSlug, type ConceptKind, type MentionRelation } from "@/lib/ai/rag/text";
import { LocusResolver, SAHITYA_MAPPINGS, type AlignmentReport, type ResolveMethod } from "./align";
import {
  DEFAULT_SKIPPED_KINDS,
  DEFAULT_SKIPPED_PREDS,
  humanPred,
  isLocus,
  parseLocus,
  predInfo,
  toConceptKind,
  type PredFamily,
} from "./ontology";
import {
  corpusFiles,
  englishSources,
  glossKeys,
  iterEdges,
  iterNodes,
  listPackSlugs,
  readAliases,
  readHubs,
  readKarmaChains,
  readLinks,
  readManifest,
  readPaths,
  readSegments,
  readSpine,
  visvarupaRevision,
} from "./reader";
import type { VvManifest, VvNode, VvStatus } from "./types";

/* ------------------------------------------------------------------ */
/* Summary                                                             */
/* ------------------------------------------------------------------ */

export type PackSummary = {
  slug: string;
  packId: string;
  title: string;
  titleSa: string;
  /** reading order and accent colour from the manifest's ui block */
  order: number;
  accent: string | null;
  thesis: string;
  licence: { graph?: string; text?: string };
  sources: { id: string; title: string; licence?: string; redistribute?: boolean; role?: string; url?: string }[];
  corpora: {
    id: string;
    title: string;
    levels: string[];
    units: number;
    verses: number;
    files: number;
    /** the Sahitya work this corpus is the same text as */
    sahityaWork: string | null;
  }[];
  english: string[];
  gloss: string[];
  nodes: number;
  kinds: Record<string, number>;
  edges: number;
  preds: Record<string, number>;
  families: Record<string, number>;
  /** edges by endpoint shape: verse→entity, entity→verse, entity→entity, verse→verse */
  shapes: { verseEntity: number; entityVerse: number; entityEntity: number; verseVerse: number };
  /** corpora the edges cite (locus prefixes) → number of distinct loci */
  citedCorpora: Record<string, number>;
  extras: { segments: number; karmaChains: number; paths: number; aliases: number };
  revision: string | null;
};

const shapeOf = (s: string, t: string) =>
  isLocus(s) ? (isLocus(t) ? "verseVerse" : "verseEntity") : isLocus(t) ? "entityVerse" : "entityEntity";

const summaryCache = new Map<string, PackSummary>();

export async function summarizePack(slug: string): Promise<PackSummary> {
  const revision = visvarupaRevision();
  const cacheKey = `${slug}@${revision}`;
  const cached = summaryCache.get(cacheKey);
  if (cached) return cached;

  const m = readManifest(slug);
  if (!m) throw new Error(`No pack "${slug}" in data/visvarupa/packs`);
  const kinds: Record<string, number> = {};
  let nodes = 0;
  for await (const n of iterNodes(slug)) {
    kinds[n.kind] = (kinds[n.kind] ?? 0) + 1;
    nodes++;
  }
  const preds: Record<string, number> = {};
  const families: Record<string, number> = {};
  const shapes = { verseEntity: 0, entityVerse: 0, entityEntity: 0, verseVerse: 0 };
  const loci = new Map<string, Set<string>>();
  let edges = 0;
  for await (const e of iterEdges(slug)) {
    edges++;
    preds[e.p] = (preds[e.p] ?? 0) + 1;
    const fam = predInfo(e.p).family;
    families[fam] = (families[fam] ?? 0) + 1;
    shapes[shapeOf(e.s, e.t)]++;
    for (const p of e.prov) {
      const pl = p.locus ? parseLocus(p.locus) : null;
      if (!pl) continue;
      if (!loci.has(pl.corpus)) loci.set(pl.corpus, new Set());
      loci.get(pl.corpus)!.add(p.locus!);
    }
  }
  const corpora = (m.corpora ?? []).map((c) => {
    const spine = readSpine(slug, c.id);
    const verses = (spine?.units ?? []).reduce((n, u) => n + (u.verses?.length ?? u.n ?? 0), 0);
    return {
      id: c.id,
      title: c.title,
      levels: c.levels,
      units: spine?.units.length ?? 0,
      verses,
      files: corpusFiles(slug, c.id).length,
      sahityaWork: SAHITYA_MAPPINGS.find((x) => x.corpus === c.id)?.work ?? null,
    };
  });
  const paths = readPaths(slug);
  const summary: PackSummary = {
    slug,
    packId: m.id,
    title: titleOf(m),
    titleSa: titleSaOf(m),
    order: typeof m.ui?.order === "number" ? m.ui.order : 99,
    accent: m.ui?.accent ?? null,
    thesis: String(m.thesis ?? ""),
    licence: m.licence ?? {},
    sources: (m.sources ?? []).map((s) => ({
      id: s.id,
      title: s.title,
      licence: s.licence,
      redistribute: s.redistribute,
      role: s.role,
      url: s.url?.startsWith("http") ? s.url : undefined,
    })),
    corpora,
    english: englishSources(slug),
    gloss: glossKeys(slug),
    nodes,
    kinds,
    edges,
    preds,
    families,
    shapes,
    citedCorpora: Object.fromEntries([...loci].map(([k, v]) => [k, v.size])),
    extras: {
      segments: readSegments(slug).length,
      karmaChains: readKarmaChains(slug).length,
      paths: (paths?.chains ?? paths?.paths ?? []).length,
      aliases: readAliases(slug).length,
    },
    revision,
  };
  summaryCache.set(cacheKey, summary);
  return summary;
}

export const titleOf = (m: VvManifest) =>
  (typeof m.title === "string" ? m.title : m.title?.en) ?? m.corpora?.[0]?.title ?? m.slug;

/** The pack's name in Devanāgarī, when the manifest gives one. */
export const titleSaOf = (m: VvManifest) => (typeof m.title === "object" ? m.title?.sa ?? "" : "");

export async function summarizeAll(): Promise<PackSummary[]> {
  const out: PackSummary[] = [];
  for (const slug of listPackSlugs()) out.push(await summarizePack(slug));
  return out.sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));
}

/* ------------------------------------------------------------------ */
/* Options                                                             */
/* ------------------------------------------------------------------ */

export type ImportStages = {
  /** build Entities (root → sections → verses) from the pack's own corpus, for texts the library does not have */
  text: boolean;
  /** RagConcepts from the pack's nodes */
  concepts: boolean;
  /** verse → entity edges as RagChunk mentions */
  mentions: boolean;
  /** entity → entity edges as RagRelations */
  relations: boolean;
};

export type ImportOptions = {
  pack: string;
  stages: ImportStages;
  /** Viśvarūpa kinds to bring in (default: all but metres and ascriptions) */
  kinds?: string[];
  /** predicates to bring in (default: all but CO_OCCURS_WITH, HAS_CHANDAS, HAS_DEVATA_ASCRIPTION) */
  preds?: string[];
  /** edges below this confidence are left out (edges without one are kept) */
  minConf?: number;
  /** edge statuses to keep (default: all) */
  statuses?: VvStatus[];
  /** edge layers to keep: causal, structural, curated, "" for none (default: all) */
  layers?: string[];
  /** corpora to build as Entities when `stages.text` is on (default: every corpus without a Sahitya work) */
  textCorpora?: string[];
  /** parent entity of the built text (default: none, a new root) */
  textParentId?: string | null;
  /** entity type of the built root, its sections and its verses */
  textTypes?: { root?: string; section?: string; verse?: string };
};

export const SOURCE_PREFIX = "visvarupa";
export const sourceTag = (packId: string) => `${SOURCE_PREFIX}:${packId}`;

/** Root entity type for the text built from each pack (the user can change it). */
export const PACK_ROOT_TYPES: Record<string, string> = {
  vedas: "OTHERS",
  upanishads: "OTHERS",
  "yoga-sutras": "OTHERS",
  "ashtavakra-gita": "KAVYAM",
  "devi-mahatmya": "STHOTRAM",
  "kashmiri-shaivism": "OTHERS",
  "bhagavad-gita": "OTHERS",
  ramayana: "ITIHASAM",
  mahabharata: "ITIHASAM",
};

export function defaultOptions(summary: PackSummary): ImportOptions {
  return {
    pack: summary.slug,
    stages: {
      text: summary.corpora.some((c) => !c.sahityaWork && c.verses > 0),
      concepts: true,
      mentions: true,
      relations: true,
    },
    kinds: Object.keys(summary.kinds).filter((k) => !DEFAULT_SKIPPED_KINDS.includes(k)),
    preds: Object.keys(summary.preds).filter((p) => !DEFAULT_SKIPPED_PREDS.includes(p)),
    minConf: 0,
    textCorpora: summary.corpora.filter((c) => !c.sahityaWork && c.verses > 0).map((c) => c.id),
    textTypes: { root: PACK_ROOT_TYPES[summary.slug] ?? "OTHERS", section: "ADHYAAYAM", verse: "SLOKAM" },
  };
}

/* ------------------------------------------------------------------ */
/* Plan                                                                */
/* ------------------------------------------------------------------ */

export type PreparedConcept = {
  key: string;
  kind: ConceptKind;
  label: string;
  original: string;
  description: string;
  en: string | null;
  /** Viśvarūpa kind: person, boon, dilemma… */
  class: string;
  aliases: string[];
  props: { vvIds: string[]; vvClass?: string | null; mentions?: number; chapters?: number };
};

export type PreparedMention = {
  locus: string;
  quote: string | null;
  key: string;
  rel: MentionRelation;
  pred: string;
  why: string | null;
};

export type PreparedRelation = {
  from: string;
  to: string;
  label: string;
  why: string | null;
  pred: string;
  family: PredFamily;
  basis: string;
  conf: number | null;
  status: string | null;
  layer: string | null;
  quote: string | null;
  /** the edge's verse addresses with their quotes, in order */
  prov: { locus: string; quote: string | null }[];
};

export type LocusStat = {
  corpus: string;
  /** how loci of this corpus reach an entity */
  route: "sahitya" | "text" | "none";
  work?: string;
  loci: number;
  resolved: number;
  methods: Partial<Record<ResolveMethod, number>>;
  unmatched: number;
  sampleUnmatched: string[];
};

export type ImportPlan = {
  pack: string;
  packId: string;
  title: string;
  source: string;
  options: ImportOptions;
  revision: string | null;
  concepts: number;
  /** concept keys that two different nodes of the pack fell onto, given distinct keys instead */
  renamed: { id: string; key: string }[];
  mentions: number;
  relations: number;
  skipped: {
    kind: number;
    pred: number;
    conf: number;
    status: number;
    layer: number;
    /** edge whose node was left out or is not in the pack */
    endpoint: number;
    /** verse → verse links: shown by the Canon view, not stored in MongoDB */
    verseVerse: number;
  };
  byPred: Record<string, number>;
  byKind: Record<string, number>;
  loci: LocusStat[];
  alignment: AlignmentReport[];
  text: { corpus: string; title: string; verses: number; sahityaWork: string | null; build: boolean }[];
  sampleConcepts: PreparedConcept[];
  sampleRelations: PreparedRelation[];
};

export type Prepared = {
  plan: ImportPlan;
  concepts: PreparedConcept[];
  mentions: PreparedMention[];
  relations: PreparedRelation[];
  resolvers: Map<string, LocusResolver>;
  /** corpus → how its loci are routed */
  routes: Map<string, LocusStat["route"]>;
};

/**
 * Concept key of a node: "<our kind>:<slug of its name>", the same key the
 * AI extractor uses, so Viśvarūpa's Arjuna and the model's Arjuna are one
 * concept. A cross-text hub (SAME_AS / INSTANCE_OF) gives the shared name.
 */
function makeKeyer() {
  const used = new Map<string, string>(); // key → node id
  const renamed: { id: string; key: string }[] = [];
  const keyFor = (node: VvNode, hubLabel?: string) => {
    const kind = toConceptKind(node.kind);
    const base = `${kind}:${conceptSlug(hubLabel ?? node.label) || conceptSlug(node.id.split("/").pop() ?? node.id)}`;
    const owner = used.get(base);
    if (!owner || owner === node.id) {
      used.set(base, node.id);
      return base;
    }
    // two different nodes of this pack share a name (two Bhīmas): keep them apart
    const tail = conceptSlug((node.id.split("/").pop() ?? node.id).replace(/[-_]/g, " "));
    let key = `${kind}:${tail}`;
    for (let i = 2; used.has(key) && used.get(key) !== node.id; i++) key = `${kind}:${tail}-${i}`;
    used.set(key, node.id);
    renamed.push({ id: node.id, key });
    return key;
  };
  return { keyFor, renamed };
}

const SAMPLE_UNMATCHED = 6;

export async function prepareImport(input: ImportOptions): Promise<Prepared> {
  const summary = await summarizePack(input.pack);
  const options: ImportOptions = { ...defaultOptions(summary), ...input, stages: { ...defaultOptions(summary).stages, ...input.stages } };
  const m = readManifest(options.pack)!;
  const source = sourceTag(m.id);
  const kinds = new Set(options.kinds ?? []);
  const preds = new Set(options.preds ?? []);
  const statuses = options.statuses?.length ? new Set<string>(options.statuses) : null;
  const layers = options.layers?.length ? new Set(options.layers) : null;
  const minConf = options.minConf ?? 0;

  // cross-text hub names
  const hubLabel = new Map(readHubs().map((h) => [h.id, h.label]));
  const nodeHub = new Map<string, string>();
  for (const l of readLinks()) {
    if ((l.p === "SAME_AS" || l.p === "INSTANCE_OF") && hubLabel.has(l.t)) nodeHub.set(l.s, hubLabel.get(l.t)!);
  }
  const aliases = new Map(readAliases(options.pack).map((a) => [a.id, a.aliases ?? []]));

  // ── concepts
  const { keyFor, renamed } = makeKeyer();
  const idToKey = new Map<string, string>();
  const concepts = new Map<string, PreparedConcept>();
  const byKind: Record<string, number> = {};
  const skipped = { kind: 0, pred: 0, conf: 0, status: 0, layer: 0, endpoint: 0, verseVerse: 0 };
  for await (const n of iterNodes(options.pack)) {
    if (!kinds.has(n.kind)) {
      skipped.kind++;
      continue;
    }
    const key = keyFor(n, nodeHub.get(n.id));
    idToKey.set(n.id, key);
    const props = (n.props ?? {}) as Record<string, unknown>;
    const prev = concepts.get(key);
    const names = (aliases.get(n.id) ?? [])
      .filter((a) => !a.ambiguous)
      .map((a) => a.a)
      .filter((a) => a && a !== n.label);
    if (prev) {
      prev.props.vvIds.push(n.id);
      prev.aliases = [...new Set([...prev.aliases, ...names])].slice(0, 24);
      if (!prev.description && n.desc) prev.description = n.desc;
      continue;
    }
    byKind[n.kind] = (byKind[n.kind] ?? 0) + 1;
    concepts.set(key, {
      key,
      kind: toConceptKind(n.kind),
      label: n.label,
      original: n.sa ?? "",
      description: n.desc ?? "",
      en: n.en ?? (typeof props.english === "string" && props.english !== n.label ? props.english : null),
      class: n.kind,
      aliases: [...new Set(names)].slice(0, 24),
      props: {
        vvIds: [n.id],
        vvClass: n.class ?? null,
        mentions: typeof props.mentions === "number" ? props.mentions : undefined,
        chapters: typeof props.chapters === "number" ? props.chapters : undefined,
      },
    });
  }

  // ── edges
  const mentions: PreparedMention[] = [];
  const relations: PreparedRelation[] = [];
  const byPred: Record<string, number> = {};
  for await (const e of iterEdges(options.pack)) {
    if (!preds.has(e.p)) {
      skipped.pred++;
      continue;
    }
    if (e.conf != null && e.conf < minConf) {
      skipped.conf++;
      continue;
    }
    if (statuses && !statuses.has(e.status ?? "auto")) {
      skipped.status++;
      continue;
    }
    if (layers && !layers.has(String(e.props?.layer ?? ""))) {
      skipped.layer++;
      continue;
    }
    const info = predInfo(e.p);
    const shape = shapeOf(e.s, e.t);
    const firstQuote = e.prov.find((p) => p.quote)?.quote ?? null;
    if (shape === "verseVerse") {
      skipped.verseVerse++;
      continue;
    }
    if (shape === "verseEntity" || shape === "entityVerse") {
      const [locus, node] = shape === "verseEntity" ? [e.s, e.t] : [e.t, e.s];
      const key = idToKey.get(node);
      if (!key) {
        skipped.endpoint++;
        continue;
      }
      const quote = e.prov.find((p) => p.locus === locus)?.quote ?? firstQuote;
      mentions.push({
        locus,
        quote,
        key,
        rel: info.mention ?? "MENTIONS",
        pred: e.p,
        why: e.why ?? null,
      });
      byPred[e.p] = (byPred[e.p] ?? 0) + 1;
      continue;
    }
    const from = idToKey.get(e.s);
    const to = idToKey.get(e.t);
    if (!from || !to || from === to) {
      skipped.endpoint++;
      continue;
    }
    const prov = e.prov
      .filter((p) => p.locus && isLocus(p.locus))
      .map((p) => ({ locus: p.locus!, quote: p.quote ?? null }));
    relations.push({
      from,
      to,
      label: humanPred(e.p),
      why: e.why ?? null,
      pred: e.p,
      family: info.family,
      basis: e.basis,
      conf: e.conf ?? null,
      status: e.status ?? null,
      layer: (e.props?.layer as string | undefined) ?? null,
      quote: firstQuote,
      prov,
    });
    byPred[e.p] = (byPred[e.p] ?? 0) + 1;
  }

  // ── where the loci lead
  const textCorpora = new Set(options.stages.text ? options.textCorpora ?? [] : []);
  const cited = new Map<string, { locus: string; quote: string | null }[]>();
  const cite = (locus: string, quote: string | null) => {
    const pl = parseLocus(locus);
    if (!pl) return;
    if (!cited.has(pl.corpus)) cited.set(pl.corpus, []);
    cited.get(pl.corpus)!.push({ locus, quote });
  };
  if (options.stages.mentions) for (const x of mentions) cite(x.locus, x.quote);
  if (options.stages.relations) for (const r of relations) for (const p of r.prov) cite(p.locus, p.quote);

  const resolvers = new Map<string, LocusResolver>();
  const routes = new Map<string, LocusStat["route"]>();
  const loci: LocusStat[] = [];
  const alignment: AlignmentReport[] = [];
  for (const [corpus, refs] of [...cited].sort()) {
    const mapping = SAHITYA_MAPPINGS.find((x) => x.corpus === corpus);
    const distinct = new Map<string, string | null>();
    for (const r of refs) if (!distinct.has(r.locus) || (!distinct.get(r.locus) && r.quote)) distinct.set(r.locus, r.quote);
    const stat: LocusStat = { corpus, route: "none", loci: distinct.size, resolved: 0, methods: {}, unmatched: 0, sampleUnmatched: [] };
    if (mapping) {
      const resolver = await LocusResolver.create(options.pack, mapping);
      resolvers.set(corpus, resolver);
      alignment.push(resolver.report);
      stat.route = "sahitya";
      stat.work = mapping.work;
      for (const [locus, quote] of distinct) {
        const r = resolver.resolve(locus, quote);
        if (r) {
          stat.resolved++;
          stat.methods[r.method] = (stat.methods[r.method] ?? 0) + 1;
        } else {
          stat.unmatched++;
          if (stat.sampleUnmatched.length < SAMPLE_UNMATCHED) stat.sampleUnmatched.push(locus);
        }
      }
    } else if (textCorpora.has(corpus)) {
      stat.route = "text";
      stat.resolved = distinct.size;
    } else {
      stat.unmatched = distinct.size;
      stat.sampleUnmatched = [...distinct.keys()].slice(0, SAMPLE_UNMATCHED);
    }
    routes.set(corpus, stat.route);
    loci.push(stat);
  }

  const conceptList = [...concepts.values()];
  const plan: ImportPlan = {
    pack: options.pack,
    packId: m.id,
    title: titleOf(m),
    source,
    options,
    revision: summary.revision,
    concepts: options.stages.concepts ? conceptList.length : 0,
    renamed,
    mentions: options.stages.mentions ? mentions.length : 0,
    relations: options.stages.relations ? relations.length : 0,
    skipped,
    byPred,
    byKind,
    loci,
    alignment,
    text: summary.corpora.map((c) => ({
      corpus: c.id,
      title: c.title,
      verses: c.verses,
      sahityaWork: c.sahityaWork,
      build: textCorpora.has(c.id),
    })),
    sampleConcepts: conceptList.slice(0, 8),
    sampleRelations: relations.filter((r) => r.family !== "structural").slice(0, 8),
  };
  return { plan, concepts: conceptList, mentions, relations, resolvers, routes };
}

/** The dry run: what an import with these options would write. Reads files only. */
export async function planImport(options: ImportOptions): Promise<ImportPlan> {
  return (await prepareImport(options)).plan;
}
