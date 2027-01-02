import type { Edge, Node } from "@xyflow/react";
import { nanoid } from "nanoid/non-secure";
import { detectScheme } from "@/lib/sanscript/transliteration";
import { TransliterationScheme } from "@/types/sanscript";
import type { GraphData, SansPlayData } from "./results";

/** Operations on a playground canvas that need nothing but its data */

export const ownerOf = (node: Node) =>
  (node.data as Partial<SansPlayData>).ownerId as string | undefined;

/** Nodes that only hold text; everything but these and results is a tool */
const PASSIVE_TYPES = ["sansPlay", "textInput", "note"];
export const isTool = (node: Node) => !PASSIVE_TYPES.includes(node.type ?? "");

/** What a node feeds to a tool connected to it */
export const textOf = (node: Node) => {
  const data = node.data as Partial<SansPlayData>;
  return data.text ?? data.label ?? "";
};

/**
 * Nodes in the order their texts are read: results of one tool by their
 * number, everything else from top to bottom.
 */
export function readingOrder(nodes: Node[]): Node[] {
  const numberOf = (node: Node) => (node.data as Partial<SansPlayData>).index;
  const numbers = new Set(nodes.map(numberOf));
  const numbered =
    new Set(nodes.map(ownerOf)).size === 1 &&
    !numbers.has(undefined) &&
    numbers.size === nodes.length;
  return [...nodes].sort((a, b) =>
    numbered
      ? numberOf(a)! - numberOf(b)!
      : a.position.y - b.position.y || a.position.x - b.position.x,
  );
}

/** Tools whose results are the words of a text, one after the other */
const SPLITTING_TYPES = ["sandhiSplit", "segmenter"];

/** All words of the split a result belongs to; null when it is not of a split */
export function splitOf(id: string, { nodes, edges }: GraphData): string[] | null {
  const node = nodes.find((n) => n.id === id);
  const owner = node && nodes.find((n) => n.id === ownerOf(node));
  if (!node || !owner) return null;
  const { kind } = node.data as SansPlayData;
  if (kind === "group") {
    return ["sandhiSplit", "segmenter", "sentenceParse"].includes(owner.type ?? "")
      ? textOf(node).split(/\s+/).filter(Boolean)
      : null;
  }
  if (!SPLITTING_TYPES.includes(owner.type ?? "")) return null;
  const parent = edges.find((edge) => edge.target === id)?.source;
  const siblings = new Set(
    edges.filter((edge) => edge.source === parent).map((edge) => edge.target),
  );
  const words = nodes.filter(
    (n) => siblings.has(n.id) && ownerOf(n) === owner.id,
  );
  return readingOrder(words).map(textOf);
}

/* ---------- scripts ---------- */

/** Code of the script in the app's language lists */
export const APP_LANGUAGE_OF_SCHEME: Record<TransliterationScheme, string> = {
  DEVANAGARI: "SAN",
  IAST: "IAST",
  ITRANS: "ITRANS",
  SLP1: "SLP1",
  TELUGU: "TEL",
  TAMIL: "TAM",
  KANNADA: "KAN",
};

/** The script a text is written in, when it shows (plain ASCII does not) */
export const schemeOfText = (text: string) => {
  const detected = detectScheme(text);
  return (
    Object.keys(APP_LANGUAGE_OF_SCHEME) as TransliterationScheme[]
  ).find((scheme) => APP_LANGUAGE_OF_SCHEME[scheme] === detected);
};

/**
 * What changes in a node that receives `text`: a tool that is told the script
 * of its input is told the one the text is actually in.
 */
export const textPatch = (
  data: Record<string, unknown>,
  text: string,
): Record<string, unknown> => {
  const scheme = "schemeFrom" in data ? schemeOfText(text) : undefined;
  return scheme && scheme !== data.schemeFrom
    ? { text, schemeFrom: scheme }
    : { text };
};

/* ---------- copies ---------- */

/** The given nodes with the results of the tools among them */
export function subgraph(ids: Set<string>, { nodes, edges }: GraphData): GraphData {
  const taken = nodes.filter(
    (node) => ids.has(node.id) || ids.has(ownerOf(node) ?? ""),
  );
  const takenIds = new Set(taken.map((node) => node.id));
  return {
    nodes: taken,
    edges: edges.filter(
      (edge) => takenIds.has(edge.source) && takenIds.has(edge.target),
    ),
  };
}

/** The same graph under new ids, moved by `offset` and selected */
export function cloneGraph(
  { nodes, edges }: GraphData,
  offset = { x: 0, y: 0 },
): GraphData {
  const ids = new Map(nodes.map((node) => [node.id, nanoid()]));
  return {
    nodes: nodes.map(({ id, type, position, data }) => {
      const { ownerId, ...rest } = data as Partial<SansPlayData>;
      const owner = ownerId && ids.get(ownerId);
      return {
        id: ids.get(id)!,
        type,
        position: { x: position.x + offset.x, y: position.y + offset.y },
        // a result copied without its tool stands on its own
        data: owner ? { ...rest, ownerId: owner } : rest,
        selected: true,
      };
    }),
    edges: edges.flatMap((edge) => {
      const source = ids.get(edge.source);
      const target = ids.get(edge.target);
      return source && target
        ? [{ ...edge, id: nanoid(), source, target, selected: false }]
        : [];
    }),
  };
}

/* ---------- running ---------- */

/**
 * Tools in the order they have to run: the ones in a level only need what
 * earlier levels produced. Tools that feed each other in a circle go last.
 */
export function runLevels({ nodes, edges }: GraphData): string[][] {
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const incoming = new Map<string, string[]>();
  for (const { source, target } of edges) {
    const list = incoming.get(target);
    if (list) list.push(source);
    else incoming.set(target, [source]);
  }

  /** Tools whose results reach a node, also by way of text nodes */
  const feeders = (id: string) => {
    const found = new Set<string>();
    const seen = new Set<string>();
    const queue = [...(incoming.get(id) ?? [])];
    while (queue.length) {
      const next = queue.pop()!;
      if (seen.has(next)) continue;
      seen.add(next);
      const node = byId.get(next);
      if (!node) continue;
      const owner = isTool(node) ? node.id : ownerOf(node);
      if (owner) found.add(owner);
      else queue.push(...(incoming.get(next) ?? []));
    }
    found.delete(id);
    return found;
  };

  let waiting = new Map(
    nodes.filter(isTool).map((node) => [node.id, feeders(node.id)]),
  );
  const levels: string[][] = [];
  while (waiting.size > 0) {
    const ready = [...waiting].filter(
      ([, needs]) => ![...needs].some((need) => waiting.has(need)),
    );
    const level = (ready.length > 0 ? ready : [...waiting]).map(([id]) => id);
    levels.push(level);
    waiting = new Map([...waiting].filter(([id]) => !level.includes(id)));
  }
  return levels;
}

/* ---------- connections that outlive a run ---------- */

/** A result that feeds another node, described so its successor is found */
export type ResultLink = {
  edge: Edge;
  label: string;
  /** Position among the results of the tool */
  position: number;
};

export function linksFromResults(
  ownerId: string,
  { nodes, edges }: GraphData,
): ResultLink[] {
  const results = nodes.filter((node) => ownerOf(node) === ownerId);
  const positions = new Map(results.map((node, i) => [node.id, i]));
  return edges.flatMap((edge) => {
    const position = positions.get(edge.source);
    if (position === undefined || positions.has(edge.target)) return [];
    return [
      {
        edge,
        position,
        label: (results[position].data as SansPlayData).label,
      },
    ];
  });
}

/**
 * The same connections from fresh results: from the result that reads the
 * same, else from the one in the same place.
 */
export function relink(
  links: ResultLink[],
  results: Node[],
  targets: Set<string>,
): Edge[] {
  return links.flatMap(({ edge, label, position }) => {
    if (!targets.has(edge.target)) return [];
    const same = (node: Node) => (node.data as SansPlayData).label === label;
    const at = results[position];
    const source = at && same(at) ? at : (results.find(same) ?? at);
    return source ? [{ ...edge, id: nanoid(), source: source.id }] : [];
  });
}

/* ---------- in and out ---------- */

const FILE_KIND = "devhub-sanskrit-playground";
const MAX_NODES = 1000;
const MAX_EDGES = 3000;

export const exportGraph = ({ nodes, edges }: GraphData) =>
  JSON.stringify({ kind: FILE_KIND, version: 1, nodes, edges }, null, 2);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * Reads what `exportGraph` wrote. Only known kinds of nodes are taken over;
 * throws with a readable message when it is some other file.
 */
export function importGraph(json: string, knownTypes: string[]): GraphData {
  let file: unknown;
  try {
    file = JSON.parse(json);
  } catch {
    throw new Error("This is not a playground file");
  }
  if (
    !isRecord(file) ||
    file.kind !== FILE_KIND ||
    !Array.isArray(file.nodes) ||
    !Array.isArray(file.edges)
  ) {
    throw new Error("This is not a playground file");
  }
  if (file.nodes.length > MAX_NODES || file.edges.length > MAX_EDGES) {
    throw new Error("This playground is too large");
  }
  const nodes = file.nodes.flatMap((node: unknown): Node[] => {
    if (!isRecord(node) || !isRecord(node.position) || !isRecord(node.data)) {
      return [];
    }
    const { id, type, position, data } = node;
    const { x, y } = position;
    return typeof id === "string" &&
      typeof type === "string" &&
      knownTypes.includes(type) &&
      Number.isFinite(x) &&
      Number.isFinite(y)
      ? [{ id, type, position: { x: x as number, y: y as number }, data }]
      : [];
  });
  const ids = new Set(nodes.map((node) => node.id));
  const edges = file.edges.filter(
    (edge: unknown): edge is Edge =>
      isRecord(edge) &&
      typeof edge.id === "string" &&
      ids.has(edge.source as string) &&
      ids.has(edge.target as string),
  );
  return { nodes, edges };
}

const oneLine = (text: unknown) => String(text ?? "").replace(/\s+/g, " ").trim();

/** Every tool with its input and results, notes as quotes, top to bottom */
export function graphToMarkdown(
  { nodes, edges }: GraphData,
  titleOf: (node: Node) => string,
): string {
  const parentOf = new Map(edges.map((edge) => [edge.target, edge.source]));
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const order = [...nodes].sort(
    (a, b) => a.position.y - b.position.y || a.position.x - b.position.x,
  );
  const blocks: string[] = [];
  for (const node of order) {
    if (node.type === "note") {
      const text = String(node.data.text ?? "").trim();
      if (text) blocks.push(text.replace(/^/gm, "> "));
      continue;
    }
    if (!isTool(node)) continue;
    const results = nodes.filter((other) => ownerOf(other) === node.id);
    if (results.length === 0) continue;

    /** How far a result hangs below the tool */
    const depth = (id: string) => {
      let steps = 0;
      let at = parentOf.get(id);
      while (at && at !== node.id && steps < 20) {
        const parent = byId.get(at);
        if (!parent || ownerOf(parent) !== node.id) break;
        steps++;
        at = parentOf.get(at);
      }
      return steps;
    };
    const items = results.map((result) => {
      const data = result.data as SansPlayData;
      const about = [
        data.root && `√ ${data.root}`,
        data.subTitle,
        data.relation,
        ...(data.tags ?? []),
      ].filter(Boolean);
      const indent = "  ".repeat(depth(result.id));
      return [
        `${indent}- **${oneLine(data.label)}**`,
        about.length > 0 && ` (${about.map(oneLine).join(", ")})`,
        data.description && `: ${oneLine(data.description)}`,
      ]
        .filter(Boolean)
        .join("");
    });
    blocks.push(
      `## ${titleOf(node)}\n\n${oneLine(node.data.text)}\n\n${items.join("\n")}`,
    );
  }
  return blocks.join("\n\n");
}

/**
 * How well a palette entry fits what was typed: 0 hides it, the highest comes
 * first. Every word typed has to be there, and the title counts for more than
 * the description.
 */
export function paletteScore(
  title: string,
  search: string,
  keywords: string[] = [],
): number {
  const name = title.toLowerCase();
  const all = [name, ...keywords].join(" ").toLowerCase();
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.every((word) => all.includes(word))) return 0;
  if (name.startsWith(words.join(" "))) return 1;
  return words.every((word) => name.includes(word)) ? 0.8 : 0.4;
}
