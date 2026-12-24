import {
  appLangForSpeech,
  toVerseSpeechText,
  verseTextForSpeech,
  type LanguageText,
} from "@/lib/audio/speech-options";
import {
  convertTextSmart,
  getSchemeOption,
} from "@/lib/sanscript/transliteration";

/** Verses fetched at a time. */
export const READER_PAGE_SIZE = 40;

type Sized = { count: number };

/** One fetch: `skip` verses into chapter number `section`. */
export type ReaderPageRef = { section: number; skip: number };

/** The page holding the verse at `index`, counted over all chapters. */
export function readerPageAt(sections: Sized[], index: number): ReaderPageRef {
  let left = Math.max(0, index);
  for (const [section, { count }] of sections.entries()) {
    if (left < count) return { section, skip: left - (left % READER_PAGE_SIZE) };
    left -= count;
  }
  return { section: 0, skip: 0 };
}

export function nextReaderPage(
  sections: Sized[],
  { section, skip }: ReaderPageRef,
): ReaderPageRef | undefined {
  if (skip + READER_PAGE_SIZE < sections[section].count) {
    return { section, skip: skip + READER_PAGE_SIZE };
  }
  return section + 1 < sections.length
    ? { section: section + 1, skip: 0 }
    : undefined;
}

export function previousReaderPage(
  sections: Sized[],
  { section, skip }: ReaderPageRef,
): ReaderPageRef | undefined {
  if (skip > 0) return { section, skip: Math.max(0, skip - READER_PAGE_SIZE) };
  if (section === 0) return undefined;
  const { count } = sections[section - 1];
  return {
    section: section - 1,
    skip: Math.floor((count - 1) / READER_PAGE_SIZE) * READER_PAGE_SIZE,
  };
}

/** How many verses come before each chapter. */
export function sectionOffsets(sections: Sized[]): number[] {
  let sum = 0;
  return sections.map(({ count }) => {
    const start = sum;
    sum += count;
    return start;
  });
}

const valueIn = (texts: LanguageText[], language: string) =>
  texts.find((t) => t.language === language)?.value.trim() || "";

/**
 * A verse in the wanted script: as it was entered, or converted from one it
 * was entered in. `null` when there is nothing to convert from.
 */
export function textInScript(
  texts: LanguageText[],
  language: string,
): string | null {
  const own = valueIn(texts, language);
  if (own) return own;
  if (!getSchemeOption(language)) return null;
  // Tamil and English spelling lose sounds, so they are no source
  const source = ["SAN", "TEL", "IAST", "SLP1", "ITRANS"].find((l) =>
    valueIn(texts, l),
  );
  return source
    ? convertTextSmart(valueIn(texts, source), language, source)
    : null;
}

/**
 * What a voice should read for a verse: its text in that language, else the
 * verse converted to the language's script. English is left out: a verse has a
 * translation in English or nothing to read. "" when there is no text.
 */
export function verseTextForVoice(
  texts: LanguageText[],
  speechLang: string,
): string {
  const own = verseTextForSpeech(texts, speechLang);
  const script = appLangForSpeech(speechLang);
  if (own || !script || script === "ENG") return own;
  return toVerseSpeechText(textInScript(texts, script) ?? "");
}

/** The verse in the wanted script, else whatever there is. */
export const readableText = (texts: LanguageText[], language: string) =>
  textInScript(texts, language) ??
  texts.find((t) => t.value.trim())?.value.trim() ??
  "";

/** The meaning in the wanted language, else in one it exists in. */
export const readableMeaning = (texts: LanguageText[], language: string) =>
  valueIn(texts, language) ||
  valueIn(texts, "ENG") ||
  (texts.find((t) => t.value.trim())?.value.trim() ?? "");
