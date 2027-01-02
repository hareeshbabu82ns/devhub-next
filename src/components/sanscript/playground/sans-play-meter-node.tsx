"use client";

import React, { useState } from "react";
import { type Node, type NodeProps } from "@xyflow/react";
import { DrumIcon } from "lucide-react";

import { useVerseMeter } from "@/hooks/use-sanskrit-utils";
import { detectMetre, syllableWeights } from "@/lib/sanscript/metre";
import { toDisplayScript } from "@/lib/slokam-analysis/source";
import { TransliterationScheme } from "@/types/sanscript";
import { APP_LANGUAGE_OF_SCHEME } from "./graph-tools";
import { buildItemResults, type ResultItem } from "./results";
import {
  SansPlayToolData,
  SansPlayToolNode,
  SchemePair,
  useToolNodeResults,
} from "./sans-play-tool-node";

export type SansPlayMeterData = SansPlayToolData;

export const defaultMeterNodeData: SansPlayMeterData = {
  text: "",
  schemeFrom: TransliterationScheme.IAST,
  schemeTo: TransliterationScheme.IAST,
};

/** The lines of a verse, and the name of its metre when it has one */
function readMetre(data: SansPlayMeterData) {
  const script = APP_LANGUAGE_OF_SCHEME[data.schemeFrom];
  const lines = data.text
    .split(/[\n।॥|]+/)
    .map((line) => line.trim())
    .filter((line) => syllableWeights(line, script));
  const metre = detectMetre(lines, script);
  const name: ResultItem[] = metre?.name
    ? [
        {
          kind: "text",
          label: toDisplayScript(metre.name, "SAN", data.schemeTo),
          subTitle: "Metre",
          tags: [`${metre.quarters.length} quarters`, `${metre.syllables} syllables`],
        },
      ]
    : [];
  return { script, lines, name };
}

const numbered = (items: ResultItem[]) =>
  items.length > 1
    ? items.map((item, index) => ({ ...item, index: index + 1 }))
    : items;

/**
 * The metre of a verse, and the syllable weights of each line: G for guru
 * (heavy), L for laghu (light). Lines end at a line break or a danda. The name
 * is found in the browser, and so are the weights when the service is away.
 */
function SansPlayMeterNode({ id, data }: NodeProps<Node<SansPlayMeterData>>) {
  const { scan, isLoading, error } = useVerseMeter();
  const { clearResults, showResults } = useToolNodeResults(id);
  const [note, setNote] = useState<string | null>(null);
  const [counted, setCounted] = useState(false);

  const onRun = () => {
    clearResults();
    setNote(null);
    setCounted(false);
    const { script, lines, name } = readMetre(data);
    scan(data, {
      onSuccess: (scanned) => {
        if (scanned.length === 0) setNote("No syllables found");
        else if (name.length === 0) setNote("No known metre has this pattern");
        showResults(
          buildItemResults(
            id,
            [
              ...name,
              ...numbered(
                scanned.map((line) => ({
                  kind: "text",
                  label: line.text,
                  subTitle: line.pattern,
                  tags: [`${line.syllables} syllables`],
                })),
              ),
            ],
            data.schemeTo,
          ),
        );
      },
      onError: () => {
        if (lines.length === 0) return;
        setCounted(true);
        setNote("The Sanskrit service did not answer, so this was counted here.");
        showResults(
          buildItemResults(
            id,
            [
              ...name,
              ...numbered(
                lines.map((line) => {
                  const weights = syllableWeights(line, script);
                  return {
                    kind: "text",
                    label: line,
                    subTitle: weights,
                    tags: [`${weights.length} syllables`],
                  };
                }),
              ),
            ],
            data.schemeFrom,
          ),
        );
      },
    });
  };

  return (
    <SansPlayToolNode
      id={id}
      title="Meter"
      icon={<DrumIcon />}
      text={data.text}
      placeholder="verse, lines divided by a danda..."
      isLoading={isLoading}
      error={counted ? null : error}
      emptyMessage={note}
      onRun={onRun}
      onClear={clearResults}
      inputDelimiter=" । "
    >
      <SchemePair id={id} data={data} />
    </SansPlayToolNode>
  );
}

export default SansPlayMeterNode;
