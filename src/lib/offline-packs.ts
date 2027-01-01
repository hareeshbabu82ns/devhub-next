import type { ReaderOutline, ReaderVerse } from "@/lib/db/reader";
import { trackTitle, type EntityAudio } from "@/lib/audio/queue";
import { readableText } from "@/lib/reader";

/**
 * Chapters kept on this device for reading without a connection.
 *
 * A pack holds everything the reader needs: the text, recordings, and the page
 * itself with its scripts. `public/sw.js` opens that page when the server
 * cannot be reached; the page then finds its text here. While there is a
 * connection the server is always asked first, so nothing kept goes stale.
 */

/** The same in public/sw.js */
export const OFFLINE_CACHE = "devhub-offline-v2";
export const PACK_PREFIX = "/__offline-pack__/";

/** More than this is a whole epic: one of its chapters can be kept instead */
export const MAX_PACK_VERSES = 1500;
const MAX_AUDIO_FILES = 60;
const VERSES_AT_ONCE = 100;
/** The server may be out of reach without the browser knowing (home wifi) */
const SERVER_WAIT_MS = 5000;

export type OfflinePack = {
  id: string;
  title: string;
  outline: ReaderOutline;
  /** Every verse, by the id of the section it is in */
  verses: Record<string, ReaderVerse[]>;
  /** Everything kept for this pack: page, scripts and recordings */
  files: string[];
  savedAt: string;
};

export const offlineSupported = () =>
  typeof window !== "undefined" &&
  "caches" in window &&
  "serviceWorker" in navigator;

const packKey = (id: string) => `${PACK_PREFIX}${encodeURIComponent(id)}`;
const readerPage = (id: string) => `/entities/${id}/read`;

/** The scripts, styles and fonts a page's HTML asks for, now or later on. */
export const staticFilesIn = (html: string): string[] => [
  ...new Set(
    (html.match(/\/_next\/static\/[^"'\\\s<>]+/g) ?? []).map((file) =>
      file.replaceAll("&amp;", "&"),
    ),
  ),
];

/** What this page has loaded so far, such as fonts and parts opened by a tap. */
const staticFilesLoaded = () =>
  performance
    .getEntriesByType("resource")
    .map((entry) => new URL(entry.name))
    .filter(
      (url) =>
        url.origin === location.origin &&
        url.pathname.startsWith("/_next/static/"),
    )
    .map((url) => url.pathname + url.search);

async function readPacks(cache: Cache): Promise<OfflinePack[]> {
  const packs: OfflinePack[] = [];
  for (const request of await cache.keys()) {
    if (!new URL(request.url).pathname.startsWith(PACK_PREFIX)) continue;
    const res = await cache.match(request);
    if (res) packs.push(await res.json());
  }
  return packs;
}

/** Deletes those of `files` that no pack needs. */
async function dropUnused(cache: Cache, files: string[]) {
  const needed = new Set((await readPacks(cache)).flatMap((p) => p.files));
  for (const file of files) {
    if (!needed.has(file)) await cache.delete(file);
  }
}

/**
 * Keeps a chapter or book on this device. The pack is written last: until
 * then, and when something goes wrong, nothing counts as saved.
 */
export async function saveOfflinePack({
  outline,
  title,
  fetchVerses,
}: {
  outline: ReaderOutline;
  title: string;
  fetchVerses: (
    sectionId: string,
    skip: number,
    take: number,
  ) => Promise<ReaderVerse[]>;
}): Promise<{ verses: number; recordings: number; recordingsKept: number }> {
  if (!offlineSupported()) {
    throw new Error("This browser cannot keep texts for offline reading");
  }
  if (outline.total > MAX_PACK_VERSES) {
    throw new Error("This is too long to keep. Open one of its chapters.");
  }

  const verses: OfflinePack["verses"] = {};
  for (const { id, count } of outline.sections) {
    verses[id] = [];
    for (let skip = 0; skip < count; skip += VERSES_AT_ONCE) {
      verses[id].push(...(await fetchVerses(id, skip, VERSES_AT_ONCE)));
    }
  }

  await navigator.serviceWorker.register("/sw.js");
  const cache = await caches.open(OFFLINE_CACHE);
  const files: string[] = [];
  /** False when there is no such file: the page does without it online, too */
  const keep = async (file: string) => {
    if (files.includes(file)) return true;
    const res = await fetch(file);
    if (res.status === 404) return false;
    // a redirect leads to the sign-in page
    if (!res.ok || res.redirected) throw new Error("This could not be saved");
    files.push(file);
    await cache.put(file, res);
    return true;
  };

  try {
    const page = readerPage(outline.id);
    if (!(await keep(page))) throw new Error("This could not be saved");
    const html = await (await cache.match(page))!.text();
    await Promise.all(staticFilesIn(html).map(keep));
    // good to have: without one of these only a font or a dialog is missing
    await Promise.all(
      staticFilesLoaded().map((file) => keep(file).catch(() => false)),
    );

    const recordings = [
      ...new Set(
        Object.values(verses)
          .flat()
          .map((v) => v.audio)
          .filter(Boolean),
      ),
    ];
    let recordingsKept = 0;
    for (const url of recordings.slice(0, MAX_AUDIO_FILES)) {
      if (await keep(url).catch(() => false)) recordingsKept++;
    }

    const pack: OfflinePack = {
      id: outline.id,
      title,
      outline,
      verses,
      files,
      savedAt: new Date().toISOString(),
    };
    await cache.put(packKey(outline.id), Response.json(pack));
    // or the browser may clear it when it runs out of space
    void navigator.storage?.persist?.().catch(() => false);
    return {
      verses: Object.values(verses).flat().length,
      recordings: recordings.length,
      recordingsKept,
    };
  } catch (error) {
    await dropUnused(cache, files);
    throw error;
  }
}

export async function loadOfflinePack(id: string): Promise<OfflinePack | null> {
  if (!offlineSupported()) return null;
  // has() first: open() would create an empty cache for everyone
  if (!(await caches.has(OFFLINE_CACHE))) return null;
  const cache = await caches.open(OFFLINE_CACHE);
  const res = await cache.match(packKey(id));
  return res ? ((await res.json()) as OfflinePack) : null;
}

export const hasOfflinePack = async (id: string) =>
  !!(await loadOfflinePack(id));

export async function removeOfflinePack(id: string): Promise<void> {
  const pack = await loadOfflinePack(id);
  if (!pack) return;
  const cache = await caches.open(OFFLINE_CACHE);
  await cache.delete(packKey(id));
  if ((await readPacks(cache)).length === 0) await clearOfflinePacks();
  else await dropUnused(cache, pack.files);
}

/** Forgets everything kept here, also for whoever signs in next. */
export async function clearOfflinePacks(): Promise<void> {
  if (!offlineSupported()) return;
  await caches.delete(OFFLINE_CACHE);
  const registration = await navigator.serviceWorker.getRegistration("/");
  await registration?.unregister();
}

/* ---------- reading from a pack ---------- */

/**
 * The server's answer, or what is kept on this device when it cannot be had.
 * With nothing kept it is the server's answer after all, however late.
 */
export async function serverOrKept<T>(
  ask: () => Promise<T>,
  kept: () => Promise<T | null>,
  waitMs = SERVER_WAIT_MS,
): Promise<T> {
  const asked = ask();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("No answer")), waitMs);
  });
  try {
    return await Promise.race([asked, late]);
  } catch {
    return (await kept().catch(() => null)) ?? asked;
  } finally {
    clearTimeout(timer);
  }
}

/** A recording that was not kept cannot be played: the verse has none then. */
const playable = (pack: OfflinePack, verse: ReaderVerse): ReaderVerse =>
  verse.audio && !pack.files.includes(verse.audio)
    ? { ...verse, audio: "" }
    : verse;

export const packOutline = (
  pack: OfflinePack,
  verseId?: string,
): ReaderOutline => {
  const at = pack.outline.sections
    .flatMap((section) => pack.verses[section.id] ?? [])
    .findIndex((verse) => verse.id === verseId);
  return { ...pack.outline, start: Math.max(0, at) };
};

export const packVerses = (
  pack: OfflinePack,
  sectionId: string,
  skip: number,
  take: number,
): ReaderVerse[] =>
  (pack.verses[sectionId] ?? [])
    .slice(skip, skip + take)
    .map((verse) => playable(pack, verse));

export const packAudio = (pack: OfflinePack, language: string): EntityAudio => ({
  label: pack.title,
  own: null,
  tracks: pack.outline.sections.flatMap((section) => {
    const own = section.titles[section.titles.length - 1];
    const chapter = own
      ? trackTitle(readableText(own, language), pack.title)
      : pack.title;
    return packVerses(pack, section.id, 0, section.count)
      .filter((verse) => verse.audio)
      .map((verse) => ({
        id: verse.id,
        src: verse.audio,
        title: trackTitle(
          readableText(verse.text, language),
          `${chapter} · ${verse.number}`,
        ),
        subtitle: `${chapter} · ${verse.number}`,
        href: `/entities/${section.id}/child/${verse.id}`,
      }));
  }),
});
