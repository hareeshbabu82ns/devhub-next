import { writeAsOneWord } from "./source";

const MAX_JOINS = 24;
const MAX_SPLITS = 20;

/**
 * The joined forms to choose from, most fully joined first (the service's own
 * order). Forms the service leaves apart ("रामो गच्छति") are written as one
 * word, because every entry of the word list has to be a single word.
 */
export function joinedForms(joins: string[]): string[] {
  const forms = joins.map((form) => writeAsOneWord(form)).filter(Boolean);
  return [...new Set(forms)].slice(0, MAX_JOINS);
}

/**
 * The ways to split one word, as lists of parts: full splits first, then the
 * two-part cuts that are not among them.
 */
export function wordSplitOptions(
  splits: string[][],
  pairs: Array<{ left: string; right: string; valid: boolean }>,
): string[][] {
  const seen = new Set<string>();
  const options: string[][] = [];
  const all = [
    ...splits,
    ...pairs.filter((p) => p.valid).map((p) => [p.left, p.right]),
  ];
  for (const raw of all) {
    const parts = raw.map((part) => part.trim()).filter(Boolean);
    const key = parts.join(" ");
    if (parts.length < 2 || seen.has(key)) continue;
    seen.add(key);
    options.push(parts);
    if (options.length >= MAX_SPLITS) break;
  }
  return options;
}

/**
 * Words to merge always form one unbroken run around `anchorId`. Tapping a
 * word outside the run extends the run to it, tapping an end of the run drops
 * that word, and tapping inside the run shortens it to the tapped word.
 */
export function toggleMergeRange(
  lineWordIds: string[],
  anchorId: string,
  currentIds: string[],
  tappedId: string,
): string[] {
  const anchor = lineWordIds.indexOf(anchorId);
  const tapped = lineWordIds.indexOf(tappedId);
  if (anchor < 0) return [];
  const indexes = currentIds
    .map((id) => lineWordIds.indexOf(id))
    .filter((i) => i >= 0);
  let start = Math.min(anchor, ...indexes);
  let end = Math.max(anchor, ...indexes);
  if (tapped >= 0 && tapped < anchor) {
    start = tapped === start ? tapped + 1 : tapped;
  } else if (tapped > anchor) {
    end = tapped === end ? tapped - 1 : tapped;
  }
  return lineWordIds.slice(start, end + 1);
}
