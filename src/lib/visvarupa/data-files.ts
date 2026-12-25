/**
 * Puts Viśvarūpa's data files on this server without git, and hands out a
 * copy of them. A server image has no git, so the app takes GitHub's ZIP of
 * the repository: fetched by itself, or uploaded when it cannot reach GitHub.
 *
 * Only `packs/`, `bridges/` and the licence files are taken: the rest is code
 * and artwork the app has no use (or no licence) for. The files that are
 * there stay in use until the new ones are complete and checked.
 */
import { createHash, randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import JSZip from "jszip";
import {
  DATA_INFO_FILE,
  isVisvarupaClone,
  listPackSlugs,
  readDataInfo,
  VISVARUPA_REPO,
  visvarupaDir,
  visvarupaRevision,
  type DataInfo,
} from "./reader";

/** Something the person at the screen can act on. */
export class DataFilesError extends Error {}

export const MAX_ZIP_BYTES = 200 * 1024 * 1024;
const MAX_UNPACKED_BYTES = 1024 * 1024 * 1024;
const DOWNLOAD_TIMEOUT_MS = 5 * 60_000;

/** GitHub's ZIP of the newest version: what "Download ZIP" on its page gives. */
export const VISVARUPA_ZIP_URL = `${VISVARUPA_REPO.replace("https://github.com", "https://codeload.github.com")}/zip/HEAD`;

const WORK_PREFIX = ".incoming-";
const PARTS = ["packs", "bridges", "LICENSE", "DATA_LICENSE.md"];
const WANTED = /^(?:(?:packs|bridges)\/.+\.(?:jsonl?|tsv|md)|LICENSE|DATA_LICENSE\.md)$/;
const MANIFEST = /^((?:[^/]+\/)*)packs\/[a-z0-9][a-z0-9-]*\/manifest\.json$/;

const isSafe = (name: string) =>
  !/[\\\0]/.test(name) &&
  name.split("/").every((part) => part !== "" && !part.startsWith("."));

/**
 * The files to take from a ZIP, as name in the ZIP → place in the data
 * folder. The folder the ZIP wraps everything in ("visvarupa-main/") is left
 * off, whatever it is called.
 */
export function pickDataFiles(names: string[]): Map<string, string> {
  const picked = new Map<string, string>();
  const own = names.filter((name) => !name.startsWith("__MACOSX/"));
  const root = own
    .flatMap((name) => MANIFEST.exec(name)?.[1] ?? [])
    .sort((a, b) => a.length - b.length)[0];
  if (root === undefined) return picked;
  for (const name of own) {
    if (!name.startsWith(root)) continue;
    const place = name.slice(root.length);
    if (WANTED.test(place) && isSafe(place)) picked.set(name, place);
  }
  return picked;
}

const LOCK = Symbol.for("devhub.visvarupa.installing");
const lock = globalThis as unknown as Record<symbol, boolean | undefined>;

/** Replaces the data files with those in a ZIP. */
export async function installDataZip(
  zipped: Buffer,
  source: DataInfo["source"],
): Promise<DataInfo & { packs: number }> {
  if (isVisvarupaClone()) {
    throw new DataFilesError(
      "The data here is a git clone. Update it with: pnpm visvarupa sync",
    );
  }
  if (lock[LOCK]) {
    throw new DataFilesError("The data is already being loaded. Wait for it to finish");
  }
  lock[LOCK] = true;
  try {
    return await install(zipped, source);
  } finally {
    lock[LOCK] = false;
  }
}

async function install(zipped: Buffer, source: DataInfo["source"]) {
  const zip = await JSZip.loadAsync(zipped).catch(() => {
    throw new DataFilesError("This is not a ZIP file, or it is damaged");
  });
  const files = pickDataFiles(
    Object.values(zip.files).flatMap((file) => (file.dir ? [] : file.name)),
  );
  if (files.size === 0) {
    throw new DataFilesError("There are no Viśvarūpa packs in this ZIP");
  }

  // git writes the commit into the ZIPs it makes; the types leave it out
  const { comment } = zip as JSZip & { comment?: string };

  const root = visvarupaDir();
  // inside the data folder, which may be a mount of its own: a rename only
  // works within one
  const work = path.join(root, `${WORK_PREFIX}${randomUUID()}`);
  const incoming = path.join(work, "new");
  const outgoing = path.join(work, "old");
  try {
    await mkdir(incoming, { recursive: true });
    await mkdir(outgoing);
    // left behind by a server that was stopped halfway
    for (const name of await readdir(root)) {
      if (name.startsWith(WORK_PREFIX) && !work.endsWith(name)) {
        await rm(path.join(root, name), { recursive: true, force: true });
      }
    }
    let unpacked = 0;
    let packs = 0;
    for (const [name, place] of files) {
      const content = await zip.files[name].async("nodebuffer");
      unpacked += content.length;
      if (unpacked > MAX_UNPACKED_BYTES) {
        throw new DataFilesError("The files in this ZIP are too large");
      }
      if (/^packs\/[^/]+\/manifest\.json$/.test(place)) {
        try {
          JSON.parse(content.toString("utf8"));
        } catch {
          throw new DataFilesError(`${place} in this ZIP cannot be read`);
        }
        packs++;
      }
      const target = path.join(incoming, place);
      await mkdir(path.dirname(target), { recursive: true });
      await writeFile(target, content);
    }
    const info: DataInfo = {
      // the reader and the importer notice new data by a changed revision
      revision: comment && /^[0-9a-f]{40}$/.test(comment)
        ? comment
        : createHash("sha256").update(zipped).digest("hex").slice(0, 40),
      source,
      installedAt: new Date().toISOString(),
    };
    await writeFile(path.join(incoming, DATA_INFO_FILE), JSON.stringify(info, null, 2));
    await swap(root, incoming, outgoing);
    return { ...info, packs };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "EACCES") {
      throw new DataFilesError(`The app may not write to ${root}`);
    }
    if ((error as NodeJS.ErrnoException).code === "ENOSPC") {
      throw new DataFilesError("There is no room left on the server's disk");
    }
    throw error;
  } finally {
    await rm(work, { recursive: true, force: true });
  }
}

/** New files in, old ones out; everything goes back when a step fails. */
async function swap(root: string, incoming: string, outgoing: string) {
  const undo: (() => Promise<void>)[] = [];
  const move = async (from: string, to: string) => {
    if (!existsSync(from)) return;
    await rename(from, to);
    undo.unshift(() => rename(to, from));
  };
  try {
    for (const part of [...PARTS, DATA_INFO_FILE]) {
      await move(path.join(root, part), path.join(outgoing, part));
      await move(path.join(incoming, part), path.join(root, part));
    }
  } catch (error) {
    for (const step of undo) await step().catch(() => {});
    throw error;
  }
}

/** Fetches the newest data from GitHub over HTTPS and installs it. */
export async function installDataFromGitHub() {
  let zipped: Buffer;
  try {
    const response = await fetch(VISVARUPA_ZIP_URL, {
      cache: "no-store",
      signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
    zipped = Buffer.from(await response.arrayBuffer());
  } catch (error) {
    console.error("Viśvarūpa download failed:", error);
    const cause = (error as Error & { cause?: { code?: string } }).cause?.code;
    throw new DataFilesError(
      `This server could not download from GitHub (${cause ?? (error as Error).message}). Download the ZIP in your browser and upload it here instead`,
    );
  }
  if (zipped.length > MAX_ZIP_BYTES) {
    throw new DataFilesError("The download is larger than expected");
  }
  return installDataZip(zipped, "github");
}

/** The data files of this server as a ZIP another server takes. */
export async function zipDataFiles(): Promise<Buffer> {
  if (listPackSlugs().length === 0) {
    throw new DataFilesError("There is no Viśvarūpa data on this server");
  }
  const root = visvarupaDir();
  const names: string[] = [];
  for (const part of PARTS) {
    const place = path.join(root, part);
    if (!existsSync(place)) continue;
    if (part.includes(".") || part === "LICENSE") names.push(part);
    else {
      for (const entry of await readdir(place, { recursive: true, withFileTypes: true })) {
        if (!entry.isFile()) continue;
        const file = path.join(entry.parentPath, entry.name);
        names.push(path.relative(root, file).split(path.sep).join("/"));
      }
    }
  }
  const zip = new JSZip();
  for (const place of pickDataFiles(names).values()) {
    zip.file(`visvarupa/${place}`, await readFile(path.join(root, place)));
  }
  return zip.generateAsync({
    type: "nodebuffer",
    compression: "DEFLATE",
    comment: visvarupaRevision() ?? undefined,
  });
}

export type DataFilesState = {
  installed: boolean;
  /** A developer's git clone, which git updates */
  clone: boolean;
  revision: string | null;
  info: DataInfo | null;
};

export function dataFilesState(): DataFilesState {
  const installed = listPackSlugs().length > 0;
  return {
    installed,
    clone: isVisvarupaClone(),
    revision: installed ? visvarupaRevision() : null,
    info: installed ? readDataInfo() : null,
  };
}
