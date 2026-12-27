import { db } from "@/lib/db";
import {
  bookOf,
  canResume,
  pathUp,
  resumableFrom,
  type Place,
  type PlaceIn,
  type PlaceNode,
  type RecentBook,
} from "@/lib/reading-place";

const MAX_DEPTH = 8;

/** The chapter and everything it is in. */
async function around(sectionId: string) {
  const nodes = new Map<string, PlaceNode>();
  let level = [sectionId];
  for (let depth = 0; depth < MAX_DEPTH && level.length > 0; depth++) {
    const rows = await db.entity.findMany({
      where: { id: { in: level } },
      select: { id: true, type: true, parents: true },
    });
    for (const row of rows) nodes.set(row.id, row);
    level = [...new Set(rows.flatMap((row) => row.parents))].filter(
      (id) => !nodes.has(id),
    );
  }
  return nodes;
}

export async function saveReadingPlace(userId: string, place: Place) {
  const { entityId, sectionId, ...progress } = place;
  // mostly just a few verses further in the same chapter
  const { count: moved } = await db.readingPlace.updateMany({
    where: { userId, entityId, sectionId },
    data: progress,
  });
  if (moved > 0) return;

  const nodes = await around(sectionId);
  if (!nodes.has(sectionId) || !nodes.has(entityId)) return;
  const located = {
    ...progress,
    sectionId,
    bookId: bookOf(nodes, entityId, sectionId),
    within: resumableFrom(nodes, entityId),
  };
  await db.readingPlace.upsert({
    where: { userId_entityId: { userId, entityId } },
    create: { userId, entityId, ...located },
    update: located,
  });
}

const titlesOf = async (ids: string[]) => {
  const rows = await db.entity.findMany({
    where: { id: { in: [...new Set(ids)] } },
    select: {
      id: true,
      type: true,
      parents: true,
      text: true,
      imageThumbnail: true,
    },
  });
  return new Map(rows.map((row) => [row.id, row]));
};
type Titles = Awaited<ReturnType<typeof titlesOf>>;

/** Titles from below `from` down to the chapter; null when it is gone. */
function titlePath(nodes: Titles, sectionId: string, from: string) {
  const ids = pathUp(nodes, sectionId, from);
  return ids.length > 0 && nodes.has(from)
    ? ids
        .slice(0, -1)
        .reverse()
        .map((id) => nodes.get(id)!.text)
    : null;
}

/** Where the user last read in a book or chapter, null when never. */
export async function getReadingPlace(
  userId: string,
  entityId: string,
): Promise<PlaceIn | null> {
  const place = await db.readingPlace.findFirst({
    where: { userId, within: { has: entityId } },
    orderBy: { updatedAt: "desc" },
  });
  if (!place) return null;
  const path = titlePath(
    await titlesOf(place.within),
    place.sectionId,
    entityId,
  );
  return (
    path && {
      sectionId: place.sectionId,
      number: place.number,
      count: place.count,
      path,
      resumable: canResume(place, entityId),
    }
  );
}

/** The books read last, each once and at its latest place. */
export async function getRecentBooks(
  userId: string,
  limit: number,
): Promise<RecentBook[]> {
  const places = await db.readingPlace.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    distinct: ["bookId"],
  });
  // more than asked for, as some may have been deleted since
  const latest = places.slice(0, limit * 2);
  const nodes = await titlesOf(latest.flatMap((place) => place.within));
  return latest
    .flatMap(({ bookId, sectionId, entityId, number, count, read, total }) => {
      const book = nodes.get(bookId);
      const path = titlePath(nodes, sectionId, bookId);
      if (!book || !path) return [];
      const progress =
        entityId === bookId
          ? read / total
          : sectionId === bookId
            ? number / count
            : null;
      return [
        {
          id: bookId,
          title: book.text,
          path,
          thumbnail: book.imageThumbnail ?? "",
          number,
          count,
          progress,
        },
      ];
    })
    .slice(0, limit);
}
