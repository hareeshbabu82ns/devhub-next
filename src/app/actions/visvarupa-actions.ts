"use server";

/**
 * Viśvarūpa packs (Scraper → Viśvarūpa packs): load the data files, list the
 * Tradition Packs in them, plan an import (dry run, files only) and, by hand, run
 * it. Writing needs an administrator; planning only a signed-in user.
 * The big packs (Mahābhārata, Vedas) are quicker from the CLI:
 * `pnpm visvarupa import <pack> --write`.
 */

import { z } from "zod";
import { auth } from "@/lib/auth";
import { hasVisvarupaData, visvarupaRevision } from "@/lib/visvarupa/reader";
import { dataFilesState, installDataFromGitHub, type DataFilesState } from "@/lib/visvarupa/data-files";
import { defaultOptions, planImport, summarizeAll, summarizePack, type ImportOptions, type ImportPlan, type PackSummary } from "@/lib/visvarupa/plan";
import type { ImportResult } from "@/lib/visvarupa/importer";

export type VvResponse<T> = { status: "success"; data: T } | { status: "error"; error: string };

const Slug = z.string().regex(/^[a-z0-9][a-z0-9-]*$/, "Invalid pack");
const Options = z.object({
  pack: Slug,
  stages: z.object({ text: z.boolean(), concepts: z.boolean(), mentions: z.boolean(), relations: z.boolean() }),
  kinds: z.array(z.string().max(40)).max(60).optional(),
  preds: z.array(z.string().max(60)).max(300).optional(),
  minConf: z.number().min(0).max(1).optional(),
  statuses: z.array(z.enum(["auto", "review", "approved"])).optional(),
  layers: z.array(z.string().max(30)).max(10).optional(),
  textCorpora: z.array(z.string().max(30)).max(20).optional(),
  textParentId: z.string().regex(/^[0-9a-f]{24}$/i).nullable().optional(),
  textTypes: z
    .object({ root: z.string().max(40).optional(), section: z.string().max(40).optional(), verse: z.string().max(40).optional() })
    .optional(),
});

async function guard(admin: boolean): Promise<string | null> {
  const session = await auth();
  if (!session?.user) return "Please sign in";
  if (admin && session.user.role !== "ADMIN") return "Only administrators can do this";
  return null;
}

async function run<T>(admin: boolean, fn: () => Promise<T>): Promise<VvResponse<T>> {
  try {
    const denied = await guard(admin);
    if (denied) return { status: "error", error: denied };
    return { status: "success", data: await fn() };
  } catch (error) {
    if (error instanceof z.ZodError) return { status: "error", error: error.issues.map((i) => i.message).join(", ") };
    console.error("Viśvarūpa:", error);
    return { status: "error", error: error instanceof Error ? error.message : String(error) };
  }
}

export type PackState = {
  importedAt: string | null;
  lastError: string | null;
  revision: string | null;
  result: Record<string, unknown> | null;
  rootEntityId: string | null;
};

export type VvOverview = {
  available: boolean;
  files: DataFilesState;
  revision: string | null;
  packs: (PackSummary & { defaults: ImportOptions; state: PackState | null })[];
  isAdmin: boolean;
  /** the database could not be read (import state unknown); planning still works */
  dbError: string | null;
};

export async function getVisvarupaOverview(): Promise<VvResponse<VvOverview>> {
  return run(false, async () => {
    const session = await auth();
    const available = hasVisvarupaData();
    const packs = available ? await summarizeAll() : [];
    let states = new Map<string, PackState>();
    let dbError: string | null = null;
    try {
      const { packStates } = await import("@/lib/visvarupa/importer");
      states = new Map(
        (await packStates()).map((s) => [
          s.slug,
          {
            importedAt: s.importedAt?.toISOString() ?? null,
            lastError: s.lastError,
            revision: s.revision,
            result: (s.result as Record<string, unknown> | null) ?? null,
            rootEntityId: s.rootEntityId,
          },
        ]),
      );
    } catch (error) {
      dbError = error instanceof Error ? error.message.split("\n")[0] : String(error);
    }
    return {
      available,
      files: dataFilesState(),
      revision: available ? visvarupaRevision() : null,
      packs: packs.map((p) => ({ ...p, defaults: defaultOptions(p), state: states.get(p.slug) ?? null })),
      isAdmin: session?.user?.role === "ADMIN",
      dbError,
    };
  });
}

/** Fetches the newest data files from GitHub, for a server without git. */
export async function downloadVisvarupaData(): Promise<VvResponse<{ packs: number; revision: string }>> {
  return run(true, async () => {
    const { packs, revision } = await installDataFromGitHub();
    return { packs, revision };
  });
}

export async function getVisvarupaPack(slug: string): Promise<VvResponse<PackSummary>> {
  return run(false, async () => summarizePack(Slug.parse(slug)));
}

/** Dry run: reads the pack files and the Sahitya data files, writes nothing. */
export async function planVisvarupaImport(options: ImportOptions): Promise<VvResponse<ImportPlan>> {
  return run(false, async () => planImport(Options.parse(options) as ImportOptions));
}

/** Imports one pack with these options. Run by hand from the scraper page. */
export async function runVisvarupaImport(options: ImportOptions): Promise<VvResponse<Omit<ImportResult, "plan"> & { plan: ImportPlan }>> {
  return run(true, async () => {
    const { importPack } = await import("@/lib/visvarupa/importer");
    return importPack(Options.parse(options) as ImportOptions);
  });
}

/** Removes a pack's relations, mentions and concept sources (built text entities stay). */
export async function removeVisvarupaGraph(slug: string): Promise<VvResponse<{ relations: number; verses: number; concepts: number }>> {
  return run(true, async () => {
    const { removePackGraph } = await import("@/lib/visvarupa/importer");
    return removePackGraph(Slug.parse(slug));
  });
}
