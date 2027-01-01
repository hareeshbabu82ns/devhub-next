import {
  groupByPart,
  indexOfVerse,
  nextReaderPage,
  previousReaderPage,
  READER_PAGE_SIZE,
  readerPageAt,
  readableText,
  sectionOffsets,
  textInScript,
  textToCopy,
  verseAt,
  verseParts,
  verseTextForVoice,
  verseTextToRecord,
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

describe("verseParts", () => {
  it("puts the number and the speaker apart", () => {
    expect(
      verseParts("धृतराष्ट्र उवाच |\nधर्मक्षेत्रे कुरुक्षेत्रे |\nकिमकुर्वत सञ्जय || 1-1 ||"),
    ).toEqual({
      speaker: "धृतराष्ट्र उवाच",
      text: "धर्मक्षेत्रे कुरुक्षेत्रे\u00a0|\nकिमकुर्वत सञ्जय\u00a0||",
      number: "1.1",
    });
  });

  it.each([
    ["तत् सत् ॥ १.१२ ॥", "तत् सत् ॥", "1.12"],
    ["తత్ సత్ ॥ ౧౨ ॥", "తత్ సత్ ॥", "12"],
    ["tat sat || 2 - 47 ||", "tat sat ||", "2.47"],
    ["tat sat |3|", "tat sat |", "3"],
    ["tat sat ||", "tat sat ||", ""],
    ["108 names", "108 names", ""],
    // a number that is part of the text
    ["he wrote | in 1947", "he wrote | in 1947", ""],
  ])("finds the number of %s", (verse, text, number) => {
    expect(verseParts(verse)).toEqual({
      speaker: "",
      // marks stay on the line of the word before them
      text: text.replace(/ (?=[|॥])/g, "\u00a0"),
      number,
    });
  });

  it.each([
    "श्रीभगवानुवाच ।",
    "अर्जुन उवाच",
    "ऋषय ऊचुः ||",
    "శ్రీభగవానువాచ |",
    "arjuna uvāca |",
    "arjuna uvAcha |",
  ])("knows %s as a speaker, also alone", (line) => {
    const name = line.replace(/[\s|।]+$/, "");
    expect(verseParts(`${line}\nab cd ||`)).toEqual({ speaker: name, text: "ab cd\u00a0||", number: "" });
    expect(verseParts(line)).toEqual({ speaker: name, text: "", number: "" });
  });

  it("leaves a verse whole in which someone speaks", () => {
    const verse = "सेनयोरुभयोर्मध्ये स्थितं वचनमिदम् उवाच |\nउवाच पार्थ ||";
    expect(verseParts(verse)).toEqual({
      speaker: "",
      text: verse.replace(/ \|/g, "\u00a0|"),
      number: "",
    });
  });
});

describe("groupByPart", () => {
  it("keeps neighbouring chapters of one part together", () => {
    expect(groupByPart(["Bāla", "Bāla", "Ayodhyā", "Bāla"])).toEqual([
      { label: "Bāla", from: 0, to: 1 },
      { label: "Ayodhyā", from: 2, to: 2 },
      { label: "Bāla", from: 3, to: 3 },
    ]);
    expect(groupByPart([])).toEqual([]);
  });
});

describe("verseTextToRecord", () => {
  const san = { language: "SAN", value: "धर्मक्षेत्रे |\nकुरुक्षेत्रे ||" };
  const tel = { language: "TEL", value: "ధర్మక్షేత్రే" };
  const eng = { language: "ENG", value: "On the field of dharma" };

  it("takes the script being read, with its lines and marks", () => {
    expect(verseTextToRecord([san, tel], "TEL")).toBe("ధర్మక్షేత్రే");
    expect(verseTextToRecord([san, tel], "SAN")).toBe(
      "धर्मक्षेत्रे ।\nकुरुक्षेत्रे ॥",
    );
    expect(verseTextToRecord([san], "TEL")).toBe("ధర్మక్షేత్రే ।\nకురుక్షేత్రే ॥");
  });

  it("reads romanised Sanskrit from Devanagari", () => {
    const iast = { language: "IAST", value: "rāmaḥ" };
    expect(verseTextToRecord([iast], "IAST")).toBe("रामः");
    expect(verseTextToRecord([iast], "ENG")).toBe("रामः");
  });

  it("records the verse, not its translation or a script losing sounds", () => {
    expect(verseTextToRecord([eng, tel], "ENG")).toBe("ధర్మక్షేత్రే");
    expect(verseTextToRecord([eng, tel], "TAM")).toBe("ధర్మక్షేత్రే");
  });

  it("falls back to what there is", () => {
    expect(verseTextToRecord([eng], "TEL")).toBe("On the field of dharma");
    expect(verseTextToRecord([{ language: "TAM", value: "ராமன்" }], "TAM")).toBe(
      "ராமன்",
    );
    expect(verseTextToRecord([], "SAN")).toBe("");
  });
});

describe("the place of a verse", () => {
  const sections = [
    { id: "a", count: 3 },
    { id: "b", count: 2 },
  ];

  it("is found by chapter and number, and back", () => {
    expect(verseAt(sections, 0)).toEqual({ section: 0, number: 1 });
    expect(verseAt(sections, 3)).toEqual({ section: 1, number: 1 });
    for (let index = 0; index < 5; index++) {
      const { section, number } = verseAt(sections, index);
      expect(indexOfVerse(sections, sections[section].id, number)).toBe(index);
    }
  });

  it("stays inside a text that has become shorter", () => {
    expect(indexOfVerse(sections, "b", 9)).toBe(4);
    expect(indexOfVerse(sections, "gone", 2)).toBe(0);
    expect(verseAt(sections, 99)).toEqual({ section: 0, number: 1 });
  });
});

describe("textToCopy", () => {
  it("drops the marks of a commentary and keeps its lines", () => {
    expect(
      textToCopy(
        "तप्यमाने तपो देवे\u00a0।  \n सेनापतिम्\u00a0॥\n\n**M N Dutt**:  \n\nOn that *celestial* being.\n\n---\n**Summary**:  \n\nIn olden days",
      ),
    ).toBe(
      "तप्यमाने तपो देवे ।\nसेनापतिम् ॥\n\nM N Dutt:\n\nOn that celestial being.\n\nSummary:\n\nIn olden days",
    );
  });

  it("removes headings and quote marks", () => {
    expect(textToCopy("## Meaning\n> a verse")).toBe("Meaning\na verse");
  });

  it("leaves text that only looks like marks", () => {
    expect(textToCopy("2 * 3 * 4, snake_case_word, a - b")).toBe(
      "2 * 3 * 4, snake_case_word, a - b",
    );
  });
});
