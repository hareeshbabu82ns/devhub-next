"use client";

import React, {
  useCallback,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import { Handle, Position, useNodesData, useReactFlow } from "@xyflow/react";
import { ZapIcon } from "lucide-react";
import { BaseNode } from "@/components/graph/BaseNode";
import {
  NodeHeader,
  NodeHeaderAction,
  NodeHeaderActions,
  NodeHeaderClearAction,
  NodeHeaderDeleteAction,
  NodeHeaderExecuteAction,
  NodeHeaderIcon,
  NodeHeaderTitle,
} from "@/components/graph/NodeHeader";
import { NodeStatusIndicator } from "@/components/graph/NodeStatusIndicator";
import TextInputHandle from "@/components/graph/TextInputHandle";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { textFont } from "@/lib/slokam-analysis/source";
import { cn } from "@/lib/utils";
import {
  TRANSLITERATION_SCHEME_LABELS,
  TRANSLITERATION_SCHEMES,
  TransliterationScheme,
} from "@/types/sanscript";
import useSansPlayStore from "./sans-play-store";
import { textPatch } from "./graph-tools";
import type { GraphData } from "./results";

/** A tool that follows its input waits this long after the last change */
const AUTO_RUN_MS = 800;

/** Fields every tool node keeps in its data */
export type SansPlayToolData = {
  text: string;
  schemeFrom: TransliterationScheme;
  schemeTo: TransliterationScheme;
};

export function SchemeSelect({
  value,
  onChange,
  label,
}: {
  value: TransliterationScheme;
  onChange: (scheme: TransliterationScheme) => void;
  label: string;
}) {
  return (
    <Select
      value={value}
      onValueChange={(val) => onChange(val as TransliterationScheme)}
    >
      <SelectTrigger className="nodrag min-w-0 flex-1" aria-label={label}>
        <SelectValue placeholder={label} />
      </SelectTrigger>
      <SelectContent>
        {TRANSLITERATION_SCHEMES.map((scheme) => (
          <SelectItem key={scheme} value={scheme}>
            {TRANSLITERATION_SCHEME_LABELS[scheme]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** Input scheme and output scheme side by side */
export function SchemePair({ id, data }: { id: string; data: SansPlayToolData }) {
  const { updateNodeData } = useReactFlow();
  return (
    <div className="flex items-center gap-2">
      <SchemeSelect
        label="Input scheme"
        value={data.schemeFrom}
        onChange={(schemeFrom) => updateNodeData(id, { schemeFrom })}
      />
      <span className="text-muted-foreground" aria-hidden>
        →
      </span>
      <SchemeSelect
        label="Output scheme"
        value={data.schemeTo}
        onChange={(schemeTo) => updateNodeData(id, { schemeTo })}
      />
    </div>
  );
}

/** What "Strict" does, for the tooltip of every tool that offers it */
export const STRICT_HINT =
  "Take the text exactly as typed instead of normalising it (punctuation, digits, final visarga / anusvara); word forms then keep a final s / r instead of a visarga";

export function LimitSlider({
  id,
  limit,
  max = 10,
  field = "limit",
  label = "Results",
  title,
}: {
  id: string;
  limit: number;
  max?: number;
  /** Field of the node's data the slider edits */
  field?: string;
  label?: string;
  title?: string;
}) {
  const { updateNodeData } = useReactFlow();
  return (
    <label className="flex flex-1 items-center gap-2 text-sm" title={title}>
      <span className="w-16 shrink-0 text-muted-foreground">
        {label} {limit}
      </span>
      <Input
        type="range"
        min="1"
        max={max}
        value={limit}
        className="nodrag px-0"
        onChange={(e) =>
          updateNodeData(id, { [field]: Number(e.target.value) })
        }
      />
    </label>
  );
}

export function NodeCheckbox({
  id,
  field,
  checked,
  label,
  title,
}: {
  id: string;
  field: string;
  checked: boolean;
  label: string;
  title?: string;
}) {
  const { updateNodeData } = useReactFlow();
  const htmlId = `${id}-${field}`;
  return (
    <div className="flex items-center gap-1.5" title={title}>
      <Checkbox
        id={htmlId}
        className="nodrag"
        checked={checked}
        onCheckedChange={(value) => updateNodeData(id, { [field]: !!value })}
      />
      <Label htmlFor={htmlId} className="text-sm font-normal">
        {label}
      </Label>
    </div>
  );
}

/** Shared show / clear handlers for a tool node's result nodes */
export function useToolNodeResults(id: string) {
  const setResults = useSansPlayStore((state) => state.setResults);
  const removeChildNodes = useSansPlayStore((state) => state.removeChildNodes);

  const clearResults = useCallback(
    () => removeChildNodes(id),
    [id, removeChildNodes],
  );
  // the canvas aligns and frames the new nodes once they are measured
  const showResults = useCallback(
    (graph: GraphData) => setResults(id, graph),
    [id, setResults],
  );
  return { clearResults, showResults };
}

/**
 * Lets the canvas run this tool ("Run all"), and runs it by itself when its
 * input or options change while "Run on change" is on.
 */
function useToolRuns(
  id: string,
  text: string,
  isLoading: boolean,
  onRun: () => void,
  canAutoRun: boolean,
) {
  const data = useNodesData(id)?.data ?? {};
  const { autoRun: stored, ...input } = data;
  const autoRun = canAutoRun && !!stored;
  const inputKey = JSON.stringify(input);
  const runRef = useRef(onRun);
  useEffect(() => {
    runRef.current = onRun;
  });
  // what the results on the canvas belong to; a reopened canvas has them
  const ranFor = useRef<string | null>(autoRun ? inputKey : null);
  useEffect(() => {
    if (!autoRun) {
      ranFor.current = null;
      return;
    }
    if (ranFor.current === inputKey || !text.trim()) return;
    const timer = setTimeout(() => {
      ranFor.current = inputKey;
      runRef.current();
    }, AUTO_RUN_MS);
    return () => clearTimeout(timer);
  }, [autoRun, inputKey, text]);

  const run = () => {
    // run by hand just now: no need to do it again by itself
    if (autoRun) ranFor.current = inputKey;
    onRun();
  };
  const registerRunner = useSansPlayStore((state) => state.registerRunner);
  useEffect(() => registerRunner(id, { run, loading: isLoading }));
  return { autoRun, run };
}

interface SansPlayToolNodeProps {
  id: string;
  title: string;
  icon: ReactNode;
  text: string;
  placeholder: string;
  isLoading: boolean;
  error?: Error | null;
  /** Message shown when a run succeeded but produced nothing */
  emptyMessage?: string | null;
  onRun: () => void;
  onClear: () => void;
  /** Separator used when several nodes feed the text handle */
  inputDelimiter?: string;
  /** Max number of nodes that can feed the text handle (-1: unlimited) */
  inputLimit?: number;
  /** False for tools that should only run when asked to */
  canAutoRun?: boolean;
  /** For tools that show what they are doing: not covered while they run */
  showsProgress?: boolean;
  children?: ReactNode;
}

/**
 * Frame shared by every playground tool: header with run / clear / delete,
 * the text field (fed by typing or by connected nodes), the tool's own
 * options, and the outcome of the last run.
 */
export function SansPlayToolNode({
  id,
  title,
  icon,
  text,
  placeholder,
  isLoading,
  error,
  emptyMessage,
  onRun,
  onClear,
  inputDelimiter = " ",
  inputLimit = -1,
  canAutoRun = true,
  showsProgress = false,
  children,
}: SansPlayToolNodeProps) {
  const { updateNodeData } = useReactFlow();
  const feedText = useSansPlayStore((state) => state.feedText);
  const { autoRun, run } = useToolRuns(
    id,
    text,
    isLoading,
    onRun,
    canAutoRun,
  );

  const onConnectedText = useCallback(
    (value: string) => {
      if (value && value !== text) feedText(id, value);
    },
    [id, feedText, text],
  );

  return (
    <NodeStatusIndicator
      status={
        isLoading && !showsProgress ? "loading" : error ? "error" : "initial"
      }
    >
      <BaseNode className="w-[300px] p-0">
        <NodeHeader className="border-b rounded-t-md bg-muted text-sidebar-foreground">
          <NodeHeaderIcon>
            {isLoading && showsProgress ? <Spinner /> : icon}
          </NodeHeaderIcon>
          <NodeHeaderTitle>{title}</NodeHeaderTitle>
          <NodeHeaderActions>
            <NodeHeaderDeleteAction />
            <NodeHeaderClearAction onClick={onClear} />
            {canAutoRun && (
              <NodeHeaderAction
                label={autoRun ? "Stop running on change" : "Run on change"}
                aria-pressed={autoRun}
                className={cn(autoRun && "text-primary [&_svg]:fill-current")}
                onClick={() => updateNodeData(id, { autoRun: !autoRun })}
              >
                <ZapIcon />
              </NodeHeaderAction>
            )}
            <NodeHeaderExecuteAction
              onClick={run}
              className={cn(error && "text-red-500")}
            />
          </NodeHeaderActions>
        </NodeHeader>
        <div className="flex flex-col gap-2 px-2 py-3">
          <Input
            onChange={(evt) =>
              updateNodeData(id, (node) =>
                textPatch(node.data, evt.target.value),
              )
            }
            onKeyDown={(evt) => {
              if (evt.key === "Enter" && text.trim() && !isLoading) run();
            }}
            value={text}
            placeholder={placeholder}
            aria-label={placeholder}
            type="search"
            autoFocus
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck="false"
            maxLength={500}
            className={cn("nodrag", textFont(text))}
          />
          {children}
          {error && (
            <p className="break-words text-xs text-destructive">
              {error.message}
            </p>
          )}
          {!error && emptyMessage && (
            <p className="text-xs text-muted-foreground">{emptyMessage}</p>
          )}
        </div>
        <TextInputHandle
          id="text"
          onChange={onConnectedText}
          delimiter={inputDelimiter}
          limit={inputLimit}
        />
        <Handle type="source" position={Position.Right} />
      </BaseNode>
    </NodeStatusIndicator>
  );
}
