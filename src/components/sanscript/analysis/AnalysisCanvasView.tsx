"use client";

import { useCallback, useMemo, useState } from "react";
import {
  Background,
  Controls,
  Handle,
  MiniMap,
  Panel,
  Position,
  ReactFlow,
  ReactFlowProvider,
  type Edge,
  type Node,
  type NodeChange,
  type NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  CheckIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  StickyNoteIcon,
  XIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { displayGloss } from "@/lib/slokam-analysis/compose";
import {
  displayTags,
  textFont,
  toDisplayScript,
} from "@/lib/slokam-analysis/source";
import {
  wordStatus,
  type CanvasNote,
  type Origin,
} from "@/lib/slokam-analysis/types";
import { cn } from "@/lib/utils";
import useAnalysisStore from "./analysis-store";
import { ORIGIN_LABEL, WORD_STATUS_META } from "./status-styles";

function VerseSummaryNode({
  data,
}: NodeProps<Node<{ title: string; lines: string[]; imported?: string }>>) {
  return (
    <div className="w-72 rounded-xl border bg-card p-3 shadow-sm">
      <div className="mb-1 flex items-center justify-between text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
        <span>{data.title}</span>
        {data.imported && <span>{data.imported}</span>}
      </div>
      <div className="space-y-1 text-sm font-medium leading-relaxed">
        {data.lines.map((line, i) => (
          <p key={i} className={textFont(line)}>
            {line}
          </p>
        ))}
      </div>
      <Handle type="source" position={Position.Right} />
    </div>
  );
}

function LineSplitCardNode({
  data,
}: NodeProps<
  Node<{
    lineId: string;
    label: string;
    candidates: Array<{
      id: string;
      text: string;
      origin: Origin;
      active: boolean;
      needsConfirm: boolean;
    }>;
    onSelect: (lineId: string, candidateId: string) => void;
    onConfirm: (lineId: string, candidateId: string) => void;
  }>
>) {
  return (
    <div className="w-72 rounded-xl border bg-card p-3 shadow-sm">
      <Handle type="target" position={Position.Left} />
      <div className="mb-2 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
        {data.label} Splits
      </div>
      <div className="space-y-1">
        {data.candidates.length === 0 ? (
          <p className="text-xs text-muted-foreground">No splits yet</p>
        ) : (
          data.candidates.map((c, i) => (
            <div
              key={c.id}
              className={cn(
                "flex items-start justify-between gap-1 rounded-md border px-2 py-1 text-xs transition-colors",
                c.active
                  ? c.needsConfirm
                    ? "border-orange-400/70 bg-orange-500/10"
                    : "border-primary bg-primary/10 text-primary"
                  : "hover:border-primary/40",
              )}
            >
              <button
                type="button"
                onClick={() => data.onSelect(data.lineId, c.id)}
                className={cn("nodrag flex-1 text-left", textFont(c.text))}
              >
                <span className="mr-1 font-medium">#{i + 1}</span>
                {c.text}
                <span className="ml-1 text-[10px] text-muted-foreground">
                  ({c.needsConfirm ? "Suggested" : ORIGIN_LABEL[c.origin]})
                </span>
              </button>
              {c.needsConfirm && (
                <button
                  type="button"
                  onClick={() => data.onConfirm(data.lineId, c.id)}
                  className="nodrag shrink-0 rounded bg-primary px-1.5 py-0.5 text-[10px] font-medium text-primary-foreground"
                  title="Confirm split"
                >
                  <CheckIcon className="inline size-2.5" />
                </button>
              )}
            </div>
          ))
        )}
      </div>
      <Handle type="source" position={Position.Right} />
    </div>
  );
}

function WordCardNode({
  data,
}: NodeProps<
  Node<{
    id: string;
    index: number;
    surface: string;
    root: string;
    tags: string[];
    gloss: string;
    status: ReturnType<typeof wordStatus>;
    locked: boolean;
    selected: boolean;
    expanded: boolean;
    onSelect: (id: string) => void;
    onToggleExpand: (id: string) => void;
  }>
>) {
  const meta = WORD_STATUS_META[data.status];
  return (
    <div
      onClick={() => data.onSelect(data.id)}
      className={cn(
        "w-56 cursor-grab rounded-lg border border-l-4 bg-card p-2.5 text-left shadow-sm transition-shadow hover:shadow-md active:cursor-grabbing",
        meta.border,
        data.selected && "ring-2 ring-primary",
      )}
    >
      <Handle type="target" position={Position.Left} />
      <div className="flex items-center justify-between gap-1">
        <span className={cn("text-sm font-semibold", textFont(data.surface))}>
          <span className="mr-1 text-[10px] text-muted-foreground">
            {data.index + 1}
          </span>
          {data.surface}
        </span>
        <span className="flex items-center gap-1">
          {data.locked && <LockIcon className="size-3 text-indigo-500" />}
          <span className={cn("size-2 rounded-full", meta.dot)} />
        </span>
      </div>
      {data.root && (
        <div
          className={cn(
            "mt-0.5 truncate text-[11px] text-muted-foreground",
            textFont(data.root),
          )}
        >
          {data.root}
        </div>
      )}
      <div className={cn("mt-1 truncate text-xs", textFont(data.gloss))}>
        {data.gloss || <span className="italic text-muted-foreground">?</span>}
      </div>
      {data.expanded && data.tags.length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-1 border-t pt-1">
          {data.tags.slice(0, 6).map((t, i) => (
            <span
              key={i}
              className={cn(
                "rounded bg-muted px-1 py-px text-[10px] text-muted-foreground",
                textFont(t),
              )}
            >
              {t}
            </span>
          ))}
        </div>
      )}
      {data.tags.length > 0 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            data.onToggleExpand(data.id);
          }}
          className="nodrag mt-1 text-[10px] text-muted-foreground hover:text-primary"
        >
          {data.expanded ? "Hide grammar" : "Show grammar"}
        </button>
      )}
      <Handle type="source" position={Position.Right} />
    </div>
  );
}

function StickyNoteNode({
  data,
}: NodeProps<
  Node<{
    note: CanvasNote;
    onChange: (id: string, text: string) => void;
    onDelete: (id: string) => void;
  }>
>) {
  return (
    <div className="w-52 rounded-md border border-amber-500/50 bg-amber-100 p-2 text-foreground shadow-sm dark:bg-amber-950">
      <div className="mb-1 flex items-center justify-between text-[10px] font-medium text-amber-800 dark:text-amber-200">
        <span>Note</span>
        <button
          type="button"
          onClick={() => data.onDelete(data.note.id)}
          aria-label="Delete note"
          className="nodrag hover:text-destructive"
        >
          <XIcon className="size-3.5" />
        </button>
      </div>
      <textarea
        value={data.note.text}
        onChange={(e) => data.onChange(data.note.id, e.target.value)}
        placeholder="Write a note…"
        rows={3}
        className="nodrag nowheel w-full resize-none bg-transparent text-xs outline-none"
      />
    </div>
  );
}

function MeaningSummaryNode({
  data,
}: NodeProps<Node<{ literal: string; polished: string }>>) {
  return (
    <div className="w-72 rounded-xl border border-primary/40 bg-card p-3 shadow-sm">
      <Handle type="target" position={Position.Left} />
      <div className="mb-1 text-[11px] font-medium uppercase tracking-wide text-primary">
        Whole Ślokam Meaning
      </div>
      <p className="line-clamp-4 text-xs leading-relaxed">
        {data.polished || data.literal || "Pick glosses to compose meaning…"}
      </p>
    </div>
  );
}

const nodeTypes = {
  verseSummary: VerseSummaryNode,
  lineSplit: LineSplitCardNode,
  wordCard: WordCardNode,
  stickyNote: StickyNoteNode,
  meaningSummary: MeaningSummaryNode,
};

function CanvasInner() {
  const doc = useAnalysisStore((s) => s.doc);
  const selectedWordId = useAnalysisStore((s) => s.selectedWordId);
  const setSelectedWord = useAnalysisStore((s) => s.setSelectedWord);
  const selectLineCandidate = useAnalysisStore((s) => s.selectLineCandidate);
  const confirmLineCandidate = useAnalysisStore((s) => s.confirmLineCandidate);
  const updateCanvas = useAnalysisStore((s) => s.updateCanvas);

  // Live drag overlay so nodes follow the cursor smoothly instead of jumping on release
  const [livePositions, setLivePositions] = useState<
    Record<string, { x: number; y: number }>
  >({});

  const toggleExpand = useCallback(
    (wordId: string) => {
      if (!doc) return;
      const expanded = doc.canvas.expandedWordIds;
      const next = expanded.includes(wordId)
        ? expanded.filter((id) => id !== wordId)
        : [...expanded, wordId];
      updateCanvas({ expandedWordIds: next });
    },
    [doc, updateCanvas],
  );

  const addNote = () => {
    if (!doc) return;
    const id = `note-${Date.now().toString(36)}`;
    updateCanvas({
      notes: [
        ...doc.canvas.notes,
        { id, text: "", color: "amber", x: 120, y: -40 },
      ],
    });
  };

  const updateNote = useCallback(
    (noteId: string, text: string) => {
      if (!doc) return;
      updateCanvas({
        notes: doc.canvas.notes.map((n) =>
          n.id === noteId ? { ...n, text } : n,
        ),
      });
    },
    [doc, updateCanvas],
  );

  const deleteNote = useCallback(
    (noteId: string) => {
      if (!doc) return;
      updateCanvas({
        notes: doc.canvas.notes.filter((n) => n.id !== noteId),
      });
    },
    [doc, updateCanvas],
  );

  const onNodesChange = useCallback((changes: NodeChange[]) => {
    const moved = changes.filter(
      (c): c is Extract<NodeChange, { type: "position" }> =>
        c.type === "position" && Boolean(c.position),
    );
    if (moved.length === 0) return;
    setLivePositions((prev) => {
      const next = { ...prev };
      for (const c of moved) {
        if (c.position) next[c.id] = c.position;
      }
      return next;
    });
  }, []);

  const onNodeDragStop = useCallback(
    (_evt: unknown, node: Node) => {
      if (!doc) return;
      const rounded = {
        x: Math.round(node.position.x),
        y: Math.round(node.position.y),
      };
      setLivePositions((prev) => {
        const next = { ...prev };
        delete next[node.id];
        return next;
      });
      if (node.type === "stickyNote") {
        updateCanvas({
          notes: doc.canvas.notes.map((n) =>
            n.id === node.id ? { ...n, ...rounded } : n,
          ),
        });
        return;
      }
      updateCanvas({
        positions: { ...doc.canvas.positions, [node.id]: rounded },
      });
    },
    [doc, updateCanvas],
  );

  const { nodes, edges } = useMemo(() => {
    if (!doc) return { nodes: [] as Node[], edges: [] as Edge[] };
    const pos = (id: string, fallback: { x: number; y: number }) =>
      livePositions[id] ?? doc.canvas.positions[id] ?? fallback;

    const ns: Node[] = [];
    const es: Edge[] = [];

    ns.push({
      id: "verse",
      type: "verseSummary",
      position: pos("verse", { x: 0, y: 120 }),
      data: {
        title: "Ślokam",
        lines: doc.source.lines.map((l) =>
          toDisplayScript(l.text, doc.sourceLanguage, doc.displayScheme),
        ),
        imported: doc.importedFrom ? "Imported" : undefined,
      },
    });

    doc.source.lines.forEach((line, li) => {
      const ls = doc.lineSplits.find((x) => x.lineId === line.id);
      const nodeId = `ls-${line.id}`;
      ns.push({
        id: nodeId,
        type: "lineSplit",
        position: pos(nodeId, { x: 360, y: li * 220 }),
        data: {
          lineId: line.id,
          label: `Line ${li + 1}`,
          candidates: (ls?.candidates ?? []).map((c) => {
            const active = c.id === ls?.activeCandidateId;
            return {
              id: c.id,
              text: toDisplayScript(
                c.tokens.join(" "),
                doc.sourceLanguage,
                doc.displayScheme,
              ),
              origin: c.origin,
              active,
              needsConfirm:
                active && c.origin === "service" && c.confirmed === false,
            };
          }),
          onSelect: selectLineCandidate,
          onConfirm: confirmLineCandidate,
        },
      });
      es.push({ id: `verse->${nodeId}`, source: "verse", target: nodeId });
    });

    const wordsPerCol = 6;
    doc.activeWordIds.forEach((wid, wi) => {
      const w = doc.words[wid];
      if (!w) return;
      const reading = w.chosen.readingId
        ? w.readings.find((r) => r.id === w.chosen.readingId)
        : w.readings[0];
      const col = Math.floor(wi / wordsPerCol);
      const row = wi % wordsPerCol;
      ns.push({
        id: wid,
        type: "wordCard",
        position: pos(wid, { x: 740 + col * 280, y: row * 124 }),
        data: {
          id: wid,
          index: wi,
          surface: toDisplayScript(
            w.surface,
            doc.sourceLanguage,
            doc.displayScheme,
          ),
          root: reading
            ? `${reading.isRoot ? "√" : ""}${toDisplayScript(
                reading.stem,
                doc.sourceLanguage,
                doc.displayScheme,
              )}`
            : "",
          tags: displayTags(reading?.tags ?? [], doc.displayScheme),
          gloss: displayGloss(doc, w),
          status: wordStatus(w),
          locked: w.locked,
          selected: selectedWordId === wid,
          expanded: doc.canvas.expandedWordIds.includes(wid),
          onSelect: setSelectedWord,
          onToggleExpand: toggleExpand,
        },
      });
      es.push({
        id: `ls-${w.lineId}->${wid}`,
        source: `ls-${w.lineId}`,
        target: wid,
        style: { opacity: 0.35 },
      });
      es.push({
        id: `${wid}->meaning`,
        source: wid,
        target: "meaning",
        style: { opacity: 0.2 },
      });
    });

    if (doc.canvas.showRelations && doc.parse?.relations.length) {
      doc.parse.relations.forEach((rel, ri) => {
        if (!doc.words[rel.from] || !doc.words[rel.to]) return;
        es.push({
          id: `rel-${ri}-${rel.from}-${rel.to}`,
          source: rel.from,
          target: rel.to,
          label: rel.label,
          animated: true,
          style: { stroke: "var(--primary)", strokeWidth: 1.8 },
        });
      });
    }

    for (const note of doc.canvas.notes) {
      ns.push({
        id: note.id,
        type: "stickyNote",
        position: livePositions[note.id] ?? { x: note.x, y: note.y },
        data: { note, onChange: updateNote, onDelete: deleteNote },
      });
    }

    const totalCols = Math.max(
      1,
      Math.ceil(doc.activeWordIds.length / wordsPerCol),
    );
    ns.push({
      id: "meaning",
      type: "meaningSummary",
      position: pos("meaning", { x: 780 + totalCols * 280, y: 180 }),
      data: {
        literal: doc.meaning.literalDraft,
        polished: doc.meaning.polishedText,
      },
    });

    return { nodes: ns, edges: es };
  }, [
    doc,
    livePositions,
    selectedWordId,
    setSelectedWord,
    selectLineCandidate,
    confirmLineCandidate,
    toggleExpand,
    updateNote,
    deleteNote,
  ]);

  if (!doc) return null;

  return (
    <div className="h-[min(70dvh,640px)] w-full overflow-hidden rounded-xl border bg-background">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onNodeDragStop={onNodeDragStop}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          minZoom={0.25}
          maxZoom={2}
        >
          <Panel
            position="top-left"
            className="flex flex-wrap items-center gap-1.5"
          >
            <Button
              size="sm"
              variant="outline"
              className="h-8 gap-1 bg-card text-xs"
              onClick={addNote}
            >
              <StickyNoteIcon className="size-3.5" /> Add note
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-8 gap-1 bg-card text-xs"
              onClick={() =>
                updateCanvas({ showRelations: !doc.canvas.showRelations })
              }
            >
              {doc.canvas.showRelations ? (
                <EyeOffIcon className="size-3.5" />
              ) : (
                <EyeIcon className="size-3.5" />
              )}
              {doc.canvas.showRelations ? "Hide relations" : "Show relations"}
            </Button>
          </Panel>
          <Controls showInteractive={false} />
          <MiniMap className="hidden md:block" />
          <Background />
        </ReactFlow>
    </div>
  );
}

/** The analysis as a map that can be arranged, with relations and notes. */
export default function AnalysisCanvasView() {
  return (
    <ReactFlowProvider>
      <CanvasInner />
    </ReactFlowProvider>
  );
}
