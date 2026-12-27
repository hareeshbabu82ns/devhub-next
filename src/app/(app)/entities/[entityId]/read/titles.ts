import type { LanguageText } from "@/lib/audio/speech-options";
import { LANGUAGE_FONT_FAMILY } from "@/lib/constants";
import type { ReaderOutline, ReaderSection } from "@/lib/db/reader";
import { readableText } from "@/lib/reader";

export const oneLine = (text: string) => text.replace(/\s+/g, " ").trim();

export const fontOf = (language: string) =>
  LANGUAGE_FONT_FAMILY[language as keyof typeof LANGUAGE_FONT_FAMILY] ?? "";

export const bookTitle = (outline: ReaderOutline, language: string) =>
  oneLine(readableText(outline.title, language));

/** Titles from a book down to a chapter in one line, "" when it is the same. */
export const pathTitle = (path: LanguageText[][], language: string) =>
  path.map((title) => oneLine(readableText(title, language))).join(" › ");

/** The chapter's own title; verses right under the book go by the book's. */
export const chapterTitle = (
  outline: ReaderOutline,
  section: ReaderSection,
  language: string,
) => {
  const own = section.titles[section.titles.length - 1];
  return (own && oneLine(readableText(own, language))) || bookTitle(outline, language);
};

/** The parts of the book the chapter is in, "" when it has none. */
export const partTitle = (section: ReaderSection, language: string) =>
  pathTitle(section.titles.slice(0, -1), language);
