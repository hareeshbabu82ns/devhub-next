import type { StudyTask } from "@/lib/ai/slokam-synthesis";
import { displayGloss } from "@/lib/slokam-analysis/compose";
import {
  displayTags,
  toDisplayScript,
  typedToDevanagari,
} from "@/lib/slokam-analysis/source";
import type { SlokamAnalysisDoc } from "@/lib/slokam-analysis/types";
import { TransliterationScheme } from "@/types/sanscript";
import type { ResultItem } from "./results";

/** Settings and results of the tools that look words up and ask AI */

/* ---------- Ask AI ---------- */

export const AI_TASKS: { value: StudyTask; label: string; result: string }[] = [
  { value: "translate", label: "Translate", result: "Translation" },
  { value: "words", label: "Word by word", result: "Word by word" },
  { value: "explain", label: "Explain the text", result: "Explanation" },
  { value: "question", label: "Answer my question", result: "Answer" },
];

/** Longest text an AI request takes */
export const MAX_AI_TEXT = 4000;

export type SansPlayAiData = {
  text: string;
  task: StudyTask;
  question: string;
  /** Language of the answer; empty for the meaning language of the app */
  language: string;
};

export const defaultAiNodeData: SansPlayAiData = {
  text: "",
  task: "translate",
  question: "",
  language: "",
};

/** An AI answer as a result that other tools can be fed with */
export function aiResult(
  data: Pick<SansPlayAiData, "task" | "question">,
  answer: string,
  model: string,
): ResultItem {
  const subTitle = model || undefined;
  if (data.task === "translate") {
    return { kind: "text", label: answer, subTitle };
  }
  const title = AI_TASKS.find((t) => t.value === data.task)?.result ?? "Answer";
  return {
    kind: "text",
    label: data.task === "question" ? data.question.trim() || title : title,
    subTitle,
    description: answer,
    text: answer,
  };
}

/* ---------- Word Meanings ---------- */

/** Words looked up in one run */
export const MAX_WORDS = 60;
/** Other meanings listed with the one that was chosen */
const MAX_OTHERS = 6;

export type SansPlayWordMeaningsData = {
  text: string;
  schemeFrom: TransliterationScheme;
  schemeTo: TransliterationScheme;
  /** AI picks the meaning that fits and puts it in the meaning language */
  withAi: boolean;
  language: string;
};

export const defaultWordMeaningsNodeData: SansPlayWordMeaningsData = {
  text: "",
  schemeFrom: TransliterationScheme.IAST,
  schemeTo: TransliterationScheme.IAST,
  withAi: false,
  language: "",
};

/** The words of a text in Devanagari, without dandas, digits and the like */
export const studyWords = (
  text: string,
  scheme: TransliterationScheme,
): string[] =>
  typedToDevanagari(text.replace(/,/g, " "), scheme)
    .replace(/[।॥|0-9०-९.;:?!()[\]{}"“”]/g, " ")
    .split(/\s+/)
    .filter((word) => /[\u0904-\u0939\u0958-\u0961]/.test(word))
    .slice(0, MAX_WORDS);

/** Every word with its grammar and meanings, and what they say together */
export function meaningItems(doc: SlokamAnalysisDoc): ResultItem[] {
  const scheme = doc.displayScheme;
  const show = (text: string) => toDisplayScript(text, "SAN", scheme);
  const words = doc.activeWordIds.flatMap((id) => doc.words[id] ?? []);
  const items = words.map((word, i): ResultItem => {
    const reading =
      word.readings.find((r) => r.id === word.chosen.readingId) ??
      word.readings[0];
    const meaning = displayGloss(doc, word);
    const others = word.glosses
      .filter((g) => !word.chosen.glossIds.includes(g.id) && g.text !== meaning)
      .slice(0, MAX_OTHERS)
      .map((g) => `${g.text}${g.dict ? ` (${g.dict})` : ""}`);
    return {
      kind: "word",
      label: show(word.surface),
      index: i + 1,
      root: reading?.isRoot ? show(reading.stem) : undefined,
      subTitle: reading && !reading.isRoot ? show(reading.stem) : undefined,
      tags: displayTags(reading?.tags ?? [], scheme),
      description:
        [
          meaning && `**${meaning}**`,
          others.length > 0 && `${meaning ? "also: " : ""}${others.join("; ")}`,
        ]
          .filter(Boolean)
          .join(" · ") || undefined,
    };
  });
  const anyMeaning = words.some((word) => displayGloss(doc, word));
  return anyMeaning && words.length > 1
    ? [
        {
          kind: "text",
          label: doc.meaning.literalDraft,
          subTitle: "Literal draft",
        },
        ...items,
      ]
    : items;
}
