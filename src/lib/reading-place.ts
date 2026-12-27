import type { LanguageText } from "@/lib/audio/speech-options";

/**
 * Where a user stopped reading. A place belongs to what was opened in the
 * reader, but is found again from everything around the verse: who read a
 * chapter can go on in the book, and the other way round.
 */

/** Books hang off these; two books of one deity are not one text. */
const ROOT_TYPES = ["GOD", "AUTHOR"];
const MAX_DEPTH = 8;

export type PlaceNode = {
  id: string;
  type: string;
  parents: string[];
};

export type Place = {
  /** What was opened in the reader */
  entityId: string;
  /** The chapter of the verse, its number there and how many there are */
  sectionId: string;
  number: number;
  count: number;
  /** How far that is in what was opened */
  read: number;
  total: number;
};

/** The place as seen from one book or chapter. */
export type PlaceIn = Pick<Place, "sectionId" | "number" | "count"> & {
  /** Titles from below it down to the chapter */
  path: LanguageText[][];
  /** False at the first verse, and after the last: reading starts over */
  resumable: boolean;
};

export type RecentBook = Pick<Place, "number" | "count"> & {
  id: string;
  title: LanguageText[];
  /** Titles from below the book down to the chapter */
  path: LanguageText[][];
  thumbnail: string;
  /** 0 to 1; null when only a chapter of the book was opened */
  progress: number | null;
};

type Nodes = ReadonlyMap<string, PlaceNode>;

/** Ids from `from` up to `to`, both included; [] when it is not inside. */
export function pathUp(
  nodes: Nodes,
  from: string,
  to: string,
  depth = 0,
): string[] {
  if (from === to) return [from];
  if (depth >= MAX_DEPTH) return [];
  for (const parent of nodes.get(from)?.parents ?? []) {
    const path = pathUp(nodes, parent, to, depth + 1);
    if (path.length > 0) return [from, ...path];
  }
  return [];
}

/** The book a chapter is in, on the way through what was opened. */
export function bookOf(nodes: Nodes, entityId: string, sectionId: string) {
  const isRoot = (id: string) => ROOT_TYPES.includes(nodes.get(id)?.type ?? "");
  // all texts of a deity were opened: the book is the one just below
  if (isRoot(entityId)) {
    return pathUp(nodes, sectionId, entityId).at(-2) ?? sectionId;
  }
  let book = entityId;
  for (let depth = 0; depth < MAX_DEPTH; depth++) {
    const parent = nodes
      .get(book)
      ?.parents.find((id) => nodes.has(id) && !isRoot(id));
    if (!parent) break;
    book = parent;
  }
  return book;
}

/** What can be resumed at a place: a deity only when it was opened itself. */
export const resumableFrom = (nodes: Nodes, entityId: string) =>
  [...nodes.values()]
    .filter(({ id, type }) => id === entityId || !ROOT_TYPES.includes(type))
    .map(({ id }) => id);

/** Whether there is something to go on with, seen from `entityId`. */
export function canResume(place: Place, entityId: string) {
  if (entityId === place.entityId) {
    return place.read > 1 && place.read < place.total;
  }
  if (entityId === place.sectionId) {
    return place.number > 1 && place.number < place.count;
  }
  // the end of a chapter is not the end of the book
  return true;
}
