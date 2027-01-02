import { toNormalizedSlp1 } from "./source";

/** Tells by sound which words belong to which line of a verse. */

/** Words further than this from a line (0 same, 1 unrelated) are not its words */
const MAX_LINE_DRIFT = 0.6;
/** A split covers one line, a few neighbouring ones, or the whole verse */
const MAX_NEIGHBOURS = 4;

/**
 * How many letters have to change to get from one text to the other, or to any
 * piece of the other with `within`.
 */
function levenshtein(a: string, b: string, within = false): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return within ? 0 : n;
  if (n === 0) return m;
  const prev = Array.from({ length: n + 1 }, (_, i) => (within ? 0 : i));
  const cur = new Array<number>(n + 1);
  for (let i = 1; i <= m; i++) {
    cur[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= n; j++) prev[j] = cur[j];
  }
  return within ? Math.min(...prev) : prev[n];
}

/**
 * Leaves out what sandhi changes (visarga/s/r, anusvara/nasals, vowels that
 * run together), so that split words sound like the line they came from.
 */
function coarseSound(slp: string): string {
  return slp
    .replace(/[HsrmMnNYR]/g, "N")
    .replace(/[oOeE]/g, "a")
    .replace(/[AIU]/g, (c) => c.toLowerCase())
    .replace(/['’]/g, "");
}

/**
 * Splits words that run on across lines by choosing the cuts where the joined
 * words of each line sound most like its text. Counting letters instead would
 * let a trailing `च` slide onto the next line.
 */
export function partitionByLine<T>(
  words: T[],
  slp1Of: (word: T) => string,
  lineSlps: string[],
): T[][] {
  const L = lineSlps.length;
  const W = words.length;
  if (L <= 1 || W <= 1) return [words];

  const wordSounds = words.map((w) => coarseSound(slp1Of(w)));
  const targetSounds = lineSlps.map(coarseSound);
  const joined = (i: number, j: number) => wordSounds.slice(i, j).join("");

  // dp[l][k] = least cost of giving words[0..k) to lines[0..l)
  const INF = 1e9;
  const dp: number[][] = Array.from({ length: L + 1 }, () =>
    new Array<number>(W + 1).fill(INF),
  );
  const back: number[][] = Array.from({ length: L + 1 }, () =>
    new Array<number>(W + 1).fill(0),
  );
  dp[0][0] = 0;

  for (let l = 1; l <= L; l++) {
    const target = targetSounds[l - 1];
    for (let k = l; k <= W - (L - l); k++) {
      for (let prev = l - 1; prev < k; prev++) {
        if (dp[l - 1][prev] >= INF) continue;
        const cost = dp[l - 1][prev] + levenshtein(joined(prev, k), target);
        if (cost < dp[l][k]) {
          dp[l][k] = cost;
          back[l][k] = prev;
        }
      }
    }
  }

  const cuts = new Array<number>(L + 1);
  cuts[L] = W;
  for (let l = L; l >= 1; l--) {
    cuts[l - 1] = back[l][cuts[l]];
  }
  return Array.from({ length: L }, (_, l) => words.slice(cuts[l], cuts[l + 1]));
}

/** How far words are from a line: 0 when they sound the same, 1 at most */
function drift(wordsSlp1: string, lineSlp1: string): number {
  const a = coarseSound(wordsSlp1);
  const b = coarseSound(lineSlp1);
  return levenshtein(a, b) / Math.max(1, a.length, b.length);
}

/** Whether words stand somewhere in a line, allowing for sandhi */
export function occurIn(wordsSlp1: string, lineSlp1: string): boolean {
  const words = coarseSound(wordsSlp1);
  return (
    levenshtein(words, coarseSound(lineSlp1), true) <=
    MAX_LINE_DRIFT * words.length
  );
}

/**
 * Finds the line, or the neighbouring lines, that a split made elsewhere
 * belongs to. Null when the words are not from this verse.
 */
export function matchSplitToLines(
  /** In Devanagari */
  tokens: string[],
  lines: Array<{ id: string; slp1: string }>,
): Array<{ lineId: string; tokens: string[] }> | null {
  if (tokens.length === 0 || lines.length === 0) return null;
  const words = tokens.map((text) => ({
    text,
    slp1: toNormalizedSlp1(text, "SAN"),
  }));
  const all = words.map((w) => w.slp1).join("");

  let best: { from: number; to: number; off: number } | null = null;
  for (let from = 0; from < lines.length; from++) {
    for (let to = from + 1; to <= lines.length; to++) {
      const whole = from === 0 && to === lines.length;
      if (to - from > words.length) break;
      if (to - from > MAX_NEIGHBOURS && !whole) continue;
      const text = lines.slice(from, to).map((l) => l.slp1).join("");
      const off = drift(all, text);
      if (!best || off < best.off) best = { from, to, off };
    }
  }
  if (!best || best.off > MAX_LINE_DRIFT) return null;

  const chosen = lines.slice(best.from, best.to);
  return partitionByLine(
    words,
    (w) => w.slp1,
    chosen.map((l) => l.slp1),
  ).map((part, i) => ({
    lineId: chosen[i].id,
    tokens: part.map((w) => w.text),
  }));
}
