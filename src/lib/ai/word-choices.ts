import { effectiveGloss } from "@/lib/slokam-analysis/compose";
import type { WordAnalysis, WordReading } from "@/lib/slokam-analysis/types";
import { firstJsonObject } from "./rag/text";

export type AiWordChoice = {
  wordId: string;
  meaning: string;
  /** One of the readings the word already has */
  readingId?: string;
};

export type AiWordChoices = {
  words: AiWordChoice[];
  /** All active words in prose order, when the model gave a complete one */
  order: string[] | null;
};

const MAX_CANDIDATES = 8;
const letter = (index: number) => String.fromCharCode(97 + index);

const describeReading = (r: WordReading) =>
  `${r.isRoot ? "√" : ""}${r.stem}${r.tags.length ? ` [${r.tags.join(", ")}]` : ""}`;

/** One word as the model gets it: a number, lettered readings, meanings */
export function describeCandidates(word: WordAnalysis, n: number): string {
  const readings = word.readings.slice(0, MAX_CANDIDATES);
  // a first dictionary entry taken by the program is not a choice
  const chosen =
    word.chosen.glossBy === "user" ? effectiveGloss(word).text : "";
  const chosenReading =
    word.chosen.readingBy === "user"
      ? readings.findIndex((r) => r.id === word.chosen.readingId)
      : -1;
  const others = word.glosses
    .slice(0, MAX_CANDIDATES)
    .map((g) => g.text)
    .filter((text) => text !== chosen);
  return [
    `${n}. ${word.surface}`,
    readings.length
      ? `   readings: ${readings.map((r, i) => `${letter(i)}) ${describeReading(r)}`).join("; ")}`
      : "",
    chosenReading >= 0
      ? `   the reader chose reading ${letter(chosenReading)}`
      : "",
    chosen ? `   chosen meaning: ${chosen}` : "",
    others.length ? `   dictionary meanings: ${others.join(" | ")}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

/** Reads the model's reply; whatever does not fit the verse is dropped. */
export function parseWordChoices(
  reply: string,
  words: WordAnalysis[],
): AiWordChoices {
  const json = firstJsonObject(reply) as {
    words?: unknown;
    order?: unknown;
  } | null;
  const seen = new Set<string>();
  const choices = (Array.isArray(json?.words) ? json.words : []).flatMap(
    (raw): AiWordChoice[] => {
      const item = (raw ?? {}) as Record<string, unknown>;
      const word = words[Number(item.n) - 1];
      const meaning =
        typeof item.meaning === "string"
          ? item.meaning.replace(/\s+/g, " ").trim().slice(0, 200)
          : "";
      if (!word || !meaning || seen.has(word.id)) return [];
      seen.add(word.id);
      const at =
        typeof item.reading === "string"
          ? item.reading.trim().toLowerCase().charCodeAt(0) - 97
          : -1;
      const readingId = word.readings.slice(0, MAX_CANDIDATES)[at]?.id;
      return [{ wordId: word.id, meaning, ...(readingId ? { readingId } : {}) }];
    },
  );

  const order = (Array.isArray(json?.order) ? json.order : []).flatMap(
    (n) => words[Number(n) - 1]?.id ?? [],
  );
  const complete =
    order.length === words.length && new Set(order).size === words.length;
  return { words: choices, order: complete ? order : null };
}
