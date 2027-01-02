import type { WordGloss } from "./types";

const MAX_CHIPS = 6;
const MAX_CHIP_LEN = 64;

const stripMarkdown = (text: string) =>
  text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_`~]/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const ABBREV_PREFIX =
  /^(?:mfn|mf|mn|fn|ind|adj|adv|vb|subst|pron|num|prep|conj|interj|m|f|n|cf|lit|esp|prob|fr|gr|cl|p\.|a\.|ā\.)\.?\s+/i;

const cleanSegment = (raw: string): string => {
  let s = raw
    .replace(/^\d+[.)]\s*/, "")
    .replace(/^[ivxlcdm]+\.\s*/i, "")
    .replace(/^\([^)]{1,16}\)\s*/, "")
    .replace(/^[-–—•·:;,]+\s*/, "")
    .replace(/\s*[-–—:;,.]+$/, "")
    .trim();
  // Strip stacked grammar abbreviations at the start (e.g. "m. n. action")
  for (let i = 0; i < 3; i++) {
    const next = s.replace(ABBREV_PREFIX, "").trim();
    if (next === s) break;
    s = next;
  }
  // Drop pure reference stubs
  if (/^(see|cf\.?|q\.v\.?|v\.|ib\.|ibid\.?)$/i.test(s)) return "";
  if (s.length < 2) return "";
  if (s.length > MAX_CHIP_LEN) {
    const cut = s.slice(0, MAX_CHIP_LEN);
    const space = cut.lastIndexOf(" ");
    s = (space > 24 ? cut.slice(0, space) : cut).trim();
  }
  return s;
};

/**
 * Extracts concise, selectable gloss chips from a dictionary entry or
 * dhātupāṭha `artha`. Never mixes Sanskrit dhātupāṭha definitions into English.
 */
export function extractGlossChips(input: {
  description?: string | null;
  dict?: string;
  language?: string;
  origin: "devhub" | "service" | "imported";
  entryId?: string;
  max?: number;
}): WordGloss[] {
  const max = input.max ?? MAX_CHIPS;
  const raw = stripMarkdown(input.description ?? "");
  if (!raw) return [];

  const isDhatu = input.dict === "DHATU_PATA";
  const detectedLang =
    input.language ??
    (isDhatu || (/[ऀ-ॿ]/.test(raw) && !/[a-zA-Z]{4,}/.test(raw))
      ? "SAN"
      : "ENG");

  const parts = raw
    .split(/[;|]|(?:\s+\d+\.\s+)|(?:\s+—\s+)/)
    .flatMap((part) => {
      const cleaned = cleanSegment(part);
      if (!cleaned) return [];
      // Split short comma-separated glosses when there are no parentheticals
      if (cleaned.length <= 60 && !/[()]/.test(cleaned) && cleaned.includes(",")) {
        return cleaned
          .split(",")
          .map(cleanSegment)
          .filter(Boolean);
      }
      return [cleaned];
    });

  const seen = new Set<string>();
  const out: WordGloss[] = [];
  for (const text of parts) {
    const key = text.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      id: `g-${input.origin}-${out.length}-${key.slice(0, 12).replace(/\W+/g, "") || "x"}`,
      text,
      language: detectedLang,
      origin: input.origin,
      entryId: input.entryId,
      dict: input.dict,
    });
    if (out.length >= max) break;
  }
  return out;
}
