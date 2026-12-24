"use client";

import { memo } from "react";
import { useReactFlow, type Node, type NodeProps } from "@xyflow/react";
import { XIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const COLORS = {
  amber: "border-amber-500/50 bg-amber-100 dark:bg-amber-950",
  sky: "border-sky-500/50 bg-sky-100 dark:bg-sky-950",
  emerald: "border-emerald-500/50 bg-emerald-100 dark:bg-emerald-950",
  rose: "border-rose-500/50 bg-rose-100 dark:bg-rose-950",
};
type NoteColor = keyof typeof COLORS;
const colorNames = Object.keys(COLORS) as NoteColor[];

/** A remark beside the analysis. It feeds nothing and is saved with it. */
function SansPlayNoteNode({
  id,
  data,
  selected,
}: NodeProps<Node<{ text: string; color?: NoteColor }>>) {
  const { updateNodeData, deleteElements } = useReactFlow();
  const color = data.color && data.color in COLORS ? data.color : "amber";
  return (
    <div
      className={cn(
        "w-[220px] rounded-md border p-2 text-foreground shadow-sm",
        COLORS[color],
        selected && "ring-2 ring-primary",
      )}
    >
      <div className="flex items-center gap-1.5 pb-1">
        {colorNames.map((name) => (
          <button
            key={name}
            type="button"
            className={cn(
              "nodrag size-3.5 rounded-full border",
              COLORS[name],
              name === color && "ring-1 ring-foreground/60",
            )}
            title={`Make it ${name}`}
            aria-label={`Make it ${name}`}
            aria-pressed={name === color}
            onClick={() => updateNodeData(id, { color: name })}
          />
        ))}
        <button
          type="button"
          className="nodrag ml-auto text-muted-foreground hover:text-destructive"
          title="Delete note"
          aria-label="Delete note"
          onClick={() => void deleteElements({ nodes: [{ id }] })}
        >
          <XIcon className="size-4" />
        </button>
      </div>
      <textarea
        className="nodrag nowheel field-sizing-content block max-h-80 min-h-16 w-full resize-none bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        value={data.text ?? ""}
        placeholder="Write a note…"
        aria-label="Note"
        maxLength={4000}
        onChange={(e) => updateNodeData(id, { text: e.target.value })}
      />
    </div>
  );
}

export default memo(SansPlayNoteNode);
