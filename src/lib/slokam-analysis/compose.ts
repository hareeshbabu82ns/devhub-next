import { toDisplayScript } from "./source";
import type { SlokamAnalysisDoc, WordAnalysis } from "./types";
import { activeWords } from "./types";

/** The effective gloss string for a single word (custom > chosen > single). */
export function effectiveGloss(word: WordAnalysis): {
  text: string;
  language: string | null;
} {
  const custom = word.chosen.customGloss?.trim();
  if (custom) return { text: custom, language: null };
  const chosen = word.glosses.filter((g) => word.chosen.glossIds.includes(g.id));
  if (chosen.length > 0) {
    return {
      text: chosen.map((g) => g.text).join(" / "),
      language: chosen[0].language,
    };
  }
  if (word.glosses.length === 1) {
    return { text: word.glosses[0].text, language: word.glosses[0].language };
  }
  return { text: "", language: null };
}

/**
 * True when AI has a meaning to add for the word: there is none yet, it is in
 * another language than the reader wants, or the program took the first
 * dictionary entry. With `again`, also when the meaning is a suggestion of AI
 * itself that nobody accepted.
 */
export function needsAiMeaning(
  doc: SlokamAnalysisDoc,
  word: WordAnalysis,
  again = false,
): boolean {
  if (word.locked) return false;
  const { text, language } = effectiveGloss(word);
  if (!text) return true;
  // what the reader typed has no language of its own
  if (language === null) return false;
  if (language !== doc.meaningLanguage) return true;
  const byAi = word.glosses.some(
    (g) => g.origin === "ai" && word.chosen.glossIds.includes(g.id),
  );
  return word.chosen.glossBy === "auto" && (again || !byAi);
}

/** True while the sentence order is still that of the verse. */
export function isVerseOrder(doc: SlokamAnalysisDoc): boolean {
  const active = new Set(doc.activeWordIds);
  const order = doc.anvaya.items.flatMap((item) =>
    item.kind === "word" && active.has(item.wordId) ? [item.wordId] : [],
  );
  return order.every((id, i) => id === doc.activeWordIds[i]);
}

/** The effective gloss as shown on the page: Sanskrit glosses in the display script. */
export function displayGloss(doc: SlokamAnalysisDoc, word: WordAnalysis): string {
  const { text, language } = effectiveGloss(word);
  return language === "SAN"
    ? toDisplayScript(text, "SAN", doc.displayScheme)
    : text;
}

/**
 * Returns the dominant gloss language when it differs from `meaningLanguage`
 * so the UI can honestly label the literal draft (e.g. English glosses while
 * targeting a Telugu meaning).
 */
export function glossLanguageMismatch(doc: SlokamAnalysisDoc): string | null {
  const langs = new Map<string, number>();
  for (const word of activeWords(doc)) {
    const { language } = effectiveGloss(word);
    if (!language) continue;
    langs.set(language, (langs.get(language) ?? 0) + 1);
  }
  if (langs.size === 0) return null;
  const top = [...langs.entries()].sort((a, b) => b[1] - a[1])[0][0];
  return top !== doc.meaningLanguage ? top : null;
}

/**
 * Builds an instant deterministic literal draft from `anvaya.items` using each
 * word's active gloss (or `[surface]` placeholder when unresolved) and any
 * bracketed connectors. Sanskrit words appear in the chosen display script.
 */
export function composeLiteralDraft(doc: SlokamAnalysisDoc): string {
  const activeSet = new Set(doc.activeWordIds);
  const parts: string[] = [];
  for (const item of doc.anvaya.items) {
    if (item.kind === "connector") {
      const text = item.text.trim();
      if (text) parts.push(text);
      continue;
    }
    if (!activeSet.has(item.wordId)) continue;
    const word = doc.words[item.wordId];
    if (!word) continue;
    parts.push(
      displayGloss(doc, word) ||
        `[${toDisplayScript(word.surface, doc.sourceLanguage, doc.displayScheme)}]`,
    );
  }
  return parts
    .join(" ")
    .replace(/\s+([,.;:?!])/g, "$1")
    .trim();
}

/** Markdown table for `WORD_MEANING` EntityAnnotation. */
export function wordMeaningMarkdown(doc: SlokamAnalysisDoc): string {
  const words = activeWords(doc);
  if (words.length === 0) return "";
  const rows = words.map((w) => {
    const reading = w.chosen.readingId
      ? w.readings.find((r) => r.id === w.chosen.readingId)
      : w.readings[0];
    const stem = reading
      ? `${reading.isRoot ? "√" : ""}${reading.stem}${reading.tags.length ? ` (${reading.tags.join(", ")})` : ""}`
      : "—";
    const gloss = effectiveGloss(w).text || "—";
    return `| ${w.surface.replace(/\|/g, "\\|")} | ${stem.replace(/\|/g, "\\|")} | ${gloss.replace(/\|/g, "\\|")} |`;
  });
  return [
    "| पदम् | विश्लेषणम् | Meaning |",
    "| --- | --- | --- |",
    ...rows,
  ].join("\n");
}

/** Anvaya prose-order string for `ANVAYA` EntityAnnotation. */
export function anvayaText(doc: SlokamAnalysisDoc): string {
  const activeSet = new Set(doc.activeWordIds);
  return doc.anvaya.items
    .map((item) =>
      item.kind === "connector"
        ? `[${item.text.trim()}]`
        : activeSet.has(item.wordId)
          ? (doc.words[item.wordId]?.surface ?? "")
          : "",
    )
    .filter(Boolean)
    .join(" ")
    .trim();
}

/** Markdown summary of relations & grammar for `WORD_ANALYSIS` annotation. */
export function wordAnalysisMarkdown(doc: SlokamAnalysisDoc): string {
  const words = activeWords(doc);
  const lines = words.map((w) => {
    const reading = w.chosen.readingId
      ? w.readings.find((r) => r.id === w.chosen.readingId)
      : w.readings[0];
    const meta = reading
      ? `${reading.isRoot ? "√" : ""}${reading.stem}${reading.tags.length ? ` · ${reading.tags.join(", ")}` : ""}`
      : "unresolved";
    return `- **${w.surface}** — ${meta}`;
  });
  if (doc.parse?.relations.length) {
    lines.push("", "**Syntax relations**");
    for (const rel of doc.parse.relations) {
      const from = doc.words[rel.from]?.surface ?? rel.from;
      const to = doc.words[rel.to]?.surface ?? rel.to;
      lines.push(`- ${from} → ${to} (${rel.label})`);
    }
  }
  return lines.join("\n").trim();
}
