import type { SlokamAnalysisDoc } from "./types";

/**
 * Pure, runtime-agnostic 64-bit-ish hex digest (two independent FNV-1a lanes)
 * so hashing works identically in Node tests and browser Zustand stores.
 */
export function stableHash(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193 ^ 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return (
    (h1 >>> 0).toString(16).padStart(8, "0") +
    (h2 >>> 0).toString(16).padStart(8, "0")
  );
}

/** Hash of the canonical source verse text (normalised whitespace). */
export function hashSourceText(rawText: string): string {
  return stableHash(rawText.replace(/\r\n/g, "\n").trim());
}

/** Hash of an explicit ordered word list (call BEFORE firing async parse). */
export function hashWordList(
  words: Array<{ id: string; lineId: string; slp1: string; surface: string }>,
): string {
  return stableHash(
    words.map((w) => `${w.id}:${w.lineId}:${w.slp1}:${w.surface}`).join("|"),
  );
}

/** Hash of the active ordered words across ALL lines (invalidates `parse`). */
export function hashActiveWords(doc: SlokamAnalysisDoc): string {
  const list = doc.activeWordIds.map((id) => {
    const w = doc.words[id];
    return w
      ? { id, lineId: w.lineId, slp1: w.slp1, surface: w.surface }
      : { id, lineId: "", slp1: "", surface: "" };
  });
  return hashWordList(list);
}

/** Compact signature per active word for stale-meaning summaries. */
export function meaningInputSnapshot(
  doc: SlokamAnalysisDoc,
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const id of doc.activeWordIds) {
    const w = doc.words[id];
    if (!w) continue;
    const reading = w.chosen.readingId
      ? w.readings.find((r) => r.id === w.chosen.readingId)
      : w.readings[0];
    const glosses = w.chosen.customGloss?.trim()
      ? `manual:${w.chosen.customGloss.trim()}`
      : w.chosen.glossIds
          .map((gid) => w.glosses.find((g) => g.id === gid))
          .filter((g): g is NonNullable<typeof g> => Boolean(g))
          .map((g) => `${g.language}:${g.text}`)
          .join("+");
    out[id] = `${w.surface}|${reading?.stem ?? ""}|${glosses}`;
  }
  return out;
}

/** Names the words (or anvaya/language) that changed since `polishedInputs`. */
export function changedWordsSinceSynthesis(doc: SlokamAnalysisDoc): string[] {
  const prev = doc.meaning.polishedInputs;
  if (!prev) return [];
  const cur = meaningInputSnapshot(doc);
  const changed: string[] = [];
  const allIds = new Set([...Object.keys(prev), ...Object.keys(cur)]);
  for (const id of allIds) {
    if (prev[id] !== cur[id]) {
      const label =
        doc.words[id]?.surface ?? prev[id]?.split("|")[0] ?? id;
      if (label && !changed.includes(label)) changed.push(label);
    }
  }
  return changed;
}

/**
 * Hash of every semantic choice that feeds the composed meaning (active words,
 * chosen reading/root, chosen glosses/custom gloss, anvaya order & connectors,
 * parse relations, and target meaningLanguage). Completely ignores `canvas.*`.
 */
export function hashMeaningInputs(doc: SlokamAnalysisDoc): string {
  const wordParts = doc.activeWordIds.map((id) => {
    const w = doc.words[id];
    if (!w) return id;
    const reading = w.chosen.readingId
      ? w.readings.find((r) => r.id === w.chosen.readingId)
      : w.readings[0];
    const glosses = w.chosen.customGloss?.trim()
      ? [`manual:${w.chosen.customGloss.trim()}`]
      : w.chosen.glossIds
          .map((gid) => w.glosses.find((g) => g.id === gid))
          .filter((g): g is NonNullable<typeof g> => Boolean(g))
          .map((g) => `${g.language}:${g.text}`);
    return [
      w.id,
      w.slp1,
      reading ? `${reading.stem}:${reading.isRoot ? 1 : 0}:${reading.tags.join(",")}` : "",
      glosses.join("+"),
    ].join("~");
  });

  const activeSet = new Set(doc.activeWordIds);
  const anvayaParts = doc.anvaya.items
    .filter((item) => item.kind === "connector" || activeSet.has(item.wordId))
    .map((item) =>
      item.kind === "word" ? `w:${item.wordId}` : `c:${item.text.trim()}`,
    );
  const relParts = (doc.parse?.relations ?? []).map(
    (r) => `${r.from}->${r.to}:${r.label}`,
  );

  return stableHash(
    JSON.stringify({
      lang: doc.meaningLanguage,
      words: wordParts,
      anvaya: anvayaParts,
      relations: relParts,
    }),
  );
}

export function isSourceStale(
  doc: SlokamAnalysisDoc,
  currentSourceText: string,
): boolean {
  return doc.sourceHash !== hashSourceText(currentSourceText);
}

export function isParseStale(doc: SlokamAnalysisDoc): boolean {
  return !doc.parse || doc.parse.forHash !== hashActiveWords(doc);
}

export function isMeaningStale(doc: SlokamAnalysisDoc): boolean {
  return Boolean(
    doc.meaning.polishedText.trim() &&
      doc.meaning.polishedForHash !== hashMeaningInputs(doc),
  );
}
