import type { Prisma } from "@/app/generated/prisma";
import { CONTAINER_TYPES, searchPassages } from "@/lib/ai/retrieval";
import { db } from "@/lib/db";
import { readingsFromPc, type PcWord } from "./seed-from-sahitya";
import type { WordGloss, WordReading } from "./types";

/** What the library already knows: translations of a verse, and how a word is read elsewhere. */

const MAX_TRANSLATION = 1500;

/** Translations stored with the verse, the reader's language first. */
export async function verseTranslations(
  entityId: string,
  language: string,
): Promise<string[]> {
  const entity = await db.entity.findUnique({
    where: { id: entityId },
    select: { meaning: true },
  });
  const wanted = [language, "ENG"];
  return [...new Set(wanted)].flatMap((lang) => {
    const value = entity?.meaning.find((m) => m.language === lang)?.value.trim();
    return value ? [value.slice(0, MAX_TRANSLATION)] : [];
  });
}

/** How one word is explained in another verse of the library */
export type WordUse = {
  surface: string;
  work: string;
  entityId: string | null;
  readings: WordReading[];
  glosses: WordGloss[];
};

/** A final m is written both ways: वनम् and वनं */
const spellings = (word: string) =>
  word.endsWith("ं")
    ? [word, `${word.slice(0, -1)}म्`]
    : word.endsWith("म्")
      ? [word, `${word.slice(0, -2)}ं`]
      : [word];

/** No index covers the words inside a record, so the search has to be cut short */
const MAX_TIME_MS = 4000;
const MAX_RECORDS = 60;

/**
 * Finds words, in Devanagari, in the imported verses that were explained word
 * by word. Their grammar and meaning were written by people, which makes them
 * better candidates than a bare dictionary entry.
 */
export async function findWordUses(
  words: string[],
  perWord = 3,
): Promise<Map<string, WordUse[]>> {
  const uses = new Map<string, WordUse[]>();
  const wordOf = new Map(
    words.flatMap((word) => spellings(word).map((form) => [form, word])),
  );
  if (wordOf.size === 0) return uses;

  const forms = [...wordOf.keys()];
  const raw = (await db.$runCommandRaw({
    aggregate: "SahityaRawRecords",
    pipeline: [
      { $match: { kind: "row", removed: { $ne: true }, "row.pc.w": { $in: forms } } },
      { $limit: MAX_RECORDS },
      {
        $project: {
          work: 1,
          entityId: 1,
          pc: {
            $filter: {
              input: "$row.pc",
              cond: { $in: ["$$this.w", forms] },
            },
          },
        },
      },
    ],
    cursor: { batchSize: MAX_RECORDS },
    maxTimeMS: MAX_TIME_MS,
  } as unknown as Prisma.InputJsonObject)) as unknown as {
    cursor?: {
      firstBatch?: {
        _id: { $oid: string };
        work: string;
        entityId?: { $oid: string } | null;
        pc?: PcWord[];
      }[];
    };
  };

  for (const record of raw.cursor?.firstBatch ?? []) {
    for (const [i, pc] of (record.pc ?? []).entries()) {
      const surface = (pc.w ?? "").trim();
      const word = wordOf.get(surface);
      if (!word) continue;
      const found = uses.get(word) ?? [];
      const meaning = (pc.e ?? "").trim();
      const known = found.some((u) => (u.glosses[0]?.text ?? "") === meaning);
      if (found.length >= perWord || known) continue;
      const id = `lib-${record._id.$oid.slice(-8)}-${i}`;
      uses.set(word, [
        ...found,
        {
          surface,
          work: record.work,
          entityId: record.entityId?.$oid ?? null,
          readings: readingsFromPc(id, pc),
          glosses: meaning
            ? [
                {
                  id: `${id}-g`,
                  text: meaning.slice(0, 300),
                  language: "ENG",
                  origin: "imported",
                  dict: record.work.slice(0, 64),
                },
              ]
            : [],
        },
      ]);
    }
  }
  return uses;
}

export type VerseWithWord = {
  entityId: string;
  reference: string;
  text: string;
  meaning: string;
};

/** Verses of the library whose text contains the word, in any stored script. */
export async function findVersesWith(
  forms: string[],
  userId: string,
  exceptEntityId?: string,
  limit = 8,
): Promise<VerseWithWord[]> {
  const containers: string[] = CONTAINER_TYPES;
  const passages = await searchPassages(forms, null, userId);
  return passages
    .filter((p) => p.id !== exceptEntityId && !containers.includes(p.type))
    .slice(0, limit)
    .map((p) => ({
      entityId: p.id,
      reference: p.reference,
      text: p.text,
      meaning: p.meaning,
    }));
}
