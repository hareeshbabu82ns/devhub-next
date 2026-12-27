"use server";

import { z } from "zod";
import { auth } from "@/lib/auth";
import {
  getReadingPlace,
  getRecentBooks,
  saveReadingPlace,
} from "@/lib/db/reading-place";
import type { Place } from "@/lib/reading-place";

const RECENT_BOOKS = 6;

const objectId = z.string().regex(/^[0-9a-f]{24}$/i);
const position = z.number().int().positive();
const placeSchema = z
  .object({
    entityId: objectId,
    sectionId: objectId,
    number: position,
    count: position,
    read: position,
    total: position,
  })
  .refine((p) => p.number <= p.count && p.read <= p.total);

const requireUserId = async () => {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");
  return session.user.id;
};

/** Remembers where the user is reading. */
export async function rememberPlace(place: Place) {
  const userId = await requireUserId();
  await saveReadingPlace(userId, placeSchema.parse(place));
}

/** Where the user last read in a book or chapter. */
export async function fetchReadingPlace(entityId: string) {
  const userId = await requireUserId();
  return getReadingPlace(userId, objectId.parse(entityId));
}

/** The books the user read last. */
export async function fetchRecentBooks() {
  return getRecentBooks(await requireUserId(), RECENT_BOOKS);
}
