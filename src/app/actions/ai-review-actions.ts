"use server";

import type { Prisma } from "@/app/generated/prisma";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { ANNOTATION_KINDS } from "@/lib/annotations";
import {
  AI_TITLE_MARK,
  APPROVED_AI_SOURCE,
  isAiTitle,
} from "@/lib/ai/fill-format";

export interface AiReviewItem {
  id: string;
  entityId: string;
  kind: string;
  language: string;
  title: string;
  text: string;
  updatedAt: string;
  versePreview: string;
  entityHref: string;
}

const firstLine = (value: string, max = 100) => {
  const clean = value.replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
};

/**
 * Notes "Fill with AI" wrote that nobody has approved yet. They have no
 * `source`: importers label theirs and go by that label when they rebuild, so
 * imported notes are not for this list. MongoDB tells a missing field from one
 * that is null, and notes saved without a source are missing it. Private notes
 * are left out, whoever they belong to.
 */
const PENDING: Prisma.EntityAnnotationWhereInput = {
  title: { contains: AI_TITLE_MARK },
  kind: { in: ANNOTATION_KINDS.filter((k) => !k.private).map((k) => k.code) },
  OR: [{ source: { isSet: false } }, { source: null }],
};

const requireUser = async () => {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");
};

export async function listPendingAiAnnotations(
  limit = 50,
): Promise<AiReviewItem[]> {
  await requireUser();

  const rows = await db.entityAnnotation.findMany({
    where: PENDING,
    include: {
      entity: {
        select: { id: true, type: true, text: true, parents: true },
      },
    },
    orderBy: { updatedAt: "desc" },
    take: Math.min(limit * 2, 200),
  });

  return rows
    .filter((row) => isAiTitle(row.title))
    .slice(0, limit)
    .map((row) => {
      const parentId = row.entity.parents[0];
      const textVal =
        row.entity.text.find((t) => t.language === row.language)?.value ??
        row.entity.text[0]?.value ??
        "";
      return {
        id: row.id,
        entityId: row.entityId,
        kind: row.kind,
        language: row.language,
        title: row.title ?? "",
        text: row.text,
        updatedAt: row.updatedAt.toISOString(),
        versePreview: firstLine(textVal, 110),
        entityHref: parentId
          ? `/entities/${parentId}/child/${row.entityId}`
          : `/entities/${row.entityId}`,
      };
    });
}

/** The note when it is waiting for review; nothing else can be changed here. */
async function requirePending(id: string) {
  await requireUser();
  const note = await db.entityAnnotation.findFirst({
    where: { ...PENDING, id },
    select: { title: true },
  });
  if (!note || !isAiTitle(note.title)) {
    throw new Error("This note is not waiting for review");
  }
}

export async function approveAiAnnotation(id: string): Promise<void> {
  await requirePending(id);
  await db.entityAnnotation.update({
    where: { id },
    data: { source: APPROVED_AI_SOURCE },
  });
}

export async function rejectAiAnnotation(id: string): Promise<void> {
  await requirePending(id);
  await db.entityAnnotation.delete({ where: { id } });
}
