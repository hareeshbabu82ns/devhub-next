"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { entityChildTypes } from "@/lib/entity-types";
import { trackTitle, type Track } from "@/lib/audio/queue";

export interface SavedPlaylistSummary {
  id: string;
  name: string;
  image: string;
  trackCount: number;
  updatedAt: string;
}

const filenameTitle = (src: string) => {
  const clean = src.split(/[?#]/)[0];
  const last = decodeURIComponent(clean.split("/").pop() ?? clean);
  return last.replace(/\.[^.]+$/, "") || "Audio track";
};

const pickText = (
  values: { language: string; value: string }[] | undefined,
  language: string,
) =>
  (values?.find((v) => v.language === language) ?? values?.[0])?.value ?? "";

export async function listPlaylists(): Promise<SavedPlaylistSummary[]> {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const rows = await db.playlist.findMany({
    where: { userId: session.user.id },
    include: { _count: { select: { songs: true } } },
    orderBy: { updatedAt: "desc" },
  });

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    image: row.image ?? "",
    trackCount: row._count.songs,
    updatedAt: row.updatedAt.toISOString(),
  }));
}

export async function saveQueueAsPlaylist({
  name,
  srcs,
}: {
  name: string;
  srcs: string[];
}): Promise<SavedPlaylistSummary> {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const trimmed = name.trim();
  if (!trimmed) throw new Error("Playlist name is required");

  const validSrcs = srcs
    .map((s) => s.trim())
    .filter((s) => s && !s.startsWith("unrecorded:"));
  if (validSrcs.length === 0) {
    throw new Error("No recorded tracks to save in this queue yet");
  }

  const created = await db.playlist.create({
    data: {
      name: trimmed,
      userId: session.user.id,
      songs: {
        create: validSrcs.map((src, order) => ({ src, order })),
      },
    },
    include: { _count: { select: { songs: true } } },
  });

  return {
    id: created.id,
    name: created.name,
    image: created.image ?? "",
    trackCount: created._count.songs,
    updatedAt: created.updatedAt.toISOString(),
  };
}

export async function deletePlaylist(id: string): Promise<void> {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const existing = await db.playlist.findUnique({
    where: { id },
    select: { userId: true },
  });
  if (!existing || existing.userId !== session.user.id) {
    throw new Error("Playlist not found");
  }

  await db.playlist.delete({ where: { id } });
}

export async function loadPlaylistTracks(
  id: string,
  language = "IAST",
): Promise<{ name: string; tracks: Track[] }> {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const playlist = await db.playlist.findUnique({
    where: { id },
    include: { songs: { orderBy: { order: "asc" } } },
  });
  if (!playlist || playlist.userId !== session.user.id) {
    throw new Error("Playlist not found");
  }

  const srcs = playlist.songs.map((s) => s.src);
  const entities = srcs.length
    ? await db.entity.findMany({
        where: { audio: { in: srcs } },
        select: { id: true, type: true, text: true, audio: true, parents: true },
      })
    : [];
  const byAudio = new Map(
    entities.filter((e) => e.audio).map((e) => [e.audio!, e]),
  );

  const tracks: Track[] = playlist.songs.map((song) => {
    const entity = byAudio.get(song.src);
    if (!entity) {
      return {
        id: song.src,
        src: song.src,
        title: filenameTitle(song.src),
      };
    }
    const isLeaf = entityChildTypes(entity.type).length === 0;
    const parentId = entity.parents[0];
    return {
      id: entity.id,
      src: song.src,
      title: trackTitle(pickText(entity.text, language), filenameTitle(song.src)),
      href:
        isLeaf && parentId
          ? `/entities/${parentId}/child/${entity.id}`
          : `/entities/${entity.id}`,
    };
  });

  return { name: playlist.name, tracks };
}
