"use client";

import React, { useState } from "react";
import { useReactFlow, type Node, type NodeProps } from "@xyflow/react";
import { BookOpenTextIcon, SquareIcon } from "lucide-react";

import { useAiModels } from "@/components/features/ai/use-ai-models";
import {
  chooseMeanings,
  streamWords,
} from "@/components/sanscript/analysis/analysis-api";
import { createAnalysisStore } from "@/components/sanscript/analysis/analysis-store";
import {
  MeaningLanguageSelect,
  ModelPicker,
} from "@/components/sanscript/analysis/studio-parts";
import { Button } from "@/components/ui/button";
import { useMeaningLanguageAtomValue } from "@/hooks/use-config";
import { createEmptyDoc } from "@/lib/slokam-analysis/seed-from-sahitya";
import { activeWords } from "@/lib/slokam-analysis/types";
import {
  meaningItems,
  studyWords,
  type SansPlayWordMeaningsData,
} from "./lab-study";
import { buildItemResults } from "./results";
import {
  NodeCheckbox,
  SansPlayToolNode,
  SchemePair,
  useToolNodeResults,
} from "./sans-play-tool-node";
import { hasLeft, useLabRun } from "./use-lab-run";

/**
 * Looks up every word of a split at once: its grammar and its meaning from the
 * dictionaries and the imported verses, and the literal draft they make.
 * With AI, the meaning that fits and the prose order as well. It works on a
 * small analysis of its own, by the same rules as the Studio.
 */
function SansPlayWordMeaningsNode({
  id,
  data,
}: NodeProps<Node<SansPlayWordMeaningsData>>) {
  const { updateNodeData } = useReactFlow();
  const appLanguage = useMeaningLanguageAtomValue();
  const language = data.language || appLanguage;
  const { selection } = useAiModels();
  const { clearResults, showResults } = useToolNodeResults(id);
  const { start, stop, isLoading, error } = useLabRun();
  const [note, setNote] = useState<string | null>(null);

  const onRun = () => {
    const words = studyWords(data.text, data.schemeFrom);
    if (words.length === 0) {
      setNote("No Sanskrit words found in the text");
      return;
    }
    setNote(null);
    clearResults();
    void start(async (signal) => {
      const study = createAnalysisStore();
      study.getState().hydrate({
        doc: createEmptyDoc({
          rawText: words.join(" "),
          sourceLanguage: "SAN",
          displayScheme: data.schemeTo,
          meaningLanguage: language,
        }),
        branch: null,
        branches: [],
        versions: [],
      });
      const doc = () => study.getState().doc!;
      study.getState().setCustomLineSplit(doc().source.lines[0].id, words);

      let answered = 0;
      const total = doc().activeWordIds.length;
      try {
        await streamWords(
          "SAN",
          activeWords(doc()),
          (wordId, entries) => {
            study.getState().applyWordResolution(wordId, entries);
            answered++;
            setNote(`${answered} of ${total} words looked up`);
          },
          signal,
        );
        if (data.withAi) {
          setNote("AI is picking the meanings that fit…");
          const choices = await chooseMeanings(
            { doc: doc(), model: selection },
            signal,
          );
          study.getState().applyAiChoices(choices);
        }
      } finally {
        setNote(null);
        // the words that were found are shown even when a later step failed
        if (answered > 0 && !hasLeft(signal)) {
          showResults(buildItemResults(id, meaningItems(doc()), data.schemeTo));
        }
      }
    });
  };

  return (
    <SansPlayToolNode
      id={id}
      title="Word Meanings"
      icon={<BookOpenTextIcon />}
      text={data.text}
      placeholder="words, with a space between..."
      isLoading={isLoading}
      error={error}
      emptyMessage={note}
      onRun={onRun}
      onClear={clearResults}
      canAutoRun={!data.withAi}
      showsProgress
    >
      <SchemePair id={id} data={data} />
      <NodeCheckbox
        id={id}
        field="withAi"
        checked={!!data.withAi}
        label="Let AI pick the meanings"
        title="AI picks the meaning that fits these words, in your language, and puts them in prose order"
      />
      {data.withAi && (
        <div className="flex items-center gap-2">
          <MeaningLanguageSelect
            value={language}
            onChange={(value) => updateNodeData(id, { language: value })}
            className="nodrag w-28"
          />
          <div className="nodrag min-w-0 flex-1">
            <ModelPicker className="w-full" disabled={isLoading} />
          </div>
        </div>
      )}
      {isLoading && (
        <Button
          size="sm"
          variant="outline"
          className="nodrag self-start"
          onClick={stop}
        >
          <SquareIcon />
          Stop
        </Button>
      )}
    </SansPlayToolNode>
  );
}

export default SansPlayWordMeaningsNode;
