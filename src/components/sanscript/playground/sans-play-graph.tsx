"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import {
  Background,
  ConnectionLineType,
  Controls,
  MiniMap,
  Panel,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  useStoreApi,
  type Node,
  type OnConnectEnd,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { atomWithStorage } from "jotai/utils";
import { useAtom } from "jotai";
import { useShallow } from "zustand/shallow";
import {
  ClipboardCopyIcon,
  CopyIcon,
  DownloadIcon,
  EllipsisIcon,
  LayoutDashboardIcon,
  PlayIcon,
  PlusIcon,
  Redo2Icon,
  Trash2Icon,
  Undo2Icon,
  UploadIcon,
} from "lucide-react";
import { toast } from "sonner";

import TextInputNode from "@/components/graph/TextInputNode";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import { useLanguageAtomValue } from "@/hooks/use-config";
import { useSanscriptUtilsVersion } from "@/hooks/use-sanskrit-utils";
import { cn } from "@/lib/utils";
import {
  LANGUAGE_TRANS_SCHEME_MAP,
  TransliterationScheme,
} from "@/types/sanscript";
import {
  exportGraph,
  graphToMarkdown,
  importGraph,
  isTool,
  ownerOf,
  textOf,
} from "./graph-tools";
import PlayPalette, { type PaletteTarget } from "./play-palette";
import type { SansPlayData } from "./results";
import SansPlayAiNode from "./sans-play-ai-node";
import SansPlayDeletableEdge from "./sans-play-deletable-edge";
import SansPlayDetails from "./sans-play-details";
import SansPlayDevhubDictionaryNode from "./sans-play-devhub-dictionary-node";
import SansPlayDhatuNode from "./sans-play-dhatu-node";
import SansPlayDictionaryNode from "./sans-play-dictionary-node";
import SansPlayEdge from "./sans-play-edge";
import SansPlayJoinerNode from "./sans-play-joiner-node";
import SansPlayMeterNode from "./sans-play-meter-node";
import SansPlayNode from "./sans-play-node";
import SansPlayNoteNode from "./sans-play-note-node";
import SansPlayParserNode from "./sans-play-parser-node";
import SansPlayPhoneticNode from "./sans-play-phonetic-node";
import SansPlayPratyaharaNode from "./sans-play-pratyahara-node";
import SansPlaySegmenterNode from "./sans-play-segmenter-node";
import SansPlaySelection from "./sans-play-selection";
import SansPlaySplitPairsNode from "./sans-play-split-pairs-node";
import SansPlaySplitterNode from "./sans-play-splitter-node";
import useStore, {
  KNOWN_NODE_TYPES,
  RFState,
  selectLayoutReady,
  useSansPlayStoreApi,
} from "./sans-play-store";
import { templateText, type PlayTemplate } from "./sans-play-templates";
import {
  FEEDING_TYPES,
  PlayTool,
  TOOLS,
  toolbarSchemes,
} from "./sans-play-tools";
import SansPlayTransliterateNode from "./sans-play-transliterate-node";
import SansPlayWordMeaningsNode from "./sans-play-word-meanings-node";
import SansPlayWordTaggerNode from "./sans-play-word-tagger-node";
import { useCanvasKeys } from "./use-canvas-keys";
import { useCanvasStorage } from "./use-canvas-storage";

const selector = (state: RFState) => ({
  nodes: state.nodes,
  edges: state.edges,
  onNodesChange: state.onNodesChange,
  onEdgesChange: state.onEdgesChange,
  onConnect: state.onConnect,
  addTypedNode: state.addTypedNode,
  sendToTool: state.sendToTool,
  sendManyToTool: state.sendManyToTool,
  selectNode: state.selectNode,
  layoutPending: state.layoutPending,
  tidy: state.tidy,
  clearAll: state.clearAll,
  undo: state.undo,
  redo: state.redo,
  canUndo: state.past.length > 0,
  canRedo: state.future.length > 0,
  runAll: state.runAll,
  running: state.running,
  copy: state.copy,
  paste: state.paste,
  addSetup: state.addSetup,
});

const connectionLineStyle = {
  stroke: "var(--muted-foreground)",
  strokeWidth: 1.5,
};
const defaultEdgeOptions = { style: connectionLineStyle, type: "sansPlay" };

const nodeTypes = {
  sansPlay: SansPlayNode,
  sentenceParse: SansPlayParserNode,
  sandhiSplit: SansPlaySplitterNode,
  splitPairs: SansPlaySplitPairsNode,
  sandhiJoin: SansPlayJoinerNode,
  dhatu: SansPlayDhatuNode,
  pratyahara: SansPlayPratyaharaNode,
  meter: SansPlayMeterNode,
  wordTagger: SansPlayWordTaggerNode,
  wordMeanings: SansPlayWordMeaningsNode,
  ai: SansPlayAiNode,
  transliterate: SansPlayTransliterateNode,
  segmenter: SansPlaySegmenterNode,
  phoneticSearch: SansPlayPhoneticNode,
  dictionary: SansPlayDictionaryNode,
  devhubDictionary: SansPlayDevhubDictionaryNode,
  textInput: TextInputNode,
  note: SansPlayNoteNode,
};

const edgeTypes = {
  sansPlay: SansPlayEdge,
  sansPlayDeletable: SansPlayDeletableEdge,
};

/** Node types by the titles of their tools, for the Markdown copy */
const toolTitle = (node: Node) =>
  TOOLS.find((tool) => (NODE_TYPE_OF_TOOL[tool.key] ?? tool.key) === node.type)?.title ??
  "Tool";
const NODE_TYPE_OF_TOOL: Record<string, string> = {
  parser: "sentenceParse",
  splitter: "sandhiSplit",
  joiner: "sandhiJoin",
};

const snapAtom = atomWithStorage("playground:snap", false);
const SNAP_GRID: [number, number] = [16, 16];
const MAX_TEXT = 2000;
const DELETE_KEYS = ["Backspace", "Delete"];

const downloadText = (text: string, name: string) => {
  const url = URL.createObjectURL(
    new Blob([text], { type: "application/json" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

const FIT = { duration: 300, padding: 0.15, maxZoom: 1 };

/** Takes the words of a split over into the analysis of the verse */
export type OnUseSplit = (
  words: string[],
  scheme?: TransliterationScheme,
) => void;

function PlayGraph({
  className,
  persistKey,
  onUseSplit,
}: {
  className?: string;
  persistKey?: string;
  onUseSplit?: OnUseSplit;
}) {
  useCanvasStorage(persistKey);
  const store = useSansPlayStoreApi();
  const [snap, setSnap] = useAtom(snapAtom);
  const [palette, setPalette] = useState<PaletteTarget | null>(null);
  const [nodeMenu, setNodeMenu] = useState<{
    id: string;
    x: number;
    y: number;
  } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    addTypedNode,
    sendToTool,
    sendManyToTool,
    selectNode,
    layoutPending,
    tidy,
    clearAll,
    undo,
    redo,
    canUndo,
    canRedo,
    runAll,
    running,
    copy,
    paste,
    addSetup,
  } = useStore(useShallow(selector));
  const layoutReady = useStore(selectLayoutReady);

  const { fitView, screenToFlowPosition, deleteElements } = useReactFlow();
  // On a phone there is no ⌘ or Shift to hold: taps add while this is on
  const [selecting, setSelecting] = useState(false);
  const flowStore = useStoreApi();
  useEffect(() => {
    flowStore.setState({ multiSelectionActive: selecting });
  }, [flowStore, selecting]);
  const containerRef = useRef<HTMLDivElement>(null);
  // The theme is only known in the browser; start light like the server does
  const { resolvedTheme } = useTheme();
  const [colorMode, setColorMode] = useState<"light" | "dark">("light");
  useEffect(
    () => setColorMode(resolvedTheme === "dark" ? "dark" : "light"),
    [resolvedTheme],
  );

  const language = useLanguageAtomValue();
  const schemeLanguage =
    LANGUAGE_TRANS_SCHEME_MAP[language] ?? TransliterationScheme.IAST;

  const service = useSanscriptUtilsVersion();

  /** Brings the given nodes into view once the flow has taken them in */
  const frame = useCallback(
    (ids?: string[]) => {
      setTimeout(
        () => fitView({ ...FIT, nodes: ids?.map((id) => ({ id })) }),
        50,
      );
    },
    [fitView],
  );

  // New results are placed from estimated sizes; as soon as the browser has
  // measured them, align them for real and bring them into view.
  useEffect(() => {
    if (!layoutReady) return;
    const ids = layoutPending();
    // several tools running after each other are shown together at the end
    if (ids.length > 0 && !store.getState().running) frame(ids);
  }, [layoutReady, layoutPending, frame, store]);

  const sendTo = (sourceIds: string[], tool: PlayTool) => {
    const newId = sendManyToTool(
      sourceIds,
      tool.key,
      toolbarSchemes(tool, schemeLanguage),
    );
    setSelecting(false);
    if (newId) frame([...sourceIds, newId]);
  };

  /** The middle of what is on screen, in canvas coordinates */
  const viewCenter = () => {
    const box = containerRef.current?.getBoundingClientRect();
    return box
      ? screenToFlowPosition({
          x: box.left + box.width / 2,
          y: box.top + box.height / 2,
        })
      : { x: 0, y: 0 };
  };

  const addTool = (tool: PlayTool) => {
    const target = palette;
    setPalette(null);
    if (target?.sourceId) {
      sendToTool(
        target.sourceId,
        tool.key,
        toolbarSchemes(tool, schemeLanguage),
        target.place,
      );
      return;
    }
    // with a result or a text selected, the new tool starts out fed by it
    const selected = nodes.filter((node) => node.selected);
    if (
      !target?.place &&
      tool.key !== "textInput" &&
      tool.key !== "note" &&
      selected.length === 1 &&
      FEEDING_TYPES.includes(selected[0].type ?? "")
    ) {
      sendTo([selected[0].id], tool);
      return;
    }
    addTypedNode(tool.key, {
      center: target?.place ?? viewCenter(),
      data: toolbarSchemes(tool, schemeLanguage),
    });
  };

  const addTemplate = (template: PlayTemplate) => {
    const place = palette?.place;
    setPalette(null);
    const ids = addSetup(
      templateText(template, schemeLanguage),
      template.tools.map(({ key, data }) => ({
        key,
        data: {
          ...toolbarSchemes(TOOLS.find((t) => t.key === key)!, schemeLanguage),
          ...data,
        },
      })),
      place ?? viewCenter(),
    );
    frame(ids);
  };

  /** Position of a pointer event inside the canvas element */
  const inContainer = (x: number, y: number) => {
    const box = containerRef.current!.getBoundingClientRect();
    return { x: x - box.left, y: y - box.top };
  };
  const openPalette = () => setPalette({ at: { x: 12, y: 52 } });

  // a connection let go over empty canvas asks what it should lead to
  const onConnectEnd: OnConnectEnd = (event, connection) => {
    if (connection.toNode || !connection.fromNode || !connection.fromHandle) {
      return;
    }
    const point = "changedTouches" in event ? event.changedTouches[0] : event;
    const place = screenToFlowPosition({ x: point.clientX, y: point.clientY });
    if (connection.fromHandle.type === "source") {
      setPalette({
        at: inContainer(point.clientX, point.clientY),
        place,
        sourceId: connection.fromNode.id,
      });
      return;
    }
    // pulled out of an input: a text to fill it with
    const source = addTypedNode("textInput", { center: place });
    if (source) {
      onConnect({
        source,
        sourceHandle: null,
        target: connection.fromNode.id,
        targetHandle: connection.fromHandle.id ?? null,
      });
    }
  };

  /** Runs the given tools, or all, and shows them with their results */
  const runAndFrame = async (ids?: string[]) => {
    if (store.getState().running) return;
    await runAll(ids);
    frame(
      ids &&
        store
          .getState()
          .nodes.filter((n) => ids.includes(n.id) || ids.includes(ownerOf(n) ?? ""))
          .map((n) => n.id),
    );
  };

  const runTools = () => {
    const selected = nodes.filter((n) => n.selected && isTool(n));
    void runAndFrame(
      selected.length > 0 ? selected.map((n) => n.id) : undefined,
    );
  };

  useCanvasKeys(containerRef, {
    openPalette,
    pasteGraph: (graph) => frame(paste(graph, { center: viewCenter() })),
    pasteText: (text) =>
      void addTypedNode("textInput", {
        center: viewCenter(),
        data: { text: text.slice(0, MAX_TEXT) },
      }),
    run: runTools,
  });

  const copyResults = async () => {
    const markdown = graphToMarkdown({ nodes, edges }, toolTitle);
    if (!markdown) {
      toast.info("There are no results to copy yet");
      return;
    }
    try {
      await navigator.clipboard.writeText(markdown);
      toast.success("Results copied as Markdown");
    } catch {
      toast.error("Could not copy");
    }
  };

  const importFile = async (file?: File) => {
    if (!file) return;
    try {
      const graph = importGraph(await file.text(), KNOWN_NODE_TYPES);
      if (graph.nodes.length === 0) throw new Error("The playground is empty");
      frame(paste(graph, { center: viewCenter() }));
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not read the file",
      );
    }
  };

  const toolCount = nodes.filter(isTool).length;
  const flowPanel = (
    <Panel
      position="top-left"
      className="flex max-w-[calc(100%-2rem)] flex-wrap items-center gap-2"
    >
      <Button onClick={openPalette} title="Add a tool (/)">
        <PlusIcon />
        Add
      </Button>
      <Button
        variant="outline"
        onClick={runTools}
        disabled={toolCount === 0 || running}
        title="Run the selected tools, or all of them (⌘ or Ctrl + Enter)"
      >
        {running ? <Spinner /> : <PlayIcon />}
        Run
      </Button>
      <span className="h-6 w-px bg-border" aria-hidden />
      <Button
        variant="outline"
        size="icon"
        onClick={undo}
        disabled={!canUndo}
        title="Undo"
        aria-label="Undo"
      >
        <Undo2Icon />
      </Button>
      <Button
        variant="outline"
        size="icon"
        onClick={redo}
        disabled={!canRedo}
        title="Redo"
        aria-label="Redo"
      >
        <Redo2Icon />
      </Button>
      <Button
        variant="outline"
        size="icon"
        onClick={() => {
          tidy();
          frame();
        }}
        disabled={nodes.length < 2}
        title="Tidy up the layout"
        aria-label="Tidy up the layout"
      >
        <LayoutDashboardIcon />
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="icon" title="More" aria-label="More">
            <EllipsisIcon />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-60">
          <DropdownMenuItem
            disabled={nodes.length === 0}
            onSelect={() => void copyResults()}
          >
            <ClipboardCopyIcon /> Copy results as Markdown
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={nodes.length === 0}
            onSelect={() =>
              downloadText(
                exportGraph(store.getState().snapshot()),
                "playground.json",
              )
            }
          >
            <DownloadIcon /> Download
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => fileRef.current?.click()}>
            <UploadIcon /> Add from a file…
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuCheckboxItem checked={snap} onCheckedChange={setSnap}>
            Snap to grid
          </DropdownMenuCheckboxItem>
          <DropdownMenuItem
            disabled={nodes.length === 0}
            onSelect={clearAll}
            className="text-destructive focus:text-destructive"
          >
            <Trash2Icon /> Clear the playground
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuLabel>Keys (⌘ or Ctrl)</DropdownMenuLabel>
          {[
            ["Undo, redo", "⌘Z ⇧⌘Z"],
            ["Copy, paste", "⌘C ⌘V"],
            ["Duplicate", "⌘D"],
            ["Select all", "⌘A"],
            ["Select an area", "⇧ drag"],
            ["Select several", "⌘ click"],
          ].map(([label, keys]) => (
            <div
              key={label}
              className="flex px-2 py-1 text-xs text-muted-foreground"
            >
              {label}
              <DropdownMenuShortcut>{keys}</DropdownMenuShortcut>
            </div>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        aria-hidden
        tabIndex={-1}
        onChange={(e) => {
          void importFile(e.target.files?.[0]);
          // the same file can be chosen again
          e.target.value = "";
        }}
      />
    </Panel>
  );

  const menuNode = nodeMenu && nodes.find((n) => n.id === nodeMenu.id);
  const nodeContextMenu = nodeMenu && menuNode && (
    <DropdownMenu open onOpenChange={(open) => !open && setNodeMenu(null)}>
      <DropdownMenuTrigger asChild>
        <span
          aria-hidden
          className="pointer-events-none absolute size-px"
          style={{ left: nodeMenu.x, top: nodeMenu.y }}
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-48">
        {isTool(menuNode) && (
          <DropdownMenuItem
            disabled={running}
            onSelect={() => void runAndFrame([menuNode.id])}
          >
            <PlayIcon /> Run
          </DropdownMenuItem>
        )}
        <DropdownMenuItem
          onSelect={() => {
            const data = menuNode.data as Partial<SansPlayData>;
            navigator.clipboard
              .writeText(data.text ?? data.label ?? "")
              .catch(() => toast.error("Could not copy"));
          }}
        >
          <ClipboardCopyIcon /> Copy text
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={() =>
            paste(copy([menuNode.id]), { offset: { x: 40, y: 40 } })
          }
        >
          <CopyIcon /> Duplicate
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="text-destructive focus:text-destructive"
          onSelect={() => void deleteElements({ nodes: [{ id: menuNode.id }] })}
        >
          <Trash2Icon /> Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const statusPanel = (
    <Panel position="bottom-center" className="text-xs text-muted-foreground">
      {service.isPending ? (
        "Connecting to Sanskrit utils…"
      ) : service.isError ? (
        <span className="text-destructive">
          Sanskrit utils service is not reachable
        </span>
      ) : (
        `Sanskrit utils ${service.data}`
      )}
    </Panel>
  );

  const emptyHint = nodes.length === 0 && (
    <Panel
      position="top-center"
      className="mt-28! max-w-sm text-center text-sm text-muted-foreground"
    >
      Press Add to pick a tool or an example, or paste some text. Tap a
      result to see its details and send it on; pull a line from the edge of
      a node to connect it.
    </Panel>
  );

  return (
    <div
      ref={containerRef}
      className={cn("relative w-full", className)}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onConnect={onConnect}
        onConnectEnd={onConnectEnd}
        onPaneContextMenu={(event) => {
          event.preventDefault();
          setPalette({
            at: inContainer(event.clientX, event.clientY),
            place: screenToFlowPosition({ x: event.clientX, y: event.clientY }),
          });
        }}
        onNodeContextMenu={(event, node) => {
          // text fields keep the browser's own menu, with its spelling and paste
          if ((event.target as HTMLElement).closest("input, textarea")) return;
          event.preventDefault();
          setNodeMenu({
            id: node.id,
            ...inContainer(event.clientX, event.clientY),
          });
        }}
        snapToGrid={snap}
        snapGrid={SNAP_GRID}
        deleteKeyCode={DELETE_KEYS}
        connectionLineStyle={connectionLineStyle}
        defaultEdgeOptions={defaultEdgeOptions}
        connectionLineType={ConnectionLineType.Bezier}
        colorMode={colorMode}
        style={{ backgroundColor: "transparent" }}
        minZoom={0.2}
        maxZoom={4}
        fitView
        fitViewOptions={{ padding: 0.15, maxZoom: 1 }}
      >
        {flowPanel}
        {statusPanel}
        {emptyHint}
        <Controls showInteractive={false} />
        <MiniMap zoomable pannable className="hidden lg:block" />
        <Background />
      </ReactFlow>
      <PlayPalette
        target={palette}
        onClose={() => setPalette(null)}
        onTool={addTool}
        onTemplate={addTemplate}
      />
      {nodeContextMenu}
      {!selecting && (
        <SansPlayDetails
          onSendTo={(sourceId, toolKey) => {
            const tool = TOOLS.find((t) => t.key === toolKey);
            if (tool) sendTo([sourceId], tool);
          }}
          onSelectMore={() => setSelecting(true)}
          onUseSplit={onUseSplit}
        />
      )}
      <SansPlaySelection
        selecting={selecting}
        onSend={sendTo}
        onUseSplit={
          onUseSplit &&
          ((ids) => {
            const words = ids.flatMap((id) => nodes.find((n) => n.id === id) ?? []);
            onUseSplit(
              words.map(textOf),
              words
                .map((n) => (n.data as Partial<SansPlayData>).scheme)
                .find(Boolean),
            );
          })
        }
        onClose={() => {
          setSelecting(false);
          selectNode(null);
        }}
      />
    </div>
  );
}

/**
 * The playground canvas. It works on the store found in
 * `SansPlayStoreContext`: the page-wide one unless a parent provides another.
 */
export default function SanscriptPlayGraph({
  className = "h-[calc(100dvh-200px)] min-h-[420px]",
  persistKey,
  onUseSplit,
}: {
  className?: string;
  /** Keeps the canvas in this browser under this name */
  persistKey?: string;
  /** Offered with a split when the canvas belongs to a verse being analysed */
  onUseSplit?: OnUseSplit;
}) {
  return (
    <ReactFlowProvider>
      <PlayGraph
        className={className}
        persistKey={persistKey}
        onUseSplit={onUseSplit}
      />
    </ReactFlowProvider>
  );
}
