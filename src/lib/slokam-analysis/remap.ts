import { toNormalizedSlp1 } from "./source";
import type { AnvayaItem, SlokamAnalysisDoc, WordAnalysis } from "./types";

/**
 * Rebuilds the word list for a single line after the user switches split
 * candidate or edits tokens, preserving existing WordAnalysis entries
 * (readings, glosses, choices, locks) via two-pass one-to-one matching:
 *   1. Exact (slp1, position) match within the line
 *   2. Nearest unmatched position for the same slp1 (handles repeated ca/tat)
 */
export function remapLineWords(params: {
  lineId: string;
  newTokens: string[];
  sourceLanguage: string;
  existingWords: Record<string, WordAnalysis>;
  existingLineWordIds: string[];
  makeId: () => string;
}): {
  words: Record<string, WordAnalysis>;
  lineWordIds: string[];
  reusedCount: number;
} {
  const { lineId, newTokens, sourceLanguage, existingWords, existingLineWordIds, makeId } = params;
  const oldPool = existingLineWordIds
    .map((id) => existingWords[id])
    .filter((w): w is WordAnalysis => Boolean(w) && !w.parentId);

  const usedOld = new Set<string>();
  const matchedOld: Array<WordAnalysis | null> = newTokens.map(() => null);
  const newSlp = newTokens.map((t) => toNormalizedSlp1(t, sourceLanguage));

  // Pass 1: exact (slp1, position)
  newTokens.forEach((_tok, pos) => {
    const slp = newSlp[pos];
    if (!slp) return;
    const hit = oldPool.find(
      (o) => !usedOld.has(o.id) && o.slp1 === slp && o.position === pos,
    );
    if (hit) {
      usedOld.add(hit.id);
      matchedOld[pos] = hit;
    }
  });

  // Pass 2: nearest position for same slp1 (one-to-one)
  newTokens.forEach((_tok, pos) => {
    if (matchedOld[pos]) return;
    const slp = newSlp[pos];
    if (!slp) return;
    const candidates = oldPool
      .filter((o) => !usedOld.has(o.id) && o.slp1 === slp)
      .sort((a, b) => Math.abs(a.position - pos) - Math.abs(b.position - pos));
    if (candidates[0]) {
      usedOld.add(candidates[0].id);
      matchedOld[pos] = candidates[0];
    }
  });

  const nextWords: Record<string, WordAnalysis> = { ...existingWords };
  const lineWordIds: string[] = [];
  let reusedCount = 0;

  newTokens.forEach((rawToken, pos) => {
    const surface = rawToken.trim();
    if (!surface) return;
    const prev = matchedOld[pos];
    if (prev) {
      reusedCount++;
      nextWords[prev.id] = {
        ...prev,
        lineId,
        surface,
        slp1: newSlp[pos],
        position: pos,
      };
      // If this word was previously sub-split into children, keep the active children
      if (prev.childIds?.length && prev.childIds.every((cid) => nextWords[cid])) {
        lineWordIds.push(...prev.childIds);
      } else {
        lineWordIds.push(prev.id);
      }
      return;
    }

    const id = makeId();
    nextWords[id] = {
      id,
      lineId,
      surface,
      slp1: newSlp[pos],
      position: pos,
      readings: [],
      glosses: [],
      chosen: { glossIds: [] },
      locked: false,
    };
    lineWordIds.push(id);
  });

  return { words: nextWords, lineWordIds, reusedCount };
}

/**
 * Rebuilds `doc.anvaya.items` when active words change: keeps ALL previous word
 * entries (even temporarily inactive ones from another split!) in their exact
 * prose position so switching away and back restores 100% of the anvaya order!
 * Consumers filter to `doc.activeWordIds`.
 */
export function syncAnvayaItems(
  prevItems: AnvayaItem[],
  activeWordIds: string[],
): AnvayaItem[] {
  const kept: AnvayaItem[] = [];
  const placed = new Set<string>();
  for (const item of prevItems) {
    if (item.kind === "connector") {
      kept.push(item);
      continue;
    }
    if (!placed.has(item.wordId)) {
      kept.push(item);
      placed.add(item.wordId);
    }
  }
  // A new word goes right behind the word before it in the verse, so changing
  // the split of one line does not move its words behind the whole verse
  const active = new Set(activeWordIds);
  const indexOf = (match: (wordId: string) => boolean) =>
    kept.findIndex((item) => item.kind === "word" && match(item.wordId));
  activeWordIds.forEach((wordId, i) => {
    if (placed.has(wordId)) return;
    let at: number;
    if (i > 0) {
      at = indexOf((id) => id === activeWordIds[i - 1]) + 1;
    } else {
      const next = indexOf((id) => active.has(id));
      at = next < 0 ? kept.length : next;
    }
    kept.splice(at, 0, { kind: "word", wordId });
    placed.add(wordId);
  });
  if (kept.length <= 480) return kept;
  // Bound growth if a user tries dozens of custom splits
  let excess = kept.length - 480;
  return kept.filter(
    (item) =>
      item.kind === "connector" || active.has(item.wordId) || excess-- <= 0,
  );
}

/**
 * Puts words that replace `anchorId` (its parts, or the word it was merged
 * into) right behind it, so they take over its place in the prose order.
 * Words that already have a place keep it.
 */
export function placeInAnvaya(
  items: AnvayaItem[],
  anchorId: string,
  wordIds: string[],
): AnvayaItem[] {
  const placed = new Set(
    items.flatMap((item) => (item.kind === "word" ? [item.wordId] : [])),
  );
  const added = wordIds
    .filter((id) => !placed.has(id))
    .map((wordId): AnvayaItem => ({ kind: "word", wordId }));
  const at = items.findIndex(
    (item) => item.kind === "word" && item.wordId === anchorId,
  );
  if (at < 0 || added.length === 0) return items;
  return [...items.slice(0, at + 1), ...added, ...items.slice(at + 1)];
}

/**
 * Applies a split-candidate change (or custom token list) to one line of a doc,
 * leaving every other line untouched and softly remapping word state.
 */
export function applyLineSplitChange(
  doc: SlokamAnalysisDoc,
  lineId: string,
  candidateId: string,
  tokens: string[],
  makeId: () => string,
): SlokamAnalysisDoc {
  const lineSplit = doc.lineSplits.find((ls) => ls.lineId === lineId);
  if (!lineSplit) return doc;

  const existingLineWordIds = doc.activeWordIds.filter(
    (id) => doc.words[id]?.lineId === lineId,
  );
  const activeSet = new Set(existingLineWordIds);
  // Include ALL historical words from this line (preferring active ones first)
  // so trying another split and switching back restores 100% of meanings/locks!
  const inactiveFromLine = Object.values(doc.words)
    .filter((w) => w.lineId === lineId && !w.parentId && !activeSet.has(w.id))
    .sort((a, b) => {
      // Prefer words that carry glosses/locks/readings
      const score = (w: WordAnalysis) =>
        (w.locked ? 4 : 0) + (w.glosses.length > 0 ? 2 : 0) + (w.readings.length > 0 ? 1 : 0);
      return score(b) - score(a);
    })
    .map((w) => w.id);
  const parentIds = new Set<string>();
  for (const id of existingLineWordIds) {
    const parentId = doc.words[id]?.parentId;
    if (parentId && doc.words[parentId]) parentIds.add(parentId);
  }
  const poolIds = [...new Set([...existingLineWordIds, ...parentIds, ...inactiveFromLine])];

  const { words, lineWordIds } = remapLineWords({
    lineId,
    newTokens: tokens,
    sourceLanguage: doc.sourceLanguage,
    existingWords: doc.words,
    existingLineWordIds: poolIds,
    makeId,
  });

  // Splice this line's active wordIds in line order
  const activeWordIds: string[] = [];
  for (const line of doc.source.lines) {
    if (line.id === lineId) {
      activeWordIds.push(...lineWordIds);
    } else {
      activeWordIds.push(
        ...doc.activeWordIds.filter((id) => doc.words[id]?.lineId === line.id),
      );
    }
  }

  return {
    ...doc,
    lineSplits: doc.lineSplits.map((ls) =>
      ls.lineId === lineId ? { ...ls, activeCandidateId: candidateId } : ls,
    ),
    words,
    activeWordIds,
    anvaya: {
      ...doc.anvaya,
      items: syncAnvayaItems(doc.anvaya.items, activeWordIds),
    },
  };
}
