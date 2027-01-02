/**
 * Phase 0 probe: check which Sahitya works with pc/xx/anv are captured in
 * MongoDB, benchmark sanscript-utils sandhiSplits / sentenceParse / dhatuLookup
 * against ~100 curated `pc` verses, and inspect payload sizes and `artha` language.
 *
 * Run: npx tsx scripts/probe-slokam-splitter.ts [--limit 100] [--work srimadbhagavadgita]
 */
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import sanscript from "@indic-transliteration/sanscript";
import { db } from "../src/lib/db";

const args = process.argv.slice(2);
const argValue = (name: string, fallback: string) => {
  const idx = args.indexOf(name);
  return idx >= 0 && args[idx + 1] ? args[idx + 1] : fallback;
};

const LIMIT = Math.max(1, Number(argValue("--limit", "100")) || 100);
const progress = args.includes("--verbose");
const WORK = argValue("--work", "srimadbhagavadgita");
const ENDPOINT = process.env.SANSCRIPT_UTILS_URL;

type PcItem = { w?: string; p?: Array<{ l?: string; fin?: string; t?: string; r?: string }>; e?: string };
type SourceRow = { c?: string; n?: string; v?: string; pc?: PcItem[]; anv?: string; xx?: unknown };

const normalize = (s: string) =>
  sanscript
    .t(s, "devanagari", "slp1")
    .replace(/[।॥|.,;:!?'"`~()[\]{}0-9०-९\-–—\s]/g, "")
    .replace(/[MH]$/g, (c) => (c === "M" ? "m" : "H"))
    .replace(/M/g, "m");

const splitLines = (verse: string) =>
  verse
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/॥\s*[०-९0-9.\-–]*\s*॥/g, "\n")
    .replace(/[।॥]/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

const percentile = (vals: number[], p: number) => {
  if (vals.length === 0) return 0;
  const sorted = [...vals].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length))];
};

async function gql<T>(query: string, variables: Record<string, unknown>, timeoutMs = 15_000): Promise<{ data: T; bytes: number; ms: number }> {
  if (!ENDPOINT) throw new Error("SANSCRIPT_UTILS_URL is not set");
  const start = Date.now();
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(timeoutMs),
  });
  const text = await res.text();
  const ms = Date.now() - start;
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${text.slice(0, 200)}`);
  const json = JSON.parse(text) as { data?: T; errors?: Array<{ message: string }> };
  if (json.errors?.length) throw new Error(json.errors.map((e) => e.message).join(", "));
  return { data: json.data as T, bytes: Buffer.byteLength(text, "utf8"), ms };
}

async function checkMongo() {
  console.log("=== MongoDB Sahitya Sources ===");
  try {
    const sources = await db.sahityaSource.findMany({
      orderBy: { work: "asc" },
      select: { work: true, title: true, rawCount: true, entityCount: true, capturedAt: true, builtAt: true },
    });
    if (sources.length === 0) {
      console.log("No SahityaSource rows captured in DB.");
      return;
    }
    for (const s of sources) {
      const [pcCount, anvCount, xxCount] = await Promise.all([
        db.$runCommandRaw({ count: "SahityaRawRecords", query: { work: s.work, "row.pc": { $exists: true, $ne: null } } }),
        db.$runCommandRaw({ count: "SahityaRawRecords", query: { work: s.work, "row.anv": { $exists: true, $ne: "" } } }),
        db.$runCommandRaw({ count: "SahityaRawRecords", query: { work: s.work, "row.xx": { $exists: true, $ne: null } } }),
      ]).then((res) => res.map((r) => Number((r as { n?: number }).n ?? 0)));
      console.log(
        `${s.work.padEnd(26)} raw=${String(s.rawCount).padStart(6)} entities=${String(s.entityCount).padStart(6)} pc=${String(pcCount).padStart(5)} anv=${String(anvCount).padStart(5)} xx=${String(xxCount).padStart(6)}`,
      );
    }
  } catch (err) {
    console.log("MongoDB check failed:", err instanceof Error ? err.message : String(err));
  }
}

async function probeSplitter() {
  console.log(`\n=== Sanskrit Utils Probe (${WORK}, limit=${LIMIT}) ===`);
  if (!ENDPOINT) {
    console.log("SANSCRIPT_UTILS_URL not set; skipping service probe.");
    return;
  }

  try {
    const v = await gql<{ version: string }>("query { version }", {}, 5_000);
    console.log(`Service reachable: version=${v.data.version} (${v.ms}ms)`);
  } catch (err) {
    console.log("Sanskrit utils service NOT reachable:", err instanceof Error ? err.message : String(err));
    return;
  }

  const filePath = path.join(process.cwd(), "data/sanskritsahitya-com-data", WORK, `${WORK}.json`);
  if (!fs.existsSync(filePath)) {
    console.log(`Source file not found: ${filePath}`);
    return;
  }
  const raw = JSON.parse(fs.readFileSync(filePath, "utf8")) as { data: SourceRow[] };
  const sample = raw.data.filter((r) => r.v && Array.isArray(r.pc) && r.pc.length > 0).slice(0, LIMIT);
  console.log(`Loaded ${sample.length} verses with pc from ${filePath}`);

  // Check dhatuLookup.artha language on a few common roots
  console.log("\n--- Dhatu artha sample ---");
  for (const root of ["gam", "kf", "BU"]) {
    try {
      const d = await gql<{ dhatus: Array<{ dhatu: string; mulaDhatu: string; artha: string; gana: string }> }>(
        `query($dhatu: String!) { dhatus(dhatu: $dhatu, schemeFrom: SLP1, schemeTo: DEVANAGARI) { dhatu mulaDhatu artha gana } }`,
        { dhatu: root },
      );
      console.log(`root=${root} (${d.ms}ms):`, JSON.stringify(d.data.dhatus.slice(0, 2)));
    } catch (err) {
      console.log(`root=${root} error:`, err instanceof Error ? err.message : String(err));
    }
  }

  const splitTimes: number[] = [];
  const parseTimes: number[] = [];
  const parseBytes: number[] = [];
  let top1 = 0;
  let top5 = 0;
  let compared = 0;
  let splitErrors = 0;
  let parseOk = 0;
  let parseNoParse = 0;
  let parseTimeout = 0;
  let parseErrors = 0;

  for (const row of sample) {
    const lines = splitLines(row.v!);
    const expectedWords = (row.pc ?? []).map((p) => normalize(p.w ?? "")).filter(Boolean);
    if (expectedWords.length === 0 || lines.length === 0) continue;

    // Compare joined top-1 / top-5 per-line split accuracy against whole-verse pc
    const lineResults: string[][][] = [];
    let failed = false;
    for (const line of lines) {
      try {
        const res = await gql<{ splits: string[][] }>(
          `query($text: String!, $limit: Int) { splits(text: $text, schemeFrom: DEVANAGARI, schemeTo: DEVANAGARI, limit: $limit) }`,
          { text: line, limit: 5 },
        );
        splitTimes.push(res.ms);
        lineResults.push(res.data.splits ?? []);
      } catch {
        splitErrors++;
        failed = true;
        break;
      }
    }
    if (failed) continue;

    compared++;
    const top1Joined = lineResults.flatMap((lr) => lr[0] ?? []).map(normalize).filter(Boolean);
    if (top1Joined.join("|") === expectedWords.join("|")) {
      top1++;
      top5++;
    } else {
      // Check if ANY combination of top-5 per line matches (bounded beam)
      const matchesLine = (lineIdx: number, expectedOffset: number): boolean => {
        if (lineIdx === lineResults.length) return expectedOffset === expectedWords.length;
        for (const cand of lineResults[lineIdx].slice(0, 5)) {
          const norm = cand.map(normalize).filter(Boolean);
          if (norm.length === 0) continue;
          const slice = expectedWords.slice(expectedOffset, expectedOffset + norm.length);
          if (slice.length === norm.length && slice.every((w, i) => w === norm[i])) {
            if (matchesLine(lineIdx + 1, expectedOffset + norm.length)) return true;
          }
        }
        return false;
      };
      if (matchesLine(0, 0)) top5++;
    }

    // Also probe whole-verse preSegmented parse on first 10 verses
    if (progress) console.log(`[${compared}] ${row.c}.${row.n} lines=${lines.length} lineMs=${lineResults.length ? "ok" : "none"}`);
    if (compared <= 10) {
      const joined = (row.pc ?? []).map((p) => (p.w ?? "").trim()).filter(Boolean).join(" ");
      try {
        const p = await gql<{ parse: Array<{ status?: string }> }>(
          `query($text: String!) {
            parse(text: $text, schemeFrom: DEVANAGARI, schemeTo: DEVANAGARI, preSegmented: true, limit: 1, parseLimit: 1) {
              status
              split
              analysis { cost graph { node { index pada root tags } predecessor { index } relation: sambandha } }
              analysisSplitDot { graph { node { index pada root tags } predecessor { index } relation: sambandha } }
            }
          }`,
          { text: joined },
          25_000,
        );
        parseTimes.push(p.ms);
        parseBytes.push(p.bytes);
        const st = p.data.parse?.[0]?.status;
        if (st === "OK") parseOk++;
        else if (st === "NO_PARSE") parseNoParse++;
        else if (st === "TIMEOUT") parseTimeout++;
      } catch {
        parseErrors++;
      }
    }
  }

  console.log("\n--- Splitter summary ---");
  console.log(`compared=${compared} errors=${splitErrors} top1=${top1}/${compared} (${compared ? ((top1 / compared) * 100).toFixed(1) : 0}%) top5=${top5}/${compared} (${compared ? ((top5 / compared) * 100).toFixed(1) : 0}%)`);
  console.log(`per-line latency ms: p50=${percentile(splitTimes, 50)} p95=${percentile(splitTimes, 95)} max=${Math.max(0, ...splitTimes)}`);
  console.log("\n--- Whole-verse preSegmented parse (first 20) ---");
  console.log(`ok=${parseOk} no_parse=${parseNoParse} timeout=${parseTimeout} errors=${parseErrors}`);
  console.log(`parse latency ms: p50=${percentile(parseTimes, 50)} p95=${percentile(parseTimes, 95)}`);
  console.log(`parse bytes (incl. analysisSplitDot): p50=${percentile(parseBytes, 50)} p95=${percentile(parseBytes, 95)} max=${Math.max(0, ...parseBytes)}`);
}

async function main() {
  try {
    await checkMongo();
    await probeSplitter();
  } finally {
    await db.$disconnect().catch(() => {});
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
