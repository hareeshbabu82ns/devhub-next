"use client";

import React, { useState } from "react";
import { useReactFlow, type Node, type NodeProps } from "@xyflow/react";
import { SparklesIcon, SquareIcon } from "lucide-react";

import { useAiModels } from "@/components/features/ai/use-ai-models";
import { streamStudy } from "@/components/sanscript/analysis/analysis-api";
import {
  MeaningLanguageSelect,
  ModelPicker,
} from "@/components/sanscript/analysis/studio-parts";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useMeaningLanguageAtomValue } from "@/hooks/use-config";
import { textFont } from "@/lib/slokam-analysis/source";
import { cn } from "@/lib/utils";
import { AI_TASKS, aiResult, MAX_AI_TEXT, type SansPlayAiData } from "./lab-study";
import { buildItemResults } from "./results";
import { SansPlayToolNode, useToolNodeResults } from "./sans-play-tool-node";
import { hasLeft, useLabRun } from "./use-lab-run";

/** Asks an AI model about a text: a translation, its words, or a question. */
function SansPlayAiNode({ id, data }: NodeProps<Node<SansPlayAiData>>) {
  const { updateNodeData } = useReactFlow();
  const appLanguage = useMeaningLanguageAtomValue();
  const language = data.language || appLanguage;
  const { selection } = useAiModels();
  const { clearResults, showResults } = useToolNodeResults(id);
  const { start, stop, isLoading, error } = useLabRun();
  /** The answer while it is being written */
  const [draft, setDraft] = useState("");
  const [note, setNote] = useState<string | null>(null);

  const onRun = () => {
    const text = data.text.trim().slice(0, MAX_AI_TEXT);
    if (!text || isLoading) return;
    if (data.task === "question" && !data.question.trim()) {
      setNote("Write your question first");
      return;
    }
    setNote(null);
    clearResults();
    void start(async (signal) => {
      let answer = "";
      let model = "";
      try {
        model = await streamStudy(
          {
            task: data.task,
            text,
            question: data.question.trim() || undefined,
            language,
            model: selection,
          },
          (delta) => {
            answer += delta;
            setDraft(answer);
          },
          signal,
        );
      } finally {
        setDraft("");
        // what was written before a stop or a lost connection is kept
        if (answer.trim() && !hasLeft(signal)) {
          showResults(
            buildItemResults(id, [
              aiResult(data, answer.trim(), model || (selection?.model ?? "")),
            ]),
          );
        }
      }
      if (!answer.trim()) setNote("The model gave no answer. Try another model.");
    });
  };

  return (
    <SansPlayToolNode
      id={id}
      title="Ask AI"
      icon={<SparklesIcon />}
      text={data.text}
      placeholder="text in any script..."
      isLoading={isLoading}
      error={error}
      emptyMessage={note}
      onRun={onRun}
      onClear={clearResults}
      // every run costs something, so it only runs when asked to
      canAutoRun={false}
      showsProgress
    >
      <div className="flex items-center gap-2">
        <Select
          value={data.task}
          onValueChange={(task) => updateNodeData(id, { task })}
        >
          <SelectTrigger
            className="nodrag min-w-0 flex-1"
            aria-label="What to ask"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {AI_TASKS.map((task) => (
              <SelectItem key={task.value} value={task.value}>
                {task.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <MeaningLanguageSelect
          value={language}
          onChange={(value) => updateNodeData(id, { language: value })}
          className="nodrag w-28"
        />
      </div>
      {data.task === "question" && (
        <Textarea
          value={data.question}
          onChange={(e) => updateNodeData(id, { question: e.target.value })}
          placeholder="Your question about the text"
          aria-label="Your question about the text"
          rows={2}
          maxLength={1000}
          className="nodrag nowheel resize-none"
        />
      )}
      <div className="flex items-center gap-2">
        <div className="nodrag min-w-0 flex-1">
          <ModelPicker className="w-full" disabled={isLoading} />
        </div>
        {isLoading && (
          <Button size="sm" variant="outline" className="nodrag" onClick={stop}>
            <SquareIcon />
            Stop
          </Button>
        )}
      </div>
      {draft && (
        <p
          className={cn(
            "nowheel nodrag max-h-40 overflow-y-auto whitespace-pre-wrap rounded-md border bg-background p-2 text-sm",
            textFont(draft),
          )}
          aria-live="polite"
        >
          {draft}
        </p>
      )}
    </SansPlayToolNode>
  );
}

export default SansPlayAiNode;
