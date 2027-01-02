import {
  applyNodeChanges,
  applyEdgeChanges,
  type Connection,
  type Edge,
  type EdgeChange,
  type Node,
  type NodeChange,
  type OnNodesChange,
  type OnEdgesChange,
  type XYPosition,
} from "@xyflow/react";
import { createContext, useContext } from "react";
import { createStore, useStore } from "zustand";
import { nanoid } from "nanoid/non-secure";
import {
  LAYOUT,
  boundsOf,
  findClearOffset,
  layoutAll,
  layoutResults,
  rectOf,
  sizeOf,
  type Point,
} from "./layout";
import type { GraphData, SansPlayData } from "./results";
import {
  cloneGraph,
  isTool,
  linksFromResults,
  ownerOf,
  relink,
  runLevels,
  subgraph,
  textOf,
  textPatch,
  type ResultLink,
} from "./graph-tools";
import { defaultAiNodeData, defaultWordMeaningsNodeData } from "./lab-study";
import { TOOLS } from "./sans-play-tools";
import { defaultSplitterNodeData } from "./sans-play-splitter-node";
import { defaultParserNodeData } from "./sans-play-parser-node";
import { defaultJoinerNodeData } from "./sans-play-joiner-node";
import { defaultWordTaggerNodeData } from "./sans-play-word-tagger-node";
import { defaultTransliterateNodeData } from "./sans-play-transliterate-node";
import { defaultSegmenterNodeData } from "./sans-play-segmenter-node";
import { defaultPhoneticNodeData } from "./sans-play-phonetic-node";
import { defaultDictionaryNodeData } from "./sans-play-dictionary-node";
import { defaultDevhubDictionaryNodeData } from "./sans-play-devhub-dictionary-node";
import { defaultSplitPairsNodeData } from "./sans-play-split-pairs-node";
import { defaultDhatuNodeData } from "./sans-play-dhatu-node";
import { defaultPratyaharaNodeData } from "./sans-play-pratyahara-node";
import { defaultMeterNodeData } from "./sans-play-meter-node";

export type NodeType =
  | "sentenceParse"
  | "sandhiSplit"
  | "splitPairs"
  | "dhatu"
  | "pratyahara"
  | "meter"
  | "sandhiJoin"
  | "wordTagger"
  | "wordMeanings"
  | "ai"
  | "transliterate"
  | "segmenter"
  | "phoneticSearch"
  | "dictionary"
  | "devhubDictionary"
  | "textInput"
  | "note"
  | "sansPlay";

interface NodeTypeConfig {
  type: NodeType;
  defaultData: Record<string, unknown>;
}

export interface TypedNodeParams {
  /** Where the middle of the new node should be, in flow coordinates */
  center?: XYPosition;
  data?: Record<string, unknown>;
}

// Node type configurations map
const nodeTypeConfigs: Record<string, NodeTypeConfig> = {
  parser: { type: "sentenceParse", defaultData: defaultParserNodeData },
  splitter: { type: "sandhiSplit", defaultData: defaultSplitterNodeData },
  splitPairs: { type: "splitPairs", defaultData: defaultSplitPairsNodeData },
  dhatu: { type: "dhatu", defaultData: defaultDhatuNodeData },
  pratyahara: { type: "pratyahara", defaultData: defaultPratyaharaNodeData },
  meter: { type: "meter", defaultData: defaultMeterNodeData },
  joiner: { type: "sandhiJoin", defaultData: defaultJoinerNodeData },
  wordTagger: { type: "wordTagger", defaultData: defaultWordTaggerNodeData },
  wordMeanings: {
    type: "wordMeanings",
    defaultData: defaultWordMeaningsNodeData,
  },
  ai: { type: "ai", defaultData: defaultAiNodeData },
  transliterate: {
    type: "transliterate",
    defaultData: defaultTransliterateNodeData,
  },
  segmenter: { type: "segmenter", defaultData: defaultSegmenterNodeData },
  phoneticSearch: {
    type: "phoneticSearch",
    defaultData: defaultPhoneticNodeData,
  },
  dictionary: { type: "dictionary", defaultData: defaultDictionaryNodeData },
  devhubDictionary: {
    type: "devhubDictionary",
    defaultData: defaultDevhubDictionaryNodeData,
  },
  textInput: { type: "textInput", defaultData: { text: "" } },
  note: { type: "note", defaultData: { text: "" } },
};

/** Kinds of nodes a canvas can hold, for checking an imported one */
export const KNOWN_NODE_TYPES = [
  "sansPlay",
  ...Object.values(nodeTypeConfigs).map((config) => config.type),
];

const MAX_HISTORY = 100;
/** Changes of the same thing within this time are undone together */
const SAME_CHANGE_MS = 1000;
/** A connected node passes its text on after this long (TextInputHandle) */
const FEED_MS = 700;
const MAX_RUN_MS = 2 * 60 * 1000;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** How a tool node on the canvas is started from outside of it */
export type ToolRunner = { run: () => void; loading: boolean };

const deselected = (nodes: Node[]) =>
  nodes.map((node) => (node.selected ? { ...node, selected: false } : node));

const moveTo = (nodes: Node[], positions: Map<string, Point>) =>
  nodes.map((node) =>
    positions.has(node.id)
      ? { ...node, position: positions.get(node.id)! }
      : node,
  );

/** Drops the result nodes of the given tools, and every edge left dangling */
function withoutResultsOf(
  owners: Set<string>,
  nodes: Node[],
  edges: Edge[],
): GraphData {
  const kept = nodes.filter((node) => !owners.has(ownerOf(node) ?? ""));
  const ids = new Set(kept.map((node) => node.id));
  return {
    nodes: kept,
    edges: edges.filter((e) => ids.has(e.source) && ids.has(e.target)),
  };
}

/** Results of `ownerId` laid out beside it, the rest of the canvas untouched */
function placeResults(ownerId: string, nodes: Node[], edges: Edge[]): Node[] {
  const owner = nodes.find((node) => node.id === ownerId);
  if (!owner) return nodes;
  const members = nodes.filter((node) => ownerOf(node) === ownerId);
  const others = nodes.filter(
    (node) => node.id !== ownerId && ownerOf(node) !== ownerId,
  );
  return moveTo(nodes, layoutResults(owner, members, edges, others));
}

export type RFState = {
  nodes: Node[];
  edges: Edge[];
  /** Tools whose fresh results still wait to be measured and aligned */
  pendingLayout: string[];
  /** Earlier states of the canvas, and undone ones */
  past: GraphData[];
  future: GraphData[];
  undo: () => void;
  redo: () => void;
  /** Several tools are being run one after the other */
  running: boolean;
  /** Runs all tools that have a text, or the given ones, in order */
  runAll: (ids?: string[]) => Promise<void>;
  /** Makes a tool node known to `runAll`; returns how to take it back */
  registerRunner: (id: string, runner: ToolRunner) => () => void;
  /** Text arriving over a connection; not something to undo by itself */
  feedText: (id: string, text: string) => void;
  /** Copies of the given nodes with their results, ready to be pasted */
  copy: (ids: string[]) => GraphData;
  /** Adds a graph under new ids and selects it; returns the new ids */
  paste: (
    graph: GraphData,
    at: { offset: XYPosition } | { center: XYPosition },
  ) => string[];
  /** Adds one text feeding several tools; returns the new ids */
  addSetup: (
    text: string,
    tools: { key: string; data?: Record<string, unknown> }[],
    center?: XYPosition,
  ) => string[];
  onNodesChange: OnNodesChange;
  onEdgesChange: OnEdgesChange;
  onConnect: (connection: Connection) => void;
  /** Adds a tool; returns the id of the new node */
  addTypedNode: (
    nodeTypeKey: string,
    params: TypedNodeParams,
  ) => string | undefined;
  /** Replaces the results shown for a tool */
  setResults: (ownerId: string, graph: GraphData) => void;
  /** Removes the results shown for a tool */
  removeChildNodes: (ownerId: string) => void;
  /** Aligns freshly measured results; returns the nodes worth framing */
  layoutPending: () => string[];
  /** Re-arranges the whole canvas */
  tidy: () => void;
  /**
   * Adds a tool fed by the given node; returns the id of the new node.
   * `defaults` fill in what the source does not say (e.g. its script).
   * It goes beside the source unless its left edge is given a place.
   */
  sendToTool: (
    sourceId: string,
    nodeTypeKey: string,
    defaults?: Record<string, unknown>,
    at?: XYPosition,
  ) => string | undefined;
  /** The same for several nodes at once, whose texts it gets in this order */
  sendManyToTool: (
    sourceIds: string[],
    nodeTypeKey: string,
    defaults?: Record<string, unknown>,
    at?: XYPosition,
  ) => string | undefined;
  /** The canvas as plain data, fit to be stored */
  snapshot: () => GraphData;
  /** Replaces the canvas with a stored one */
  loadGraph: (graph: GraphData) => void;
  selectNode: (nodeId: string | null) => void;
  clearAll: () => void;
};

/** True once every result waiting for alignment has a measured size */
export const selectLayoutReady = (state: RFState) =>
  state.pendingLayout.length > 0 &&
  state.nodes.every(
    (node) =>
      !state.pendingLayout.includes(ownerOf(node) ?? "") ||
      Boolean(node.measured?.width && node.measured?.height),
  );

export const createSansPlayStore = () =>
  createStore<RFState>()((set, get) => {
  /** The latest entry in `past`, to put changes that belong together there */
  let latest: { tag: string; at: number } | null = null;
  /** While set, everything is one change */
  let batch: string | null = null;
  const runners = new Map<string, ToolRunner>();
  /** Connections of results that were removed, until the tool runs again */
  const lostLinks = new Map<string, ResultLink[]>();

  /** Call before a change: keeps the canvas as it is now for `undo` */
  const record = (kind: string, within = SAME_CHANGE_MS) => {
    const tag = batch ?? kind;
    const now = Date.now();
    const same =
      latest?.tag === tag && (batch !== null || now - latest.at < within);
    latest = { tag, at: now };
    if (same) return;
    const { nodes, edges, past } = get();
    set({ past: [...past, { nodes, edges }].slice(-MAX_HISTORY), future: [] });
  };

  const restore = (graph: GraphData) => {
    latest = null;
    lostLinks.clear();
    set({ ...graph, pendingLayout: [] });
  };

  /** Results that follow the input by themselves are not steps to undo */
  const recordResults = (ownerId: string) => {
    const owner = get().nodes.find((node) => node.id === ownerId);
    if (owner && !owner.data.autoRun) record(`results:${ownerId}`, Infinity);
  };

  const makeNode = (
    nodeTypeKey: string,
    data?: Record<string, unknown>,
  ): Node | undefined => {
    const config = nodeTypeConfigs[nodeTypeKey];
    if (!config) {
      console.error(`Node type configuration not found for key: ${nodeTypeKey}`);
      return undefined;
    }
    const merged = { ...config.defaultData, ...data };
    return {
      id: nanoid(),
      type: config.type,
      data:
        isTool({ type: config.type } as Node) && typeof merged.text === "string"
          ? { ...merged, ...textPatch(merged, merged.text) }
          : merged,
      position: { x: 0, y: 0 },
    };
  };

  const feedEdge = (source: string, target: string): Edge => ({
    id: nanoid(),
    source,
    target,
    targetHandle: "text",
    type: "sansPlayDeletable",
  });

  return {
  nodes: [],
  edges: [],
  pendingLayout: [],
  past: [],
  future: [],
  running: false,
  undo: () => {
    const { past, future, nodes, edges } = get();
    if (past.length === 0) return;
    restore(past[past.length - 1]);
    set({ past: past.slice(0, -1), future: [{ nodes, edges }, ...future] });
  },
  redo: () => {
    const { past, future, nodes, edges } = get();
    if (future.length === 0) return;
    restore(future[0]);
    set({ past: [...past, { nodes, edges }], future: future.slice(1) });
  },
  registerRunner: (id, runner) => {
    runners.set(id, runner);
    return () => {
      if (runners.get(id) === runner) runners.delete(id);
    };
  },
  runAll: async (ids) => {
    if (get().running) return;
    set({ running: true });
    batch = `run-${nanoid()}`;
    try {
      const levels = runLevels(get())
        .map((level) => (ids ? level.filter((id) => ids.includes(id)) : level))
        .filter((level) => level.length > 0);
      for (const [i, level] of levels.entries()) {
        // what earlier tools produced has to arrive first
        if (i > 0) await wait(FEED_MS);
        const ready = level.filter((id) => {
          const node = get().nodes.find((n) => n.id === id);
          return typeof node?.data.text === "string" && !!node.data.text.trim();
        });
        ready.forEach((id) => runners.get(id)?.run());
        const until = Date.now() + MAX_RUN_MS;
        do {
          await wait(100);
        } while (
          ready.some((id) => runners.get(id)?.loading) &&
          Date.now() < until
        );
      }
    } finally {
      batch = null;
      set({ running: false });
    }
  },
  feedText: (id, text) => {
    set({
      nodes: get().nodes.map((node) =>
        node.id === id && node.data.text !== text
          ? { ...node, data: { ...node.data, ...textPatch(node.data, text) } }
          : node,
      ),
    });
  },
  copy: (ids) => subgraph(new Set(ids), get()),
  paste: (graph, at) => {
    if (graph.nodes.length === 0) return [];
    const bounds = boundsOf(graph.nodes.map(rectOf))!;
    const offset =
      "offset" in at
        ? at.offset
        : {
            x: at.center.x - bounds.x - bounds.width / 2,
            y: at.center.y - bounds.y - bounds.height / 2,
          };
    const added = cloneGraph(graph, offset);
    record(`paste-${nanoid()}`);
    set({
      nodes: [...deselected(get().nodes), ...added.nodes],
      edges: [...get().edges, ...added.edges],
    });
    return added.nodes.map((node) => node.id);
  },
  addSetup: (text, tools, center) => {
    const source = makeNode("textInput", { text })!;
    const targets = tools.flatMap(
      ({ key, data }) => makeNode(key, { ...data, text }) ?? [],
    );
    const edges = targets.map((node) => feedEdge(source.id, node.id));
    const placed = moveTo(
      [source, ...targets],
      layoutAll([source, ...targets], edges),
    );
    const bounds = boundsOf(placed.map(rectOf))!;
    const x = (center?.x ?? 0) - bounds.x - bounds.width / 2;
    let y = (center?.y ?? 0) - bounds.y - bounds.height / 2;
    y += findClearOffset(
      { ...bounds, x: bounds.x + x, y: bounds.y + y },
      get().nodes.map(rectOf),
      "down",
    );
    record(`setup-${nanoid()}`);
    set({
      nodes: [
        ...deselected(get().nodes),
        ...placed.map((node) => ({
          ...node,
          position: { x: node.position.x + x, y: node.position.y + y },
        })),
      ],
      edges: [...get().edges, ...edges],
    });
    return placed.map((node) => node.id);
  },
  onConnect: (connection) => {
    record(`connect-${nanoid()}`);
    const newEdge: Edge = {
      id: nanoid(),
      ...connection,
      type: connection.targetHandle === "text" ? "sansPlayDeletable" : "sansPlay",
    };
    set({ edges: [...get().edges, newEdge] });
  },
  onNodesChange: (changes: NodeChange[]) => {
    const moves = changes.filter((c) => c.type === "position" && c.position);
    if (changes.some((c) => c.type === "remove")) record("delete", 100);
    if (moves.some((c) => c.type === "position" && c.dragging)) {
      // one drag is one step, however long it takes
      record("drag", Infinity);
    } else if (moves.length > 0) {
      if (latest?.tag === "drag") latest = null;
      else record("nudge");
    }
    for (const change of changes) {
      if (change.type !== "replace") continue;
      const before = get().nodes.find((node) => node.id === change.id);
      if (before && before.data !== change.item.data) {
        record(`edit:${change.id}`);
      }
    }
    const nodes = applyNodeChanges(changes, get().nodes);
    const removed = new Set(
      changes.filter((c) => c.type === "remove").map((c) => c.id),
    );
    if (removed.size === 0) {
      set({ nodes });
      return;
    }
    // a tool takes its results with it
    set({
      ...withoutResultsOf(removed, nodes, get().edges),
      pendingLayout: get().pendingLayout.filter((id) => !removed.has(id)),
    });
  },
  onEdgesChange: (changes: EdgeChange[]) => {
    if (changes.some((change) => change.type === "remove")) {
      record("delete", 100);
    }
    set({ edges: applyEdgeChanges(changes, get().edges) });
  },
  addTypedNode: (nodeTypeKey, { center, data }) => {
    const newNode = makeNode(nodeTypeKey, data);
    if (!newNode) return undefined;
    // centre it where asked, then slide down past anything already there
    const size = sizeOf(newNode);
    const position = {
      x: (center?.x ?? 0) - size.width / 2,
      y: (center?.y ?? 0) - size.height / 2,
    };
    position.y += findClearOffset(
      { ...position, ...size },
      get().nodes.map(rectOf),
      "down",
    );
    newNode.position = position;

    record(`add-${newNode.id}`);
    set({ nodes: [...get().nodes, newNode] });
    return newNode.id;
  },
  clearAll: () => {
    if (get().nodes.length === 0) return;
    record(`clear-${nanoid()}`);
    set({ nodes: [], edges: [], pendingLayout: [] });
  },
  removeChildNodes: (ownerId) => {
    if (!get().nodes.some((node) => ownerOf(node) === ownerId)) return;
    recordResults(ownerId);
    const links = linksFromResults(ownerId, get());
    if (links.length > 0) lostLinks.set(ownerId, links);
    set({
      ...withoutResultsOf(new Set([ownerId]), get().nodes, get().edges),
      pendingLayout: get().pendingLayout.filter((id) => id !== ownerId),
    });
  },
  setResults: (ownerId, graph) => {
    const direct = linksFromResults(ownerId, get());
    const links = direct.length > 0 ? direct : (lostLinks.get(ownerId) ?? []);
    recordResults(ownerId);
    const cleared = withoutResultsOf(
      new Set([ownerId]),
      get().nodes,
      get().edges,
    );
    const pendingLayout = get().pendingLayout.filter((id) => id !== ownerId);
    if (
      graph.nodes.length === 0 ||
      !cleared.nodes.some((node) => node.id === ownerId)
    ) {
      set({ ...cleared, pendingLayout });
      return;
    }

    // Placed from estimated sizes now; `layoutPending` aligns them properly
    // once the browser has measured the new nodes.
    lostLinks.delete(ownerId);
    const edges = [
      ...cleared.edges,
      ...graph.edges,
      // what the previous results were connected to stays connected
      ...relink(
        links,
        graph.nodes,
        new Set(cleared.nodes.map((node) => node.id)),
      ),
    ];
    set({
      nodes: placeResults(ownerId, [...cleared.nodes, ...graph.nodes], edges),
      edges,
      pendingLayout: [...pendingLayout, ownerId],
    });
  },
  layoutPending: () => {
    const { pendingLayout, edges } = get();
    if (pendingLayout.length === 0) return [];
    let nodes = get().nodes;
    for (const ownerId of pendingLayout) {
      nodes = placeResults(ownerId, nodes, edges);
    }
    set({ nodes, pendingLayout: [] });
    return nodes
      .filter(
        (node) =>
          pendingLayout.includes(node.id) ||
          pendingLayout.includes(ownerOf(node) ?? ""),
      )
      .map((node) => node.id);
  },
  tidy: () => {
    record(`tidy-${nanoid()}`);
    const { nodes, edges } = get();
    set({ nodes: moveTo(nodes, layoutAll(nodes, edges)), pendingLayout: [] });
  },
  sendToTool: (sourceId, nodeTypeKey, defaults, at) =>
    get().sendManyToTool([sourceId], nodeTypeKey, defaults, at),
  sendManyToTool: (sourceIds, nodeTypeKey, defaults, at) => {
    const { nodes, edges } = get();
    const sources = sourceIds.flatMap(
      (id) => nodes.find((node) => node.id === id) ?? [],
    );
    if (sources.length === 0) return undefined;

    const scheme = sources
      .map((node) => (node.data as Partial<SansPlayData>).scheme)
      .find(Boolean);
    const between =
      TOOLS.find((tool) => tool.key === nodeTypeKey)?.joinWith ?? " ";
    const text = sources.map(textOf).filter(Boolean).join(between);
    const newNode = makeNode(nodeTypeKey, {
      ...defaults,
      ...(scheme ? { schemeFrom: scheme } : {}),
      // tools that keep the script of their input keep it here as well
      ...(scheme && nodeTypeKey !== "transliterate" ? { schemeTo: scheme } : {}),
      text,
    });
    if (!newNode) return undefined;

    // to the right of everything the sources' tools produced, level with them
    const owners = new Set(sources.map(ownerOf));
    owners.delete(undefined);
    const block = nodes.filter(
      (node) => sources.includes(node) || owners.has(ownerOf(node)),
    );
    const right = Math.max(
      ...block.map((node) => node.position.x + sizeOf(node).width),
    );
    const position = at
      ? { ...at }
      : {
          x: right + LAYOUT.columnGap,
          y: Math.min(...sources.map((node) => node.position.y)),
        };
    position.y += findClearOffset(
      { ...position, ...sizeOf(newNode) },
      nodes.map(rectOf),
      "down",
    );
    newNode.position = position;

    record(`add-${newNode.id}`);
    set({
      nodes: [...deselected(nodes), newNode],
      edges: [
        ...edges,
        ...sources.map((source) => feedEdge(source.id, newNode.id)),
      ],
    });
    return newNode.id;
  },
  selectNode: (nodeId) => {
    set({
      nodes: get().nodes.map((node) =>
        Boolean(node.selected) === (node.id === nodeId)
          ? node
          : { ...node, selected: node.id === nodeId },
      ),
    });
  },
  snapshot: () => ({
    // only what describes the canvas: no measurements, no selection
    nodes: get().nodes.map(({ id, type, position, data }) => ({
      id,
      type,
      position,
      data,
    })),
    edges: get().edges.map(
      ({ id, source, target, sourceHandle, targetHandle, type, data, markerEnd, selectable }) => ({
        id,
        source,
        target,
        sourceHandle,
        targetHandle,
        type,
        data,
        markerEnd,
        selectable,
      }),
    ),
  }),
  loadGraph: (graph) => {
    const ids = new Set(graph.nodes.map((node) => node.id));
    restore({
      nodes: graph.nodes,
      edges: graph.edges.filter((e) => ids.has(e.source) && ids.has(e.target)),
    });
    // another canvas: there is nothing of this one to go back to
    set({ past: [], future: [] });
  },
  };
});

export type SansPlayStore = ReturnType<typeof createSansPlayStore>;

/**
 * The Sanskrit utils page keeps one canvas for the whole session; a playground
 * opened elsewhere (e.g. for a verse) provides its own store instead.
 */
const sharedStore = createSansPlayStore();

export const SansPlayStoreContext = createContext<SansPlayStore>(sharedStore);

export const useSansPlayStoreApi = () => useContext(SansPlayStoreContext);

export default function useSansPlayStore<T>(selector: (state: RFState) => T): T {
  return useStore(useContext(SansPlayStoreContext), selector);
}
