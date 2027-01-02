import { effectiveGloss } from "./compose";
import { activeCandidate, type SlokamAnalysisDoc } from "./types";

export type DiffEntry = {
  category: "split" | "root" | "gloss" | "anvaya" | "meaning" | "lock";
  label: string;
  before: string;
  after: string;
};

/**
 * Semantic diff between two `SlokamAnalysisDoc` snapshots. Completely ignores
 * visual metadata (`canvas.*` positions, zoom, notes layout).
 */
export function diffAnalysisDocs(
  before: SlokamAnalysisDoc,
  after: SlokamAnalysisDoc,
): DiffEntry[] {
  const entries: DiffEntry[] = [];

  // 1. Per-line split changes
  for (const afterLine of after.lineSplits) {
    const beforeLine = before.lineSplits.find(
      (ls) => ls.lineId === afterLine.lineId,
    );
    const bTokens = beforeLine ? (activeCandidate(beforeLine)?.tokens ?? []) : [];
    const aTokens = activeCandidate(afterLine)?.tokens ?? [];
    if (bTokens.join(" ") !== aTokens.join(" ")) {
      entries.push({
        category: "split",
        label: `Line ${afterLine.lineId.replace(/^l/, "")} split`,
        before: bTokens.join(" "),
        after: aTokens.join(" "),
      });
    }
  }

  // 1b. Sub-word compound splits and merges (activeWordIds delta)
  const bActiveSurfaces = before.activeWordIds
    .map((id) => before.words[id]?.surface ?? "")
    .filter(Boolean);
  const aActiveSurfaces = after.activeWordIds
    .map((id) => after.words[id]?.surface ?? "")
    .filter(Boolean);
  if (
    bActiveSurfaces.join(" ") !== aActiveSurfaces.join(" ") &&
    entries.every((e) => e.category !== "split")
  ) {
    entries.push({
      category: "split",
      label: "Word split / merge",
      before: bActiveSurfaces.join(" "),
      after: aActiveSurfaces.join(" "),
    });
  }

  // 2. Word-level root, gloss, and lock changes (matching existing wordIds)
  for (const id of after.activeWordIds) {
    const aw = after.words[id];
    const bw = before.words[id];
    if (!aw || !bw) continue;

    const br = bw.chosen.readingId
      ? bw.readings.find((r) => r.id === bw.chosen.readingId)
      : bw.readings[0];
    const ar = aw.chosen.readingId
      ? aw.readings.find((r) => r.id === aw.chosen.readingId)
      : aw.readings[0];
    const bRoot = br ? `${br.isRoot ? "√" : ""}${br.stem}` : "";
    const aRoot = ar ? `${ar.isRoot ? "√" : ""}${ar.stem}` : "";
    if (bRoot !== aRoot) {
      entries.push({
        category: "root",
        label: `${aw.surface} root`,
        before: bRoot || "—",
        after: aRoot || "—",
      });
    }

    const bg = effectiveGloss(bw).text;
    const ag = effectiveGloss(aw).text;
    if (bg !== ag) {
      entries.push({
        category: "gloss",
        label: `${aw.surface} gloss`,
        before: bg || "—",
        after: ag || "—",
      });
    }

    if (bw.locked !== aw.locked) {
      entries.push({
        category: "lock",
        label: `${aw.surface}`,
        before: bw.locked ? "locked" : "unlocked",
        after: aw.locked ? "locked" : "unlocked",
      });
    }
  }

  // 3. Anvaya order (active words only)
  const bActiveSet = new Set(before.activeWordIds);
  const aActiveSet = new Set(after.activeWordIds);
  const bAnv = before.anvaya.items
    .filter((i) => i.kind === "connector" || bActiveSet.has(i.wordId))
    .map((i) =>
      i.kind === "connector" ? `[${i.text}]` : (before.words[i.wordId]?.surface ?? i.wordId),
    )
    .join(" ");
  const aAnv = after.anvaya.items
    .filter((i) => i.kind === "connector" || aActiveSet.has(i.wordId))
    .map((i) =>
      i.kind === "connector" ? `[${i.text}]` : (after.words[i.wordId]?.surface ?? i.wordId),
    )
    .join(" ");
  if (bAnv !== aAnv) {
    entries.push({
      category: "anvaya",
      label: "Anvaya order",
      before: bAnv || "—",
      after: aAnv || "—",
    });
  }

  // 4. Polished meaning
  if (before.meaning.polishedText !== after.meaning.polishedText) {
    entries.push({
      category: "meaning",
      label: "Meaning",
      before: before.meaning.polishedText.slice(0, 120) || "—",
      after: after.meaning.polishedText.slice(0, 120) || "—",
    });
  }

  return entries;
}

/** Concise one-line summary for auto-labelling checkpoints. */
export function summarizeDiff(entries: DiffEntry[]): string {
  if (entries.length === 0) return "Saved snapshot (no semantic changes)";
  const counts = new Map<DiffEntry["category"], number>();
  for (const e of entries) counts.set(e.category, (counts.get(e.category) ?? 0) + 1);
  const parts: string[] = [];
  if (counts.get("split")) parts.push(`${counts.get("split")} split`);
  if (counts.get("root")) parts.push(`${counts.get("root")} root`);
  if (counts.get("gloss")) parts.push(`${counts.get("gloss")} gloss`);
  if (counts.get("anvaya")) parts.push("anvaya reordered");
  if (counts.get("meaning")) parts.push("meaning updated");
  if (counts.get("lock")) parts.push(`${counts.get("lock")} lock`);
  return `Changed ${parts.join(", ")}`;
}
