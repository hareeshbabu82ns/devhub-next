import { dictionarySpelling, expandSearchTerms } from "../search-terms";

describe("expandSearchTerms", () => {
  it("returns empty array for blank input", () => {
    expect(expandSearchTerms("   ")).toEqual([]);
  });

  it("expands roman ITRANS/IAST input into Brahmic scripts", () => {
    const terms = expandSearchTerms("shiva");
    expect(terms).toContain("shiva");
    expect(terms.some((t) => /[\u0900-\u097f]/.test(t))).toBe(true); // Devanagari
    expect(terms.some((t) => /[\u0c00-\u0c7f]/.test(t))).toBe(true); // Telugu
  });

  it("expands Devanagari input into Telugu and Roman", () => {
    const terms = expandSearchTerms("राम");
    expect(terms).toContain("राम");
    expect(terms).toContain("రామ");
    expect(terms.some((t) => /[a-zā]/i.test(t))).toBe(true);
  });

  it("deduplicates and respects maxTerms", () => {
    const terms = expandSearchTerms("hanuman", 4);
    expect(terms.length).toBeLessThanOrEqual(4);
    expect(new Set(terms).size).toBe(terms.length);
  });

  it.each([
    ["Shiva", "शिव", "శివ"],
    ["SHIVA", "शिव", "శివ"],
    ["Krishna", "कृष्ण", "కృష్ణ"],
    ["rama", "राम", "రామ"],
    ["Rāma", "राम", "రామ"],
    ["Kṛṣṇa", "कृष्ण", "కృష్ణ"],
    ["gaṇeśa", "गणेश", "గణేశ"],
    ["viShNu", "विष्णु", "విష్ణు"],
    ["Bhagavad Gita", "भगवद् गीता", "భగవద్ గీతా"],
  ])("reaches both scripts within four terms from %s", (query, san, tel) => {
    const terms = expandSearchTerms(query, 4);
    expect(terms[0]).toBe(query);
    expect(terms).toEqual(expect.arrayContaining([san, tel]));
  });

  it("adds the English spelling, for meanings written in English", () => {
    expect(expandSearchTerms("कृष्ण", 5)).toContain("krishna");
    expect(expandSearchTerms("Viṣṇu", 5)).toContain("vishnu");
  });

  it("never mixes scripts in one term", () => {
    for (const query of ["Shiva", "Rāma", "viṣṇu", "wealth", "fox & box"]) {
      for (const term of expandSearchTerms(query)) {
        expect(/[a-z]/i.test(term) && /[\u0900-\u0d7f]/.test(term)).toBe(false);
      }
    }
  });
});

describe("dictionarySpelling", () => {
  it.each([
    ["Shiva", "śiva"],
    ["rama", "rāma"],
    ["Dharma", "dharma"],
    ["viShNu", "viShNu"],
    ["Rāma", "Rāma"],
    ["राम", "राम"],
  ])("reads %s as %s", (typed, spelling) => {
    expect(dictionarySpelling(typed)).toBe(spelling);
  });
});
