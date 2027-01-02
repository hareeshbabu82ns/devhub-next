import type { AiConfig } from "./config";
import { chatComplete, chatStream } from "./client";
import { languageName } from "./fill";
import { firstJsonObject } from "./rag/text";
import {
  describeCandidates,
  parseWordChoices,
  type AiWordChoices,
} from "./word-choices";
import { effectiveGloss } from "@/lib/slokam-analysis/compose";
import {
  activeWords,
  type SlokamAnalysisDoc,
} from "@/lib/slokam-analysis/types";

function describeChoices(doc: SlokamAnalysisDoc): string {
  const wordLines = activeWords(doc).map((w, idx) => {
    const reading = w.chosen.readingId
      ? w.readings.find((r) => r.id === w.chosen.readingId)
      : w.readings[0];
    const gloss = effectiveGloss(w).text || "(unresolved)";
    const meta = reading
      ? `${reading.isRoot ? "√" : ""}${reading.stem}${reading.tags.length ? ` [${reading.tags.join(", ")}]` : ""}`
      : "no morphology";
    return `${idx + 1}. ${w.surface} — ${meta} — gloss: ${gloss}`;
  });

  const activeSet = new Set(doc.activeWordIds);
  const anvayaLine = doc.anvaya.items
    .filter((item) => item.kind === "connector" || activeSet.has(item.wordId))
    .map((item) =>
      item.kind === "connector"
        ? `[${item.text}]`
        : (doc.words[item.wordId]?.surface ?? ""),
    )
    .filter(Boolean)
    .join(" ");

  const relLines = (doc.parse?.relations ?? []).map((r) => {
    const from = doc.words[r.from]?.surface ?? r.from;
    const to = doc.words[r.to]?.surface ?? r.to;
    return `- ${from} -> ${to} (${r.label})`;
  });

  return [
    `Verse:\n${doc.source.rawText}`,
    `Chosen words & meanings:\n${wordLines.join("\n")}`,
    anvayaLine ? `Anvaya (prose order):\n${anvayaLine}` : "",
    relLines.length ? `Syntax relations:\n${relLines.join("\n")}` : "",
    doc.meaning.literalDraft ? `Literal draft:\n${doc.meaning.literalDraft}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}

/**
 * Streams a natural translation in `doc.meaningLanguage` strictly grounded in
 * the reader's chosen splits, roots, glosses, and anvaya order.
 */
export async function* streamSlokamSynthesis(
  config: AiConfig,
  doc: SlokamAnalysisDoc,
  signal?: AbortSignal,
): AsyncGenerator<string> {
  const targetLang = languageName(doc.meaningLanguage);
  const system = `You are a careful Sanskrit scholar turning a reader's chosen word-by-word analysis into a clear, faithful translation in ${targetLang}.
Rules:
- Follow the reader's chosen split, roots, glosses, and anvaya order strictly.
- Write 1 to 3 crisp, natural sentences in ${targetLang} (in its own script).
- Do NOT add commentary, praise, doctrine, or words not supported by the verse.
- Return ONLY the translation prose, with no headings or quotes.`;

  yield* chatStream(
    config,
    [
      { role: "system", content: system },
      { role: "user", content: describeChoices(doc) },
    ],
    signal,
  );
}

export type AiWordSuggestion = {
  splitParts: string[];
  stem: string;
  isRoot: boolean;
  tags: string[];
  gloss: string;
};

/**
 * On-click AI fallback for genuinely unknown words or hard compounds.
 * Output is visibly marked `origin: "ai"` by the caller.
 */
export async function suggestUnknownWord(
  config: AiConfig,
  params: {
    word: string;
    verseText: string;
    meaningLanguage: string;
  },
  signal?: AbortSignal,
): Promise<AiWordSuggestion | null> {
  const targetLang = languageName(params.meaningLanguage);
  const reply = await chatComplete(
    config,
    [
      {
        role: "system",
        content: `You help analyze one difficult Sanskrit word in a verse. Reply ONLY with a single JSON object:
{"splitParts": ["word1", "word2"], "stem": "lemma or root in Devanagari", "isRoot": false, "tags": ["case/number or tense"], "gloss": "short gloss in ${targetLang}"}
"splitParts" are the separate words or compound members in Devanagari, with the sandhi undone; leave it empty when the word is a single one.`,
      },
      {
        role: "user",
        content: `Verse:\n${params.verseText}\n\nWord to analyze: ${params.word}`,
      },
    ],
    signal,
    { temperature: 0.1 },
  );
  const json = firstJsonObject(reply) as Record<string, unknown> | null;
  if (!json) return null;
  const splitParts = Array.isArray(json.splitParts)
    ? json.splitParts.map((x) => String(x).trim()).filter(Boolean).slice(0, 6)
    : [];
  const tags = Array.isArray(json.tags)
    ? json.tags.map((x) => String(x).trim()).filter(Boolean).slice(0, 8)
    : [];
  return {
    splitParts,
    stem: typeof json.stem === "string" ? json.stem.trim().slice(0, 120) : "",
    isRoot: json.isRoot === true,
    tags,
    gloss: typeof json.gloss === "string" ? json.gloss.trim().slice(0, 200) : "",
  };
}

/**
 * Picks what each word means in this verse, written in the reader's language,
 * and the prose order (anvaya). The dictionaries' candidates, the grammar and
 * the verse's existing translations go along, so the model chooses rather
 * than guesses.
 */
export async function chooseWordMeanings(
  config: AiConfig,
  params: { doc: SlokamAnalysisDoc; translations: string[] },
  signal?: AbortSignal,
): Promise<AiWordChoices> {
  const { doc, translations } = params;
  const language = languageName(doc.meaningLanguage);
  const words = activeWords(doc);
  const relations = (doc.parse?.relations ?? []).flatMap((r) => {
    const from = words.findIndex((w) => w.id === r.from);
    const to = words.findIndex((w) => w.id === r.to);
    return from < 0 || to < 0 ? [] : [`${to + 1} is ${r.label} of ${from + 1}`];
  });
  const reply = await chatComplete(
    config,
    [
      {
        role: "system",
        content: `You are a careful Sanskrit scholar helping a reader work out a verse word by word. Reply ONLY with a single JSON object:
{"words": [{"n": 1, "reading": "a", "meaning": "..."}], "order": [3, 1, 2]}
Rules:
- "words" has one entry for every numbered word.
- "meaning" is what that word means in this verse: one to five words in ${language}, in the script of that language, showing its case or tense. No explanations.
- Where the reader has chosen a meaning, give that same meaning in ${language}.
- Otherwise prefer a dictionary meaning that fits the verse, and give your own only when none fits.
- "reading" is the letter of the reading that fits. Leave it out when there are none.
- "order" has every word number once, in prose order (anvaya) as a Sanskrit commentator would read the verse.`,
      },
      {
        role: "user",
        content: [
          `Verse:\n${doc.source.rawText}`,
          translations.length
            ? `Existing translations of the whole verse, for reference:\n${translations.join("\n---\n")}`
            : "",
          `Words:\n${words.map((w, i) => describeCandidates(w, i + 1)).join("\n")}`,
          relations.length ? `Grammatical relations:\n${relations.join("\n")}` : "",
        ]
          .filter(Boolean)
          .join("\n\n"),
      },
    ],
    signal,
    { temperature: 0.1 },
  );
  return parseWordChoices(reply, words);
}

export const STUDY_TASKS = ["translate", "words", "explain", "question"] as const;
export type StudyTask = (typeof STUDY_TASKS)[number];

/** Streams an answer about any piece of Sanskrit, for the AI tool of Classic Lab. */
export async function* streamSanskritStudy(
  config: AiConfig,
  params: { task: StudyTask; text: string; question?: string; language: string },
  signal?: AbortSignal,
): AsyncGenerator<string> {
  const language = languageName(params.language);
  const task = {
    translate: `Translate the text into clear, faithful ${language}. Return only the translation.`,
    words: `List every word of the text in order, with the sandhi undone. For each word give the stem or root, the grammar and the meaning in ${language}, as a Markdown list with one line per word.`,
    explain: `Explain the text to a learner in ${language}: what it says, the grammar that matters, and any compound worth opening up. Keep it under 200 words.`,
    question: `Answer the reader's question about the text in ${language}. Say so when the text does not settle it.`,
  }[params.task];
  yield* chatStream(
    config,
    [
      {
        role: "system",
        content: `You are a careful Sanskrit scholar. The text may be written in any script.\n${task}`,
      },
      {
        role: "user",
        content: `Text:\n${params.text}${
          params.task === "question" && params.question
            ? `\n\nQuestion: ${params.question}`
            : ""
        }`,
      },
    ],
    signal,
  );
}
