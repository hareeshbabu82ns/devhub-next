export const DICTIONARY_LOOKUP_EVENT = "devhub:dictionary-lookup";

export interface DictionaryLookupEventDetail {
  word: string;
}

/**
 * Strips punctuation, dandas, brackets, and numerals from a clicked or
 * selected verse token so dictionary lookup receives a clean word.
 */
export function extractLookupWord(raw: string): string {
  return raw
    .trim()
    .replace(
      /^[\s"'“”‘’()[\]{},.;:!?।॥\p{N}\-–—]+|[\s"'“”‘’()[\]{},.;:!?।॥\p{N}\-–—]+$/gu,
      "",
    )
    .trim();
}

/** Splits a verse string into unique clickable word tokens. */
export function verseWordTokens(text: string, maxTokens = 40): string[] {
  const tokens = text
    .split(/\s+/)
    .map(extractLookupWord)
    .filter((w) => w.length >= 2);
  return [...new Set(tokens)].slice(0, maxTokens);
}

/** Opens the global DictionaryPopupWidget pre-filled with `word`. */
export function openDictionaryPopup(word: string) {
  if (typeof window === "undefined") return;
  const cleaned = extractLookupWord(word);
  if (!cleaned) return;
  window.dispatchEvent(
    new CustomEvent<DictionaryLookupEventDetail>(DICTIONARY_LOOKUP_EVENT, {
      detail: { word: cleaned },
    }),
  );
}
