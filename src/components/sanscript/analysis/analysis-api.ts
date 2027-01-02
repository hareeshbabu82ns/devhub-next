import type { AiSelection } from "@/lib/ai/config";
import type { AiWordChoices } from "@/lib/ai/word-choices";
import type { StudyTask } from "@/lib/ai/slokam-synthesis";
import type {
  SlokamAnalysisDoc,
  WordAnalysis,
  WordGloss,
  WordReading,
} from "@/lib/slokam-analysis/types";
import { readNdjsonStream } from "./stream-client";

/** Requests to the Sanskrit service and AI, for the Studio and Classic Lab. */

export const RUN_URL = "/api/analysis/run";
export const AI_URL = "/api/analysis/ai";
/** Words sent in one look-up */
const WORDS_PER_REQUEST = 60;

async function readService<T>(body: unknown, key: string, signal: AbortSignal) {
  let result: T | null = null;
  await readNdjsonStream<Record<string, unknown>>(
    RUN_URL,
    body,
    (ev) => {
      if (ev.type === "error") throw new Error(String(ev.error));
      if (key in ev) result = ev[key] as T;
    },
    signal,
  );
  return result as T | null;
}

/** The ways the Sanskrit service joins some words, most fully joined first */
export const fetchJoinedForms = async (
  sourceLanguage: string,
  words: string[],
  signal: AbortSignal,
) =>
  (await readService<string[]>(
    { mode: "join", sourceLanguage, words },
    "forms",
    signal,
  )) ?? [];

/** The ways the Sanskrit service splits one word */
export const fetchWordSplits = async (
  sourceLanguage: string,
  word: string,
  signal: AbortSignal,
) =>
  (await readService<string[][]>(
    { mode: "word-splits", sourceLanguage, word },
    "options",
    signal,
  )) ?? [];

export type WordEntries = {
  readings: WordReading[];
  glosses: WordGloss[];
  suggestedSplit?: [string, string][];
};

/** Looks words up in the grammar, the dictionaries and the library. */
export async function streamWords(
  sourceLanguage: string,
  words: WordAnalysis[],
  onWord: (wordId: string, entries: WordEntries) => void,
  signal: AbortSignal,
) {
  for (let i = 0; i < words.length; i += WORDS_PER_REQUEST) {
    await readNdjsonStream<
      Partial<WordEntries> & { type: string; wordId?: string; error?: string }
    >(
      RUN_URL,
      {
        mode: "words",
        sourceLanguage,
        words: words.slice(i, i + WORDS_PER_REQUEST).map((w) => ({
          id: w.id,
          surface: w.surface,
          existingReadings: w.readings,
          existingGlosses: w.glosses,
        })),
      },
      (ev) => {
        if (ev.type === "error" && ev.error) throw new Error(ev.error);
        if (ev.type !== "word" || !ev.wordId) return;
        onWord(ev.wordId, {
          readings: ev.readings ?? [],
          glosses: ev.glosses ?? [],
          suggestedSplit: ev.suggestedSplit,
        });
      },
      signal,
    );
  }
}

export async function postAi<T>(
  body: unknown,
  signal?: AbortSignal,
): Promise<T> {
  const res = await fetch(AI_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
  const json = (await res.json().catch(() => null)) as
    | (T & { error?: string })
    | null;
  if (!res.ok || !json || json.error) {
    throw new Error(json?.error || "The AI request failed");
  }
  return json;
}

/** AI picks the meaning of every word in its verse, and the prose order. */
export const chooseMeanings = (
  params: {
    doc: SlokamAnalysisDoc;
    /** The verse, whose stored translations then go along */
    entityId?: string;
    model: AiSelection | null;
  },
  signal: AbortSignal,
) => postAi<AiWordChoices>({ action: "choose", ...params }, signal);

/** Streams an AI answer about a piece of text; returns the model's name. */
export async function streamStudy(
  params: {
    task: StudyTask;
    text: string;
    question?: string;
    language: string;
    model: AiSelection | null;
  },
  onText: (text: string) => void,
  signal: AbortSignal,
): Promise<string> {
  let model = "";
  await readNdjsonStream<{
    type: string;
    text?: string;
    model?: string;
    error?: string;
  }>(
    AI_URL,
    { action: "study", ...params },
    (ev) => {
      if (ev.type === "meta" && ev.model) model = ev.model;
      if (ev.type === "delta" && ev.text) onText(ev.text);
      if (ev.type === "error") throw new Error(ev.error || "The AI request failed");
    },
    signal,
  );
  return model;
}
