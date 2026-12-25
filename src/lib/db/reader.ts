import { db } from "@/lib/db";
import { entityChildTypes } from "@/lib/entity-types";
import { CONTAINER_TYPES } from "@/lib/ai/retrieval";
import type { LanguageText } from "@/lib/audio/speech-options";

/**
 * What the reader shows: every verse under a book or chapter as one long
 * text. The outline lists the chapters that hold verses, in reading order,
 * with how many each has; the verses themselves are fetched piece by piece.
 */

export type ReaderSection = {
  id: string;
  type: string;
  /** Titles from below the book down to this chapter, per language */
  titles: LanguageText[][];
  count: number;
};

export type ReaderOutline = {
  id: string;
  type: string;
  title: LanguageText[];
  sections: ReaderSection[];
  total: number;
  /** Position of the asked for verse among all verses, 0 when not found */
  start: number;
};

export type ReaderVerse = {
  id: string;
  /** 1-based number within its chapter */
  number: number;
  text: LanguageText[];
  meaning: LanguageText[];
  audio: string;
};

const MAX_DEPTH = 8;
const oid = (id: string) => ({ $oid: id });
const leaves = { type: { $nin: CONTAINER_TYPES } };

type Container = {
  id: string;
  type: string;
  order: number;
  parents: string[];
  text: LanguageText[];
};
const CONTAINER_SELECT = {
  id: true,
  type: true,
  order: true,
  parents: true,
  text: true,
} as const;

/** How many verses sit directly in each container. */
async function verseCounts(ids: string[]) {
  const wanted = ids.map(oid);
  const rows = (await db.entity.aggregateRaw({
    pipeline: [
      { $match: { parents: { $in: wanted }, ...leaves } },
      { $unwind: "$parents" },
      { $match: { parents: { $in: wanted } } },
      { $group: { _id: "$parents", n: { $sum: 1 } } },
    ],
  })) as unknown as { _id: { $oid: string }; n: number }[];
  return new Map(rows.map((row) => [row._id.$oid, row.n]));
}

/** Where a verse sits in the whole text. */
async function positionOf(verseId: string, sections: ReaderSection[]) {
  const verse = await db.entity.findUnique({
    where: { id: verseId },
    select: { id: true, order: true, parents: true },
  });
  if (!verse) return 0;
  let start = 0;
  for (const section of sections) {
    if (!verse.parents.includes(section.id)) {
      start += section.count;
      continue;
    }
    const before = (await db.entity.aggregateRaw({
      pipeline: [
        {
          $match: {
            parents: oid(section.id),
            ...leaves,
            $or: [
              { order: { $lt: verse.order } },
              { order: verse.order, _id: { $lt: oid(verse.id) } },
            ],
          },
        },
        { $count: "n" },
      ],
    })) as unknown as { n: number }[];
    return start + (before[0]?.n ?? 0);
  }
  return 0;
}

export async function getReaderOutline(
  entityId: string,
  verseId?: string,
): Promise<ReaderOutline | null> {
  const asked = await db.entity.findUnique({
    where: { id: entityId },
    select: CONTAINER_SELECT,
  });
  if (!asked) return null;
  // opened on a verse: read the chapter it is in, starting there
  const isVerse = entityChildTypes(asked.type).length === 0;
  if (isVerse) {
    return asked.parents[0] && !verseId
      ? getReaderOutline(asked.parents[0], asked.id)
      : null;
  }

  const childrenOf = new Map<string, Container[]>();
  const seen = new Set([asked.id]);
  let level = [asked.id];
  for (let depth = 0; depth < MAX_DEPTH && level.length > 0; depth++) {
    const rows = await db.entity.findMany({
      where: { parents: { hasSome: level }, type: { in: CONTAINER_TYPES } },
      select: CONTAINER_SELECT,
      orderBy: [{ order: "asc" }, { id: "asc" }],
    });
    const inLevel = new Set(level);
    level = [];
    for (const row of rows) {
      const parentId = row.parents.find((p) => inLevel.has(p));
      if (seen.has(row.id) || !parentId) continue;
      seen.add(row.id);
      level.push(row.id);
      const siblings = childrenOf.get(parentId);
      if (siblings) siblings.push(row);
      else childrenOf.set(parentId, [row]);
    }
  }

  const counts = await verseCounts([...seen]);
  const sections: ReaderSection[] = [];
  const walk = (node: Container, titles: LanguageText[][]) => {
    const count = counts.get(node.id) ?? 0;
    if (count > 0) {
      sections.push({ id: node.id, type: node.type, titles, count });
    }
    for (const child of childrenOf.get(node.id) ?? []) {
      walk(child, [...titles, child.text]);
    }
  };
  walk(asked, []);

  return {
    id: asked.id,
    type: asked.type,
    title: asked.text,
    sections,
    total: sections.reduce((sum, s) => sum + s.count, 0),
    start: verseId ? await positionOf(verseId, sections) : 0,
  };
}

/** Verses `skip` … `skip + take` of one chapter, in reading order. */
export async function getReaderVerses(
  sectionId: string,
  skip: number,
  take: number,
): Promise<ReaderVerse[]> {
  // asked of the database directly: Prisma's list filters do not use the
  // index on `parents`
  const ids = (
    (await db.entity.aggregateRaw({
      pipeline: [
        { $match: { parents: oid(sectionId), ...leaves } },
        { $sort: { order: 1, _id: 1 } },
        { $skip: skip },
        { $limit: take },
        { $project: { _id: 1 } },
      ],
    })) as unknown as { _id: { $oid: string } }[]
  ).map((row) => row._id.$oid);
  const rows = await db.entity.findMany({
    where: { id: { in: ids } },
    select: { id: true, text: true, meaning: true, audio: true },
  });
  const byId = new Map(rows.map((row) => [row.id, row]));
  return ids.flatMap((id, i) => {
    const row = byId.get(id);
    return row
      ? [
          {
            id,
            number: skip + i + 1,
            text: row.text,
            meaning: row.meaning,
            audio: row.audio ?? "",
          },
        ]
      : [];
  });
}
