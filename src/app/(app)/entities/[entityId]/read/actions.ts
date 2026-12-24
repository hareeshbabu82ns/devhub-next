"use server";

import { z } from "zod";
import { auth } from "@/lib/auth";
import { getReaderOutline, getReaderVerses } from "@/lib/db/reader";

const objectId = z.string().regex(/^[0-9a-f]{24}$/i);
const MAX_TAKE = 100;

const requireUser = async () => {
  const session = await auth();
  if (!session) throw new Error("Unauthorized");
};

/** Chapters and sizes of what is read, and where `verseId` sits in it. */
export async function fetchReaderOutline(entityId: string, verseId?: string) {
  await requireUser();
  if (!objectId.safeParse(entityId).success) return null;
  return getReaderOutline(
    entityId,
    objectId.safeParse(verseId).success ? verseId : undefined,
  );
}

export async function fetchReaderVerses(
  sectionId: string,
  skip: number,
  take: number,
) {
  await requireUser();
  return getReaderVerses(
    objectId.parse(sectionId),
    Math.max(0, Math.trunc(skip)),
    Math.min(MAX_TAKE, Math.max(1, Math.trunc(take))),
  );
}
