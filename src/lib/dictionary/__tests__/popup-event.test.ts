import { extractLookupWord, verseWordTokens } from "../popup-event";

describe("popup-event helpers", () => {
  it("strips dandas, punctuation, and numerals", () => {
    expect(extractLookupWord("धर्मक्षेत्रे,")).toBe("धर्मक्षेत्रे");
    expect(extractLookupWord("॥१॥")).toBe("");
    expect(extractLookupWord("“dharmaḥ।”")).toBe("dharmaḥ");
  });

  it("returns unique cleaned tokens from a verse", () => {
    expect(
      verseWordTokens("धर्मक्षेत्रे कुरुक्षेत्रे समवेता। धर्मक्षेत्रे 1"),
    ).toEqual(["धर्मक्षेत्रे", "कुरुक्षेत्रे", "समवेता"]);
  });
});
