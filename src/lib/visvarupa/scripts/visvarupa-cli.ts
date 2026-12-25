#!/usr/bin/env tsx
/**
 * Viśvarūpa Tradition Packs from the command line: the same steps as
 * Scraper → Viśvarūpa packs. Nothing is written without --write.
 *
 *   pnpm visvarupa sync                         clone or update data/visvarupa (without git: download it)
 *   pnpm visvarupa list                         every pack: size, licence, Sahitya overlap
 *   pnpm visvarupa plan <pack> [filters]        dry run: what an import would write
 *   pnpm visvarupa import <pack> --write [filters] [--parent=<entityId>]
 *   pnpm visvarupa remove <pack> --write        take a pack's graph out again
 *
 * Filters (plan and import):
 *   --no-text --no-concepts --no-mentions --no-relations   leave a stage out
 *   --kinds=person,place          only these Viśvarūpa kinds
 *   --preds=FATHER_OF,KILLS       only these predicates
 *   --add-preds=CO_OCCURS_WITH    add to the default predicates
 *   --skip-preds=MENTIONS         remove from the default predicates
 *   --min-conf=0.8                drop edges below this confidence
 *   --status=approved,review      keep only these edge statuses
 *   --layers=causal,curated       keep only these edge layers
 *   --corpora=rv,yv               corpora to build as text (default: all without a Sahitya work)
 *   --root-type=OTHERS --section-type=ADHYAAYAM --verse-type=SLOKAM
 *   --json                        print the full plan / result as JSON
 */
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { defaultOptions, planImport, summarizeAll, summarizePack, type ImportOptions, type ImportPlan } from "../plan";
import { isVisvarupaClone, VISVARUPA_REPO, visvarupaDir } from "../reader";
import type { VvStatus } from "../types";

const args = process.argv.slice(2);
const flag = (name: string) => args.includes(`--${name}`);
const value = (name: string) => args.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const list = (name: string) => value(name)?.split(",").map((s) => s.trim()).filter(Boolean);
const [command, pack] = args.filter((a) => !a.startsWith("--"));

const fmt = (n: number) => n.toLocaleString("en-US");

async function options(slug: string): Promise<ImportOptions> {
  const base = defaultOptions(await summarizePack(slug));
  let preds = list("preds") ?? base.preds ?? [];
  preds = [...new Set([...preds, ...(list("add-preds") ?? [])])].filter((p) => !(list("skip-preds") ?? []).includes(p));
  return {
    ...base,
    stages: {
      text: base.stages.text && !flag("no-text"),
      concepts: !flag("no-concepts"),
      mentions: !flag("no-mentions"),
      relations: !flag("no-relations"),
    },
    kinds: list("kinds") ?? base.kinds,
    preds,
    minConf: value("min-conf") ? Number(value("min-conf")) : base.minConf,
    statuses: list("status") as VvStatus[] | undefined,
    layers: list("layers"),
    textCorpora: list("corpora") ?? base.textCorpora,
    textParentId: value("parent") ?? null,
    textTypes: {
      root: value("root-type") ?? base.textTypes?.root,
      section: value("section-type") ?? base.textTypes?.section,
      verse: value("verse-type") ?? base.textTypes?.verse,
    },
  };
}

function printPlan(p: ImportPlan) {
  console.log(`\n${p.title}  (${p.pack}, source "${p.source}")`);
  const s = p.options.stages;
  console.log(`  stages     text:${s.text} concepts:${s.concepts} mentions:${s.mentions} relations:${s.relations}`);
  console.log(`  concepts   ${fmt(p.concepts)}   ${Object.entries(p.byKind).map(([k, n]) => `${k} ${n}`).join(", ")}`);
  console.log(`  mentions   ${fmt(p.mentions)}`);
  console.log(`  relations  ${fmt(p.relations)}`);
  console.log(`  skipped    ${Object.entries(p.skipped).filter(([, n]) => n).map(([k, n]) => `${k} ${fmt(n)}`).join(", ") || "nothing"}`);
  for (const t of p.text) {
    console.log(`  text       ${t.corpus} ${t.title}: ${fmt(t.verses)} verses → ${t.sahityaWork ? `already in Sahitya (${t.sahityaWork})` : t.build ? "built as entities" : "not built"}`);
  }
  for (const l of p.loci) {
    const how = Object.entries(l.methods).map(([k, n]) => `${k} ${fmt(n!)}`).join(", ");
    console.log(`  loci       ${l.corpus} via ${l.route}${l.work ? ` (${l.work})` : ""}: ${fmt(l.resolved)}/${fmt(l.loci)} resolved${how ? ` [${how}]` : ""}${l.unmatched ? `, ${fmt(l.unmatched)} unmatched e.g. ${l.sampleUnmatched.slice(0, 3).join(" ")}` : ""}`);
  }
  for (const a of p.alignment) {
    console.log(`  alignment  ${a.corpus} ↔ ${a.work}${a.via ? ` via ${a.via}` : ""}: ${a.method} check ${a.matched}/${a.checked} (${Math.round(a.rate * 100)}%) ${a.ok ? "ok" : "NOT OK: only verses confirmed by text or quote attach"}`);
  }
  if (p.renamed.length) console.log(`  renamed    ${p.renamed.length} nodes share a name with another node, e.g. ${p.renamed.slice(0, 3).map((r) => `${r.id} → ${r.key}`).join(", ")}`);
  console.log(`  sample     ${p.sampleRelations.slice(0, 4).map((r) => `${r.from} —${r.label}→ ${r.to}`).join(" · ")}`);
}

async function main() {
  switch (command) {
    case "sync": {
      const dir = visvarupaDir();
      if (isVisvarupaClone()) execFileSync("git", ["-C", dir, "pull", "--ff-only"], { stdio: "inherit" });
      else if (!existsSync(dir)) execFileSync("git", ["clone", "--depth=1", `${VISVARUPA_REPO}.git`, dir], { stdio: "inherit" });
      else {
        // files the app loaded itself (Canon page, or a server's data folder)
        const { installDataFromGitHub } = await import("../data-files");
        const { packs, revision } = await installDataFromGitHub();
        console.log(`${packs} packs from ${revision.slice(0, 8)} in ${dir}`);
      }
      return;
    }
    case "list": {
      const all = await summarizeAll();
      if (!all.length) throw new Error(`No packs in ${visvarupaDir()}/packs. Run: pnpm visvarupa sync`);
      for (const s of all) {
        const overlap = s.corpora.filter((c) => c.sahityaWork).map((c) => `${c.id}=${c.sahityaWork}`);
        console.log(
          `${s.slug.padEnd(18)} ${String(s.packId).padEnd(6)} nodes ${fmt(s.nodes).padStart(6)}  edges ${fmt(s.edges).padStart(7)}  verses ${fmt(s.corpora.reduce((n, c) => n + c.verses, 0)).padStart(6)}  ${overlap.length ? `in Sahitya: ${overlap.join(" ")}` : "own text"}`,
        );
      }
      console.log(`\nGraph data: CC BY 4.0, Viśvarūpa (${VISVARUPA_REPO}). Source texts keep their own licences.`);
      return;
    }
    case "plan":
    case "import": {
      if (!pack) throw new Error(`Usage: pnpm visvarupa ${command} <pack>`);
      const opts = await options(pack);
      if (command === "plan" || !flag("write")) {
        const plan = await planImport(opts);
        if (flag("json")) console.log(JSON.stringify(plan, null, 2));
        else printPlan(plan);
        if (command === "import") console.log("\nDry run. Add --write to import.");
        return;
      }
      const { importPack } = await import("../importer");
      const result = await importPack(opts, (msg) => console.log(`  … ${msg}`));
      if (flag("json")) console.log(JSON.stringify(result, null, 2));
      else {
        printPlan(result.plan);
        console.log(`\nwritten in ${(result.ms / 1000).toFixed(1)}s`);
        for (const t of result.text) console.log(`  text       ${t.corpus}: ${t.created} created, ${t.updated} updated (root ${t.rootId})`);
        console.log(`  concepts   ${result.concepts.created} created, ${result.concepts.updated} updated, ${result.concepts.released} released`);
        console.log(`  mentions   ${result.mentions.written} on ${result.mentions.verses} verses, ${result.mentions.unmatched} without a verse`);
        console.log(`  relations  ${result.relations.written} (replaced ${result.relations.removed}), ${result.relations.unmatched} without a verse`);
        if (Object.keys(result.unmatchedLoci).length) console.log(`  unmatched  ${JSON.stringify(result.unmatchedLoci)}  (build the Sahitya work first, or these verses could not be confirmed)`);
      }
      return;
    }
    case "remove": {
      if (!pack) throw new Error("Usage: pnpm visvarupa remove <pack> --write");
      if (!flag("write")) {
        console.log("Removes the pack's relations, mentions and concept sources (built text entities stay). Add --write.");
        return;
      }
      const { removePackGraph } = await import("../importer");
      console.log(await removePackGraph(pack));
      return;
    }
    default:
      console.log(
        "Usage: pnpm visvarupa <sync|list|plan|import|remove> [pack] [--write] [filters]\nSee src/lib/visvarupa/scripts/visvarupa-cli.ts for the filters.",
      );
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
