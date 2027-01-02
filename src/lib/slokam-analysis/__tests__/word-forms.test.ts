import { parseWordChoices } from "@/lib/ai/word-choices";
import { TransliterationScheme } from "@/types/sanscript";
import { seedDocFromSahitya } from "../seed-from-sahitya";
import { toDisplayScript, typedToDevanagari, writeAsOneWord } from "../source";
import type { SlokamAnalysisDoc, WordAnalysis } from "../types";
import { joinedForms, toggleMergeRange, wordSplitOptions } from "../word-forms";
import { joinWords, splitWord, undoSplit } from "../word-tree";

describe("forms to choose from", () => {
  it("writes every joined form as one word and drops repeats", () => {
    expect(joinedForms(["रामो गच्छति", "रामोगच्छति", "रामः गच्छति"])).toEqual([
      "रामोगच्छति",
      "रामःगच्छति",
    ]);
  });

  it("joins a final consonant with the vowel after it", () => {
    expect(writeAsOneWord("तत् अपि")).toBe("ततपि");
  });

  it("offers full splits first, then the two-part cuts, each once", () => {
    expect(
      wordSplitOptions(
        [["न", "एव", "इदम्"], ["नैवेदम्"]],
        [
          { left: "न", right: "एवेदम्", valid: true },
          { left: "न", right: "एव इदम्", valid: true },
          { left: "नै", right: "वेदम्", valid: false },
        ],
      ),
    ).toEqual([
      ["न", "एव", "इदम्"],
      ["न", "एवेदम्"],
    ]);
  });

  it("keeps the words to join one unbroken run around the open word", () => {
    const line = ["a", "b", "c", "d"];
    expect(toggleMergeRange(line, "b", [], "d")).toEqual(["b", "c", "d"]);
    expect(toggleMergeRange(line, "b", ["b", "c", "d"], "d")).toEqual(["b", "c"]);
    expect(toggleMergeRange(line, "b", ["b", "c", "d"], "c")).toEqual(["b", "c"]);
    expect(toggleMergeRange(line, "b", ["b"], "a")).toEqual(["a", "b"]);
  });
});

describe("scripts", () => {
  it("shows Devanagari words in Telugu, also for a verse kept in Telugu", () => {
    expect(toDisplayScript("अधिगम्य", "TEL", TransliterationScheme.TELUGU)).toBe("అధిగమ్య");
  });

  it("reads typed words in any script", () => {
    const { TELUGU, IAST, DEVANAGARI } = TransliterationScheme;
    expect(typedToDevanagari("అధిగమ్య", TELUGU)).toBe("अधिगम्य");
    expect(typedToDevanagari("adhigamya", TELUGU)).toBe("अधिगम्य");
    expect(typedToDevanagari("gaccati", IAST)).toBe("गच्चति");
    expect(typedToDevanagari("अधिगम्य", DEVANAGARI)).toBe("अधिगम्य");
  });
});

describe("a split word whose parts went on changing", () => {
  const surfaces = (doc: SlokamAnalysisDoc) =>
    doc.activeWordIds.map((id) => doc.words[id].surface);

  it("comes back whole after a nested split and a join with its neighbour", () => {
    let n = 0;
    const makeId = () => `n${++n}`;
    const start = seedDocFromSahitya({ rawText: "abc d", sourceLanguage: "SAN", row: null });
    const word = (id: string, surface: string, position: number): WordAnalysis => ({
      id,
      lineId: "l1",
      surface,
      slp1: surface,
      position,
      readings: [],
      glosses: [],
      chosen: { glossIds: [] },
      locked: false,
    });
    const doc: SlokamAnalysisDoc = {
      ...start,
      words: { w1: word("w1", "कखग", 0), w2: word("w2", "घ", 1) },
      activeWordIds: ["w1", "w2"],
      anvaya: { items: [{ kind: "word", wordId: "w2" }, { kind: "word", wordId: "w1" }] },
    };
    const once = splitWord(doc, "w1", ["क", "खग"], makeId);
    const twice = splitWord(once, "n2", ["ख", "ग"], makeId);
    expect(surfaces(twice)).toEqual(["क", "ख", "ग", "घ"]);
    const joined = joinWords(twice, ["n4", "w2"], "गघ", "j1");
    expect(surfaces(joined)).toEqual(["क", "ख", "गघ"]);
    expect(surfaces(undoSplit(joined, "w1"))).toEqual(["कखग", "घ"]);
  });
});

describe("the word choices of an AI model", () => {
  const words = ["w1", "w2"].map(
    (id): WordAnalysis => ({
      id,
      lineId: "l1",
      surface: id,
      slp1: id,
      position: 0,
      readings: [
        { id: `${id}-a`, stem: "a", isRoot: false, tags: [], origin: "service" },
        { id: `${id}-b`, stem: "b", isRoot: false, tags: [], origin: "service" },
      ],
      glosses: [],
      chosen: { glossIds: [] },
      locked: false,
    }),
  );

  it("maps numbers and letters back to words and readings", () => {
    const reply =
      'Sure! {"words":[{"n":1,"reading":"b","meaning":" one  thing "},{"n":2,"reading":"z","meaning":"two"},{"n":9,"meaning":"none"}],"order":[2,1]}';
    expect(parseWordChoices(reply, words)).toEqual({
      words: [
        { wordId: "w1", meaning: "one thing", readingId: "w1-b" },
        { wordId: "w2", meaning: "two" },
      ],
      order: ["w2", "w1"],
    });
  });

  it("gives no order when a word is missing or named twice", () => {
    expect(parseWordChoices('{"words":[],"order":[1]}', words).order).toBeNull();
    expect(parseWordChoices('{"words":[],"order":[1,1]}', words).order).toBeNull();
    expect(parseWordChoices("no json", words)).toEqual({ words: [], order: null });
  });
});
