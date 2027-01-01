import {
  appLangForSpeech,
  speechLangForApp,
  toSpokenVerse,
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
  const { section, number } = verseAt(sections, index);
  return { section, skip: number - 1 - ((number - 1) % READER_PAGE_SIZE) };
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

/** The chapter a verse is in and its number there, both counted from the top. */
export function verseAt(sections: Sized[], index: number) {
  let left = Math.max(0, index);
  for (const [section, { count }] of sections.entries()) {
    if (left < count) return { section, number: left + 1 };
    left -= count;
  }
  return { section: 0, number: 1 };
}

/** Where a verse is counted over all chapters, 0 when its chapter is gone. */
export function indexOfVerse(
  sections: (Sized & { id: string })[],
  sectionId: string,
  number: number,
): number {
  let before = 0;
  for (const { id, count } of sections) {
    if (id === sectionId) return before + Math.min(number, count) - 1;
    before += count;
  }
  return 0;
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

/** Scripts a verse loses sounds in, or that hold its translation */
const NOT_FOR_VOICE = new Set(["TAM", "ENG"]);

/**
 * What a voice should record for a verse that is read in `language`. The
 * recording is kept for everyone, so it is the verse itself and not its
 * translation; the script only matters for how a voice pronounces it.
 */
export function verseTextToRecord(
  texts: LanguageText[],
  language: string,
): string {
  // romanised Sanskrit is spoken from Devanagari
  const script = appLangForSpeech(speechLangForApp(language)) ?? language;
  const text =
    (!NOT_FOR_VOICE.has(script) && textInScript(texts, script)) ||
    valueIn(texts, "SAN") ||
    valueIn(texts, "TEL") ||
    textInScript(texts, "SAN") ||
    readableText(texts, language);
  return toSpokenVerse(text);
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

/** Markdown as it reads when pasted into a message: no marks, lines kept. */
export const textToCopy = (markdown: string) =>
  markdown
    .replace(/^[ \t]*(?:-{3,}|\*{3,}|_{3,})[ \t]*$/gm, "")
    .replace(/^[ \t]*(?:#{1,6}|>)[ \t]+/gm, "")
    .replace(/(\*\*|__)(.+?)\1/g, "$2")
    .replace(/(^|[\s(])([*_])(\S(?:.*?\S)?)\2(?=[\s).,;:!?]|$)/gm, "$1$3")
    // verseParts() holds the closing mark to its line with one of these
    .replace(/\u00a0/g, " ")
    .replace(/^[ \t]+|[ \t]+$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

/* ---------- how a verse is set on the page ---------- */

const DIGITS = "0-9०-९౦-౯";
const DANDA = "(?:\\|\\|?|।।|[।॥])";
/** "|| 1-12 ||" or "॥ १२ ॥" at the end, keeping the mark before it */
const NUMBER_AT_END = new RegExp(
  `(${DANDA})\\s*([${DIGITS}]+(?:\\s?[.:\\-–]\\s?[${DIGITS}]+)*)\\s*${DANDA}\\s*$`,
);
/** "arjuna uvāca", also joined as in "bhagavānuvāca" */
const SPEAKER =
  /(?:[उु]वाच|[ऊू]चुः|[ఉు]వాచ|[ఊూ]చుః|uvāca|ūcuḥ|uvAcha|uvaacha|Uchu[Hh]|uvAca|UcuH)$/;

const westernDigits = (text: string) =>
  text.replace(/[०-९౦-౯]/g, (d) => String((d.charCodeAt(0) % 16) - 6));

export type VerseParts = {
  /** "Arjuna said" on a line of its own, "" when there is none */
  speaker: string;
  text: string;
  /** The number written at the end of the verse, as "1.12", or "" */
  number: string;
};

/**
 * Takes a verse apart so that each part can have its place on the page: the
 * number goes to the margin and the speaker above the verse.
 */
export function verseParts(verse: string): VerseParts {
  let number = "";
  const text = verse
    .trim()
    .replace(NUMBER_AT_END, (_, danda: string, written: string) => {
      number = westernDigits(written).replace(/\s?[.:\-–]\s?/g, ".");
      return danda;
    })
    // a mark never starts a line of its own on a narrow screen
    .replace(/ +(?=[|।॥])/g, "\u00a0");
  const [first, ...rest] = text.split("\n");
  const speaker = first.replace(/[\s|।॥,.:]+$/, "");
  return speaker.split(/\s+/).length <= 3 && SPEAKER.test(speaker)
    ? { speaker, text: rest.join("\n").trim(), number }
    : { speaker: "", text, number };
}

/** Chapters that follow each other in the same part of a book. */
export type ReaderGroup = { label: string; from: number; to: number };

/** `labels` name the part each chapter is in, in reading order. */
export function groupByPart(labels: string[]): ReaderGroup[] {
  const groups: ReaderGroup[] = [];
  labels.forEach((label, i) => {
    const last = groups[groups.length - 1];
    if (last?.label === label) last.to = i;
    else groups.push({ label, from: i, to: i });
  });
  return groups;
}
