import {
  nextReaderPage,
  previousReaderPage,
  READER_PAGE_SIZE,
  readerPageAt,
  readableText,
  sectionOffsets,
  textInScript,
  verseTextForVoice,
  type ReaderPageRef,
} from "../reader";

const sections = [{ count: 95 }, { count: 40 }, { count: 3 }];

describe("reader pages", () => {
  it("finds the page of a verse", () => {
    expect(readerPageAt(sections, 0)).toEqual({ section: 0, skip: 0 });
    expect(readerPageAt(sections, 94)).toEqual({ section: 0, skip: 80 });
    expect(readerPageAt(sections, 95)).toEqual({ section: 1, skip: 0 });
    expect(readerPageAt(sections, 137)).toEqual({ section: 2, skip: 0 });
    // a remembered place in a text that has become shorter
    expect(readerPageAt(sections, 500)).toEqual({ section: 0, skip: 0 });
  });

  it("walks the same pages forwards and backwards, each verse once", () => {
    const forwards: ReaderPageRef[] = [];
    let page: ReaderPageRef | undefined = { section: 0, skip: 0 };
    while (page) {
      forwards.push(page);
      page = nextReaderPage(sections, page);
    }
    const backwards: ReaderPageRef[] = [];
    page = forwards[forwards.length - 1];
    while (page) {
      backwards.unshift(page);
      page = previousReaderPage(sections, page);
    }
    expect(backwards).toEqual(forwards);
    const verses = forwards.reduce(
      (sum, { section, skip }) =>
        sum + Math.min(READER_PAGE_SIZE, sections[section].count - skip),
      0,
    );
    expect(verses).toBe(138);
  });

  it("counts the verses before each chapter", () => {
    expect(sectionOffsets(sections)).toEqual([0, 95, 135]);
  });
});

describe("textInScript", () => {
  const texts = [{ language: "SAN", value: "रामः" }];

  it("prefers what was entered", () => {
    expect(textInScript(texts, "SAN")).toBe("रामः");
  });

  it("converts from another script", () => {
    expect(textInScript(texts, "TEL")).toBe("రామః");
    expect(textInScript(texts, "IAST")).toBe("rāmaḥ");
  });

  it("does not invent a translation", () => {
    expect(textInScript(texts, "ENG")).toBeNull();
    expect(readableText(texts, "ENG")).toBe("रामः");
    expect(readableText([], "SAN")).toBe("");
  });
});

describe("verseTextForVoice", () => {
  const verse = [{ language: "SAN", value: "**रामः** ।" }];

  it("reads the text entered for the language", () => {
    const both = [...verse, { language: "TEL", value: "రాముడు" }];
    expect(verseTextForVoice(both, "te")).toBe("రాముడు");
    expect(verseTextForVoice(verse, "sa")).toBe("रामः ।");
  });

  it("converts the verse to the script of the voice", () => {
    expect(verseTextForVoice(verse, "te")).toMatch(/^రామః/);
  });

  it("has nothing for an English voice, or a verse without text", () => {
    expect(verseTextForVoice(verse, "en")).toBe("");
    expect(verseTextForVoice([], "te")).toBe("");
  });
});
