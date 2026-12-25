/**
 * Reads Tradition Packs from the data files of the Viśvarūpa repository in
 * `<DATA_FOLDER>/visvarupa` (or VISVARUPA_DATA_DIR): a git clone on a
 * developer's machine, or files the app loaded itself (data-files.ts) on a
 * server. Node only.
 *
 * Nothing here writes anywhere: the importer (importer.ts) and the Canon view
 * (canon.ts) both build on these readers.
 */
import { createReadStream, existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { createInterface } from "node:readline";
import { execFileSync } from "node:child_process";
import config from "@/config";
import type {
  VvAliasEntity,
  VvEdge,
  VvEnglishLine,
  VvGlossChapter,
  VvHub,
  VvKarmaChain,
  VvLink,
  VvManifest,
  VvNode,
  VvPassage,
  VvPath,
  VvSegment,
  VvSpine,
} from "./types";

export const VISVARUPA_REPO = "https://github.com/HimanshuMohanty-Git24/visvarupa";
export const VISVARUPA_SITE = "https://visvarupa.vercel.app";

export const visvarupaDir = () =>
  path.resolve(process.env.VISVARUPA_DATA_DIR || path.join(config.dataFolder, "visvarupa"));

export const packsDir = () => path.join(visvarupaDir(), "packs");

export const hasVisvarupaData = () => existsSync(packsDir());

/** Written next to files the app loaded itself. */
export const DATA_INFO_FILE = "devhub-source.json";

export type DataInfo = {
  /** The repository's git commit, or a hash of the ZIP when it names none */
  revision: string;
  source: "github" | "upload";
  installedAt: string;
};

export const isVisvarupaClone = () => existsSync(path.join(visvarupaDir(), ".git"));

export const readDataInfo = () =>
  readJson<DataInfo>(path.join(visvarupaDir(), DATA_INFO_FILE));

/** The git commit the data is from. */
export function visvarupaRevision(): string | null {
  // asked anywhere else, git answers for the repository around the folder
  if (!isVisvarupaClone()) return readDataInfo()?.revision ?? null;
  try {
    return execFileSync("git", ["-C", visvarupaDir(), "rev-parse", "HEAD"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return null;
  }
}

/** Pack folders that carry a manifest, sorted. */
export function listPackSlugs(): string[] {
  if (!hasVisvarupaData()) return [];
  return readdirSync(packsDir())
    .filter((d) => existsSync(path.join(packsDir(), d, "manifest.json")))
    .sort();
}

const packPath = (slug: string, ...parts: string[]) => {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) throw new Error(`Bad pack name: ${slug}`);
  return path.join(packsDir(), slug, ...parts);
};

const readJson = <T>(file: string): T | null =>
  existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as T) : null;

export const readManifest = (slug: string) =>
  readJson<VvManifest>(packPath(slug, "manifest.json"));

/** Lines of a JSONL file, parsed; blank and broken lines are skipped. */
export async function* readJsonl<T>(file: string): AsyncGenerator<T> {
  if (!existsSync(file)) return;
  const rl = createInterface({ input: createReadStream(file, "utf8"), crlfDelay: Infinity });
  for await (const line of rl) {
    const t = line.trim();
    if (!t) continue;
    try {
      yield JSON.parse(t) as T;
    } catch {
      // a malformed line is the pack's problem; keep reading
    }
  }
}

/** Whole JSONL file at once (for small files). */
export function readJsonlSync<T>(file: string): T[] {
  if (!existsSync(file)) return [];
  const out: T[] = [];
  for (const line of readFileSync(file, "utf8").split("\n")) {
    const t = line.trim();
    if (!t) continue;
    try {
      out.push(JSON.parse(t) as T);
    } catch {
      /* skip */
    }
  }
  return out;
}

const jsonlFiles = (dir: string) =>
  existsSync(dir)
    ? readdirSync(dir)
        .filter((f) => f.endsWith(".jsonl"))
        .sort()
        .map((f) => path.join(dir, f))
    : [];

export const nodeFiles = (slug: string) => jsonlFiles(packPath(slug, "nodes"));
export const edgeFiles = (slug: string) => jsonlFiles(packPath(slug, "edges"));

export async function* iterNodes(slug: string): AsyncGenerator<VvNode> {
  for (const f of nodeFiles(slug)) yield* readJsonl<VvNode>(f);
}

export async function* iterEdges(slug: string): AsyncGenerator<VvEdge & { file: string }> {
  for (const f of edgeFiles(slug)) {
    const file = path.basename(f, ".jsonl");
    for await (const e of readJsonl<VvEdge>(f)) yield { ...e, file };
  }
}

export const readSpine = (slug: string, corpus: string) =>
  readJson<VvSpine>(packPath(slug, "corpus", `${corpus}.structure.json`));

/** Corpus files of a pack (one per book, upaniṣad, maṇḍala…). */
export const corpusFiles = (slug: string, corpus: string) =>
  jsonlFiles(packPath(slug, "corpus", corpus));

/** Verses of one corpus file, e.g. ("bhagavad-gita", "bg", "2"). */
export const readPassages = (slug: string, corpus: string, file: string) =>
  readJsonlSync<VvPassage>(packPath(slug, "corpus", corpus, `${file}.jsonl`));

export async function* iterPassages(slug: string, corpus: string): AsyncGenerator<VvPassage> {
  for (const f of corpusFiles(slug, corpus)) yield* readJsonl<VvPassage>(f);
}

/** English overlays of a pack: source key → file per corpus. */
export function englishSources(slug: string): string[] {
  const dir = packPath(slug, "english");
  return existsSync(dir)
    ? readdirSync(dir).filter((d) => statSync(path.join(dir, d)).isDirectory())
    : [];
}

/**
 * Verse-aligned English for a corpus: a public-domain translator wins over
 * Viśvarūpa's own study rendering, which is only a fallback.
 */
export function readEnglish(slug: string, corpus: string): Map<string, VvEnglishLine> {
  const out = new Map<string, VvEnglishLine>();
  const keys = englishSources(slug).sort((a, b) =>
    a === "visvarupa-study" ? 1 : b === "visvarupa-study" ? -1 : a.localeCompare(b),
  );
  for (const key of keys.reverse()) {
    // later (preferred) sources overwrite earlier ones
    for (const line of readJsonlSync<VvEnglishLine>(packPath(slug, "english", key, `${corpus}.jsonl`))) {
      out.set(line.locus, line);
    }
  }
  return out;
}

/** Chapter-level English (the itihāsas: Ganguli / M.N. Dutt). */
export function readGloss(slug: string, key: string, book: string) {
  return readJsonlSync<VvGlossChapter>(packPath(slug, "gloss", key, `${book.padStart(2, "0")}.jsonl`)).concat(
    readJsonlSync<VvGlossChapter>(packPath(slug, "gloss", key, `${book}.jsonl`)),
  );
}

export const glossKeys = (slug: string) => {
  const dir = packPath(slug, "gloss");
  return existsSync(dir) ? readdirSync(dir) : [];
};

export const readSegments = (slug: string) =>
  readJsonlSync<VvSegment>(packPath(slug, "segments.jsonl"));

export const readKarmaChains = (slug: string) =>
  readJson<{ chains: VvKarmaChain[] }>(packPath(slug, "karma_chains.json"))?.chains ?? [];

export const readPaths = (slug: string) =>
  readJson<{ chains?: VvPath[]; paths?: VvPath[] }>(packPath(slug, "paths.json"));

export const readAliases = (slug: string) =>
  readJson<{ entities: VvAliasEntity[] }>(packPath(slug, "alias_registry.json"))?.entities ?? [];

export const readHubs = () =>
  readJson<{ hubs: VvHub[] }>(path.join(visvarupaDir(), "bridges", "hubs.json"))?.hubs ?? [];

export const readLinks = () =>
  readJson<{ links: VvLink[] }>(path.join(visvarupaDir(), "bridges", "links.json"))?.links ?? [];

/** Textual parallels between packs (bridges/textual/*.jsonl). */
export function readTextualLinks(): VvLink[] {
  return jsonlFiles(path.join(visvarupaDir(), "bridges", "textual")).flatMap((f) =>
    readJsonlSync<VvLink>(f),
  );
}

/** A verse-alignment table between two numberings (bridges/align/<a>~<b>.tsv). */
export function readAlignment(name: string): Map<string, string> {
  const file = path.join(visvarupaDir(), "bridges", "align", `${name}.tsv`);
  const out = new Map<string, string>();
  if (!existsSync(file)) return out;
  const lines = readFileSync(file, "utf8").split("\n");
  for (const line of lines.slice(1)) {
    const [a, b] = line.split("\t");
    if (a && b) out.set(a.trim(), b.trim());
  }
  return out;
}
