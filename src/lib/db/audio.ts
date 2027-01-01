import { db } from "@/lib/db";
import { ENTITY_TYPE_CODES, entityChildTypes } from "@/lib/entity-types";

const CONTAINER_TYPES = ENTITY_TYPE_CODES.filter(
  (code) => entityChildTypes(code).length > 0,
);
/** As deep and as wide as playing a book looks for its recordings */
const MAX_DEPTH = 6;
const MAX_CONTAINERS = 5000;
/** A huge book without recordings must not hold up an answer */
const MAX_TIME_MS = 2000;

type Match = Record<string, unknown>;

// asked of the database directly: Prisma's list filters do not use the index
// on `parents`
const idsMatching = async (match: Match, limit: number) =>
  (
    (await db.entity.aggregateRaw({
      pipeline: [
        { $match: match as never },
        { $limit: limit },
        { $project: { _id: 1 } },
      ],
      options: { maxTimeMS: MAX_TIME_MS },
    })) as unknown as { _id: { $oid: string } }[]
  ).map((row) => row._id);

const RECORDED = { audio: { $gt: "" } };

async function hasAudio(id: string): Promise<boolean> {
  let level = [{ $oid: id }];
  if ((await idsMatching({ _id: level[0], ...RECORDED }, 1)).length) return true;
  for (let depth = 0; depth < MAX_DEPTH && level.length > 0; depth++) {
    const under = { parents: { $in: level } };
    if ((await idsMatching({ ...under, ...RECORDED }, 1)).length) return true;
    level = await idsMatching(
      { ...under, type: { $in: CONTAINER_TYPES } },
      MAX_CONTAINERS,
    );
  }
  return false;
}

/** Those of `ids` that can be played: recorded themselves, or with recordings under them. */
export async function idsWithAudio(ids: string[]): Promise<Set<string>> {
  const checked = await Promise.all(
    ids.map((id) =>
      hasAudio(id).catch((error) => {
        console.warn("Looking for recordings failed:", error);
        return false;
      }),
    ),
  );
  return new Set(ids.filter((_, i) => checked[i]));
}
