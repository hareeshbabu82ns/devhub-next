/**
 * The Canon view (/universe/canon): Viśvarūpa's packs read straight from the
 * local clone, nothing imported. Server only; every pack is indexed in memory
 * on first use (the largest, the Vedas and the Mahābhārata, take ~1–2 s).
 *
 * Verses the pack does not ship (the Mahābhārata: BORI text is not
 * redistributable) are shown from this library's own Sanskrit Sahitya data
 * when the numbering has been checked (align.ts).
 */
import { mappingFor, sahityaKey, sahityaVerses } from "./align";
import { FAMILY_LABEL, humanPred, isLocus, parseLocus, predInfo, type PredFamily } from "./ontology";
import { summarizeAll, titleOf, titleSaOf, type PackSummary } from "./plan";
import {
  hasVisvarupaData,
  iterEdges,
  iterNodes,
  listPackSlugs,
  readAliases,
  readEnglish,
  readGloss,
  readHubs,
  readKarmaChains,
  readLinks,
  readManifest,
  readPassages,
  readPaths,
  readSegments,
  readSpine,
  glossKeys,
  visvarupaRevision,
} from "./reader";
import type { VvEdge, VvHub, VvManifest, VvNode, VvSegment, VvSpine } from "./types";

type PackIndex = {
  slug: string;
  manifest: VvManifest;
  nodes: Map<string, VvNode>;
  edges: VvEdge[];
  /** node id → edge indexes (either end) */
  byNode: Map<string, number[]>;
  /** locus → edge indexes (an end or a prov locus) */
  byLocus: Map<string, number[]>;
  /** node id → number of verses that cite it */
  weight: Map<string, number>;
  spines: Map<string, VvSpine>;
  segments: VvSegment[];
};

const indexes = new Map<string, Promise<PackIndex>>();
let indexedRevision: string | null | undefined;

const push = <K, V>(m: Map<K, V[]>, k: K, v: V) => {
  const list = m.get(k);
  if (list) list.push(v);
  else m.set(k, [v]);
};

async function buildIndex(slug: string): Promise<PackIndex> {
  const manifest = readManifest(slug);
  if (!manifest) throw new Error(`No pack ${slug}`);
  const nodes = new Map<string, VvNode>();
  for await (const n of iterNodes(slug)) if (!nodes.has(n.id)) nodes.set(n.id, n);
  const edges: VvEdge[] = [];
  const byNode = new Map<string, number[]>();
  const byLocus = new Map<string, number[]>();
  const weight = new Map<string, number>();
  for await (const e of iterEdges(slug)) {
    const i = edges.length;
    edges.push({ s: e.s, p: e.p, t: e.t, basis: e.basis, prov: e.prov, conf: e.conf, status: e.status, why: e.why, props: e.props });
    const loci = new Set<string>();
    for (const end of [e.s, e.t]) {
      if (isLocus(end)) loci.add(end);
      else push(byNode, end, i);
    }
    for (const p of e.prov) if (p.locus) loci.add(p.locus);
    for (const l of loci) push(byLocus, l, i);
    if (isLocus(e.s) !== isLocus(e.t)) {
      const node = isLocus(e.s) ? e.t : e.s;
      weight.set(node, (weight.get(node) ?? 0) + 1);
    }
  }
  const spines = new Map<string, VvSpine>();
  for (const c of manifest.corpora ?? []) {
    const s = readSpine(slug, c.id);
    if (s) spines.set(c.id, s);
  }
  return { slug, manifest, nodes, edges, byNode, byLocus, weight, spines, segments: readSegments(slug) };
}

function packIndex(slug: string): Promise<PackIndex> {
  const rev = visvarupaRevision();
  if (rev !== indexedRevision) {
    indexes.clear();
    indexedRevision = rev;
  }
  let p = indexes.get(slug);
  if (!p) {
    p = buildIndex(slug);
    p.catch(() => indexes.delete(slug));
    indexes.set(slug, p);
  }
  return p;
}

/* ------------------------------------------------------------------ */
/* Shapes the pages render                                             */
/* ------------------------------------------------------------------ */

export type CanonNodeRef = { id: string; label: string; kind: string; sa?: string | null };

export type CanonRelation = {
  pred: string;
  label: string;
  family: PredFamily;
  /** the other end: a node or a verse */
  other: CanonNodeRef | { locus: string };
  /** this node is the subject ("Bhīṣma —took the vow→ …") */
  outgoing: boolean;
  why: string | null;
  quote: string | null;
  loci: string[];
  conf: number | null;
  status: string | null;
  basis: string;
};

const refOf = (ix: PackIndex, id: string): CanonNodeRef => {
  const n = ix.nodes.get(id);
  return n ? { id, label: n.label, kind: n.kind, sa: n.sa } : { id, label: id.split("/").pop() ?? id, kind: id.split(":")[1]?.split("/")[0] ?? "other" };
};

function relationOf(ix: PackIndex, e: VvEdge, self: string): CanonRelation {
  const outgoing = e.s === self;
  const otherEnd = outgoing ? e.t : e.s;
  const info = predInfo(e.p);
  return {
    pred: e.p,
    label: info.label,
    family: info.family,
    other: isLocus(otherEnd) ? { locus: otherEnd } : refOf(ix, otherEnd),
    outgoing,
    why: e.why ?? null,
    quote: e.prov.find((p) => p.quote)?.quote ?? null,
    loci: e.prov.map((p) => p.locus).filter((l): l is string => !!l),
    conf: e.conf ?? null,
    status: e.status ?? null,
    basis: e.basis,
  };
}

/* ------------------------------------------------------------------ */
/* Index page: shelf + atlas                                           */
/* ------------------------------------------------------------------ */

export type CanonPack = Pick<
  PackSummary,
  "slug" | "packId" | "title" | "titleSa" | "thesis" | "accent" | "order" | "nodes" | "edges" | "kinds" | "corpora" | "licence"
> & { verses: number; featured: CanonNodeRef[] };

export type AtlasHub = { id: string; label: string; kind: string; packs: string[] };

export type CanonOverview = {
  available: boolean;
  revision: string | null;
  packs: CanonPack[];
  hubs: AtlasHub[];
  totals: { packs: number; verses: number; nodes: number; edges: number; hubs: number; textual: number };
  /** a verse to open the page with */
  epigraph: { locus: string; dev: string; sa: string; en: string; pack: string } | null;
};

export async function canonOverview(): Promise<CanonOverview> {
  if (!hasVisvarupaData())
    return { available: false, revision: null, packs: [], hubs: [], totals: { packs: 0, verses: 0, nodes: 0, edges: 0, hubs: 0, textual: 0 }, epigraph: null };
  const summaries = await summarizeAll();
  const packs: CanonPack[] = [];
  for (const s of summaries) {
    const m = readManifest(s.slug)!;
    const featured = (m.ui?.featured ?? []).map((id) => ({ id, label: id.split("/").pop() ?? id, kind: id.split(":")[1]?.split("/")[0] ?? "concept" }));
    // labels without indexing the whole pack: the alias registry knows them
    const names = new Map(readAliases(s.slug).map((a) => [a.id, a]));
    packs.push({
      slug: s.slug,
      packId: s.packId,
      title: s.title,
      titleSa: s.titleSa,
      thesis: s.thesis,
      accent: s.accent,
      order: s.order,
      nodes: s.nodes,
      edges: s.edges,
      kinds: s.kinds,
      corpora: s.corpora,
      licence: s.licence,
      verses: s.corpora.reduce((n, c) => n + c.verses, 0),
      featured: featured.map((f) => ({ ...f, label: names.get(f.id)?.label ?? f.label.replace(/-/g, " "), sa: names.get(f.id)?.sa ?? null })),
    });
  }
  const hubs: VvHub[] = readHubs();
  const atlas = hubs
    .filter((h) => h.packs.length >= 2)
    .sort((a, b) => b.packs.length - a.packs.length || a.label.localeCompare(b.label))
    .slice(0, 140)
    .map((h) => ({ id: h.id, label: h.label, kind: h.kind, packs: h.packs }));
  const links = readLinks();
  // Gītā 11.13: Arjuna sees the whole universe standing in one place within the god of gods
  let epigraph: CanonOverview["epigraph"] = null;
  const gita = summaries.find((s) => s.slug === "bhagavad-gita");
  if (gita) {
    const p = readPassages("bhagavad-gita", "bg", "11").find((x) => x.locus === "bg:11.13");
    const en = readEnglish("bhagavad-gita", "bg").get("bg:11.13")?.en ?? p?.en ?? "";
    if (p) epigraph = { locus: p.locus, dev: p.dev ?? "", sa: p.sa ?? "", en, pack: "bhagavad-gita" };
  }
  return {
    available: true,
    revision: visvarupaRevision(),
    packs,
    hubs: atlas,
    totals: {
      packs: packs.length,
      verses: packs.reduce((n, p) => n + p.verses, 0),
      nodes: packs.reduce((n, p) => n + p.nodes, 0),
      edges: packs.reduce((n, p) => n + p.edges, 0),
      hubs: hubs.length,
      textual: links.length,
    },
    epigraph,
  };
}

/* ------------------------------------------------------------------ */
/* Pack page                                                           */
/* ------------------------------------------------------------------ */

export type CanonUnit = { corpus: string; path: string; name: string; verses: number; book: string | null };

export type CanonPackDetail = {
  slug: string;
  packId: string;
  title: string;
  titleSa: string;
  thesis: string;
  accent: string | null;
  licence: { graph?: string; text?: string };
  sources: { title: string; licence?: string; url?: string }[];
  corpora: { id: string; title: string; levels: string[]; books: Record<string, string>; units: CanonUnit[] }[];
  topNodes: (CanonNodeRef & { weight: number })[];
  kinds: Record<string, number>;
  chains: number;
  paths: number;
};

export async function canonPack(slug: string): Promise<CanonPackDetail> {
  const ix = await packIndex(slug);
  const m = ix.manifest;
  const corpora = (m.corpora ?? []).map((c) => {
    const spine = ix.spines.get(c.id);
    const books = spine?.books ?? {};
    return {
      id: c.id,
      title: c.title,
      levels: c.levels,
      books,
      units: (spine?.units ?? []).map((u) => ({
        corpus: c.id,
        path: u.path,
        name: u.name ?? "",
        verses: u.verses?.length ?? u.n ?? 0,
        book: books[u.path.split(".")[0]] ?? null,
      })),
    };
  });
  const kinds: Record<string, number> = {};
  for (const n of ix.nodes.values()) kinds[n.kind] = (kinds[n.kind] ?? 0) + 1;
  const top = [...ix.nodes.values()]
    .map((n) => ({ id: n.id, label: n.label, kind: n.kind, sa: n.sa, weight: ix.weight.get(n.id) ?? ix.byNode.get(n.id)?.length ?? 0 }))
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 48);
  const paths = readPaths(slug);
  return {
    slug,
    packId: m.id,
    title: titleOf(m),
    titleSa: titleSaOf(m),
    thesis: String(m.thesis ?? ""),
    accent: m.ui?.accent ?? null,
    licence: m.licence ?? {},
    sources: (m.sources ?? []).map((s) => ({ title: s.title, licence: s.licence, url: s.url?.startsWith("http") ? s.url : undefined })),
    corpora,
    topNodes: top,
    kinds,
    chains: readKarmaChains(slug).length,
    paths: (paths?.chains ?? paths?.paths ?? []).length,
  };
}

/* ------------------------------------------------------------------ */
/* Reader                                                              */
/* ------------------------------------------------------------------ */

export type CanonVerse = {
  locus: string;
  dev: string;
  sa: string;
  en: string;
  enSource: string | null;
  meter: string | null;
  speaker: CanonNodeRef | null;
  addressee: CanonNodeRef | null;
  /** where the Sanskrit came from when the pack does not ship it */
  textFrom: "pack" | "sahitya" | null;
  relations: CanonRelation[];
};

export type CanonReading = {
  pack: { slug: string; title: string; titleSa: string; accent: string | null };
  corpus: string;
  unit: CanonUnit;
  prev: string | null;
  next: string | null;
  verses: CanonVerse[];
  /** chapter-level English (Ganguli, Dutt) when there is no verse-level translation */
  chapterEnglish: { src: string; text: string } | null;
};

const sahityaCache = new Map<string, Promise<Map<string, string>>>();
const sahityaText = (work: string) => {
  let p = sahityaCache.get(work);
  if (!p) {
    p = sahityaVerses(work);
    p.catch(() => sahityaCache.delete(work));
    sahityaCache.set(work, p);
  }
  return p;
};

/** The segment (speech frame) covering a locus, innermost first. */
function frameOf(ix: PackIndex, corpus: string, locus: string): VvSegment | null {
  const pl = parseLocus(locus);
  if (!pl) return null;
  const cmp = (a: string, b: string) => {
    const x = parseLocus(a)!.parts.map(Number);
    const y = parseLocus(b)!.parts.map(Number);
    for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) - (y[i] ?? 0);
    return 0;
  };
  let best: VvSegment | null = null;
  for (const s of ix.segments) {
    if (s.corpus !== corpus || (!s.speaker && !s.addressee)) continue;
    if (!s.from.startsWith(`${corpus}:${pl.path}.`) && !s.to.startsWith(`${corpus}:${pl.path}.`)) continue;
    if (cmp(s.from, locus) <= 0 && cmp(locus, s.to) <= 0 && (!best || (s.depth ?? 0) >= (best.depth ?? 0))) best = s;
  }
  return best;
}

export async function canonRead(slug: string, corpus: string, unitPath: string): Promise<CanonReading> {
  const ix = await packIndex(slug);
  const spine = ix.spines.get(corpus);
  if (!spine) throw new Error(`No corpus ${corpus} in ${slug}`);
  const i = spine.units.findIndex((u) => u.path === unitPath);
  if (i < 0) throw new Error(`No ${corpus}:${unitPath}`);
  const u = spine.units[i];
  const file = u.path.split(".")[0];
  const passages = new Map(readPassages(slug, corpus, file).map((p) => [p.locus, p]));
  const english = readEnglish(slug, corpus);
  const numbers = u.verses ?? Array.from({ length: u.n ?? 0 }, (_, k) => String(k + 1));
  // the Mahābhārata ships no Sanskrit: read the checked Sahitya verse instead
  const mapping = mappingFor(corpus);
  const sahitya = passages.size === 0 && mapping ? await sahityaText(mapping.work).catch(() => null) : null;

  const verses: CanonVerse[] = numbers.map((n) => {
    const locus = `${corpus}:${u.path}.${n}`;
    const p = passages.get(locus);
    let dev = p?.dev ?? "";
    let textFrom: CanonVerse["textFrom"] = dev || p?.sa ? "pack" : null;
    if (!dev && sahitya) {
      const key = sahityaKey(locus);
      const v = key ? sahitya.get(key) : undefined;
      if (v) {
        dev = v;
        textFrom = "sahitya";
      }
    }
    const frame = frameOf(ix, corpus, locus);
    const speakerId = p?.speaker ?? frame?.speaker ?? null;
    const rels = (ix.byLocus.get(locus) ?? []).map((k) => ix.edges[k]);
    const relations: CanonRelation[] = rels
      .filter((e) => e.p !== "CO_OCCURS_WITH" && e.p !== "SPOKE")
      .map((e) => {
        // seen from the verse: the node it reaches
        const self = isLocus(e.s) && e.s === locus ? e.s : isLocus(e.t) && e.t === locus ? e.t : locus;
        if (!isLocus(e.s) && !isLocus(e.t)) {
          // a relation between two nodes that this verse grounds
          const r = relationOf(ix, e, e.s);
          return { ...r, other: refOf(ix, e.t), subject: refOf(ix, e.s) } as CanonRelation & { subject: CanonNodeRef };
        }
        return relationOf(ix, e, self);
      });
    return {
      locus,
      dev,
      sa: p?.sa ?? "",
      en: english.get(locus)?.en ?? p?.en ?? "",
      enSource: english.get(locus)?.src ?? null,
      meter: p?.meter ?? null,
      speaker: speakerId ? refOf(ix, speakerId) : null,
      addressee: frame?.addressee ? refOf(ix, frame.addressee) : null,
      textFrom,
      relations,
    };
  });

  let chapterEnglish: CanonReading["chapterEnglish"] = null;
  if (verses.every((v) => !v.en)) {
    for (const key of glossKeys(slug)) {
      const g = readGloss(slug, key, file).find((c) => c.ref === u.path || c.aligned?.[corpus]?.includes(u.path));
      if (g) {
        chapterEnglish = { src: g.src, text: g.text };
        break;
      }
    }
  }
  const m = ix.manifest;
  return {
    pack: { slug, title: titleOf(m), titleSa: titleSaOf(m), accent: m.ui?.accent ?? null },
    corpus,
    unit: { corpus, path: u.path, name: u.name ?? "", verses: numbers.length, book: spine.books?.[file] ?? null },
    prev: spine.units[i - 1]?.path ?? null,
    next: spine.units[i + 1]?.path ?? null,
    verses,
    chapterEnglish,
  };
}

/** The unit a locus sits in, for links from relations to the reader. */
export function unitOfLocus(locus: string): { corpus: string; unit: string } | null {
  const pl = parseLocus(locus);
  return pl ? { corpus: pl.corpus, unit: pl.path } : null;
}

/** Which pack's reader a corpus id opens in. */
export function packOfCorpus(): Map<string, string> {
  const out = new Map<string, string>();
  for (const slug of listPackSlugs()) {
    for (const c of readManifest(slug)?.corpora ?? []) out.set(c.id, slug);
  }
  out.set("vr", "ramayana");
  return out;
}

/* ------------------------------------------------------------------ */
/* Entity page                                                         */
/* ------------------------------------------------------------------ */

export type CanonEntity = {
  pack: { slug: string; title: string; accent: string | null };
  node: VvNode;
  aliases: string[];
  families: { family: PredFamily; label: string; relations: CanonRelation[] }[];
  verses: { locus: string; pred: string; label: string; quote: string | null }[];
  versesTotal: number;
  /** the same figure or idea in other packs (cross-text hubs) */
  elsewhere: { hub: string; label: string; nodes: { pack: string; id: string }[] }[];
};

const VERSE_LIMIT = 120;

export async function canonEntity(slug: string, id: string): Promise<CanonEntity> {
  const ix = await packIndex(slug);
  const node = ix.nodes.get(id);
  if (!node) throw new Error(`No ${id} in ${slug}`);
  const rels = (ix.byNode.get(id) ?? []).map((k) => ix.edges[k]);
  const families = new Map<PredFamily, CanonRelation[]>();
  const verses: CanonEntity["verses"] = [];
  let versesTotal = 0;
  for (const e of rels) {
    if (e.p === "CO_OCCURS_WITH") continue;
    const r = relationOf(ix, e, id);
    if ("locus" in r.other) {
      versesTotal++;
      if (verses.length < VERSE_LIMIT) verses.push({ locus: r.other.locus, pred: r.pred, label: r.label, quote: r.quote });
      continue;
    }
    push(families, r.family, r);
  }
  const order: PredFamily[] = ["kinship", "speech", "conflict", "karma", "causal", "narrative", "teaching", "doctrine", "trika", "vedic", "mention", "intertext", "structural"];
  const alias = readAliases(slug).find((a) => a.id === id);
  // hubs
  const links = readLinks();
  const hubIds = links.filter((l) => l.s === id && (l.p === "SAME_AS" || l.p === "INSTANCE_OF")).map((l) => l.t);
  const hubLabel = new Map(readHubs().map((h) => [h.id, h.label]));
  const packOfId = new Map(listPackSlugs().map((s) => [readManifest(s)?.id ?? s, s]));
  const elsewhere = hubIds.map((hub) => ({
    hub,
    label: hubLabel.get(hub) ?? hub,
    nodes: links
      .filter((l) => l.t === hub && l.s !== id && (l.p === "SAME_AS" || l.p === "INSTANCE_OF"))
      .map((l) => ({ pack: packOfId.get(l.s.split(":")[0]) ?? "", id: l.s }))
      .filter((n) => n.pack),
  }));
  const m = ix.manifest;
  return {
    pack: { slug, title: titleOf(m), accent: m.ui?.accent ?? null },
    node,
    aliases: (alias?.aliases ?? []).map((a) => a.a).filter((a) => a !== node.label).slice(0, 16),
    families: order
      .filter((f) => families.has(f))
      .map((f) => ({ family: f, label: FAMILY_LABEL[f], relations: families.get(f)!.sort((a, b) => a.pred.localeCompare(b.pred)) })),
    verses: verses.sort((a, b) => a.locus.localeCompare(b.locus, undefined, { numeric: true })),
    versesTotal,
    elsewhere,
  };
}

/* ------------------------------------------------------------------ */
/* Karma chains & paths                                                */
/* ------------------------------------------------------------------ */

export type CanonChain = {
  id: string;
  title: string;
  summary: string;
  links: { from: CanonNodeRef; to: CanonNodeRef; pred: string; label: string; locus: string | null; quote: string | null; causal: string | null }[];
};

export async function canonChains(slug: string): Promise<{ pack: { slug: string; title: string; accent: string | null }; chains: CanonChain[] }> {
  const ix = await packIndex(slug);
  const chains: CanonChain[] = readKarmaChains(slug).map((c) => ({
    id: c.id,
    title: c.title ?? `${refOf(ix, c.links[0]?.from ?? "").label} → ${refOf(ix, c.links[c.links.length - 1]?.to ?? "").label}`,
    summary: c.summary ?? (c.books?.length ? `Book ${c.books.join(", ")} · ${c.links.length} links` : `${c.links.length} links`),
    links: c.links.map((l) => ({
      from: refOf(ix, l.from),
      to: refOf(ix, l.to),
      pred: l.p,
      label: humanPred(l.p),
      locus: l.locus ?? null,
      quote: l.quote ?? null,
      causal: l.causal ?? null,
    })),
  }));
  const paths = readPaths(slug);
  for (const p of paths?.chains ?? paths?.paths ?? []) {
    const steps = p.steps;
    chains.push({
      id: p.id,
      title: p.title ?? p.id.replace(/-/g, " "),
      summary: p.summary ?? "",
      links: steps.slice(1).map((to, k) => {
        const from = steps[k];
        const resolve = (s: string) => {
          const full = ix.nodes.has(s) ? s : [...ix.nodes.keys()].find((id) => id.endsWith(`/${s.split(":").pop()}`)) ?? s;
          return refOf(ix, full);
        };
        return { from: resolve(from), to: resolve(to), pred: "LEADS_TO", label: "leads to", locus: null, quote: null, causal: null };
      }),
    });
  }
  const m = ix.manifest;
  return { pack: { slug, title: titleOf(m), accent: m.ui?.accent ?? null }, chains };
}

export const CANON_ATTRIBUTION =
  "Graph data from Viśvarūpa (github.com/HimanshuMohanty-Git24/visvarupa), CC BY 4.0. Source texts keep their own licences.";
