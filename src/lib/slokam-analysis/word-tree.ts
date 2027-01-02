import { placeInAnvaya, syncAnvayaItems } from "./remap";
import { toNormalizedSlp1 } from "./source";
import type { SlokamAnalysisDoc, WordAnalysis } from "./types";

/**
 * Splitting one word and joining several. The words that were replaced stay in
 * `doc.words` with their meanings, so either step can be taken back later,
 * also after the page was closed.
 */

const newWord = (
  doc: SlokamAnalysisDoc,
  id: string,
  from: WordAnalysis,
  surface: string,
  extra: Partial<WordAnalysis>,
): WordAnalysis => ({
  id,
  lineId: from.lineId,
  surface,
  slp1: toNormalizedSlp1(surface, doc.sourceLanguage),
  position: from.position,
  readings: [],
  glosses: [],
  chosen: { glossIds: [] },
  locked: false,
  ...extra,
});

/** The doc with other active words; `added` take the prose place of `anchorId`. */
function withActive(
  doc: SlokamAnalysisDoc,
  activeWordIds: string[],
  anchorId: string,
  added: string[],
): SlokamAnalysisDoc {
  return {
    ...doc,
    activeWordIds,
    anvaya: {
      ...doc.anvaya,
      items: syncAnvayaItems(
        placeInAnvaya(doc.anvaya.items, anchorId, added),
        activeWordIds,
      ),
    },
  };
}

/** True when the ids are two or more neighbours in one line, in order. */
export function canJoin(doc: SlokamAnalysisDoc, wordIds: string[]): boolean {
  const first = doc.activeWordIds.indexOf(wordIds[0]);
  const lineId = doc.words[wordIds[0]]?.lineId;
  return (
    wordIds.length >= 2 &&
    first >= 0 &&
    wordIds.every(
      (id, i) =>
        doc.activeWordIds[first + i] === id && doc.words[id]?.lineId === lineId,
    )
  );
}

export function joinWords(
  doc: SlokamAnalysisDoc,
  wordIds: string[],
  surface: string,
  newId: string,
): SlokamAnalysisDoc {
  const joined = surface.trim();
  if (!joined || !canJoin(doc, wordIds)) return doc;
  const first = doc.words[wordIds[0]];
  const gone = new Set(wordIds);
  return withActive(
    {
      ...doc,
      words: {
        ...doc.words,
        [newId]: newWord(doc, newId, first, joined, { joinedFrom: wordIds }),
      },
    },
    doc.activeWordIds.flatMap((id) =>
      id === wordIds[0] ? [newId] : gone.has(id) ? [] : [id],
    ),
    wordIds[0],
    [newId],
  );
}

export function splitWord(
  doc: SlokamAnalysisDoc,
  wordId: string,
  parts: string[],
  makeId: () => string,
): SlokamAnalysisDoc {
  const word = doc.words[wordId];
  const surfaces = parts.map((p) => p.trim()).filter(Boolean);
  if (!word || surfaces.length < 2 || !doc.activeWordIds.includes(wordId)) {
    return doc;
  }
  const words = { ...doc.words };
  const childIds = surfaces.map((surface, i) => {
    const id = makeId();
    words[id] = newWord(doc, id, word, surface, {
      parentId: wordId,
      position: word.position + i,
    });
    return id;
  });
  words[wordId] = { ...word, childIds };
  return withActive(
    { ...doc, words },
    doc.activeWordIds.flatMap((id) => (id === wordId ? childIds : [id])),
    wordId,
    childIds,
  );
}

/** Puts the words back that `wordId` was joined from. */
export function undoJoin(
  doc: SlokamAnalysisDoc,
  wordId: string,
): SlokamAnalysisDoc {
  const from = doc.words[wordId]?.joinedFrom?.filter((id) => doc.words[id]);
  if (!from?.length || !doc.activeWordIds.includes(wordId)) return doc;
  return withActive(
    doc,
    doc.activeWordIds.flatMap((id) => (id === wordId ? from : [id])),
    wordId,
    from,
  );
}

/** Puts a word back together that was split, also when its parts were changed since. */
export function undoSplit(
  doc: SlokamAnalysisDoc,
  parentId: string,
): SlokamAnalysisDoc {
  const parent = doc.words[parentId];
  if (!parent?.childIds?.length) return doc;

  const parts = new Set<string>();
  const collect = (id: string) => {
    for (const child of doc.words[id]?.childIds ?? []) {
      if (parts.has(child)) continue;
      parts.add(child);
      collect(child);
    }
  };
  collect(parentId);

  // a part joined with another word: take that join back first
  const joined = doc.activeWordIds.find((id) =>
    doc.words[id]?.joinedFrom?.some((from) => parts.has(from)),
  );
  if (joined) {
    const apart = undoJoin(doc, joined);
    return apart === doc ? doc : undoSplit(apart, parentId);
  }

  const at = doc.activeWordIds.findIndex((id) => parts.has(id));
  if (at < 0) return doc;
  const words = { ...doc.words, [parentId]: { ...parent } };
  delete words[parentId].childIds;
  return withActive(
    { ...doc, words },
    doc.activeWordIds.flatMap((id, i) =>
      i === at ? [parentId] : parts.has(id) ? [] : [id],
    ),
    doc.activeWordIds[at],
    [parentId],
  );
}
