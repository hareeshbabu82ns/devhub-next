import { matchSplitToLines } from "../line-match";
import { seedDocFromSahitya } from "../seed-from-sahitya";
import { splitVerseLines } from "../source";

const GITA_4_39 =
  "श्रद्धावाँल्लभते ज्ञानं तत्परः संयतेन्द्रियः ।\nज्ञानं लब्ध्वा परां शान्तिमचिरेणाधिगच्छति ॥";
const first = ["श्रद्धावान्", "लभते", "ज्ञानम्", "तत्परः", "संयत", "इन्द्रियः"];
const second = ["ज्ञानम्", "लब्ध्वा", "पराम्", "शान्तिम्", "अचिरेण", "अधिगच्छति"];
const lines = splitVerseLines(GITA_4_39, "SAN");

describe("imported words", () => {
  const row = { pc: [...first, ...second].map((w) => ({ w, e: "x" })) };
  const wordsOfLines = (rawText: string) => {
    const doc = seedDocFromSahitya({ rawText, sourceLanguage: "SAN", row });
    return doc.source.lines.map((line) =>
      doc.activeWordIds
        .filter((id) => doc.words[id].lineId === line.id)
        .map((id) => doc.words[id].surface),
    );
  };

  it("go to the lines they stand in", () => {
    expect(wordsOfLines(GITA_4_39)).toEqual([first, second]);
  });

  it("are not put into a line that has other words now", () => {
    const [, , added] = wordsOfLines(`${GITA_4_39}\nओम् नमः शिवाय ॥`);
    expect(added).toEqual([]);
  });
});

describe("matchSplitToLines", () => {
  it("finds the line a split was made from", () => {
    expect(matchSplitToLines(second, lines)).toEqual([
      { lineId: lines[1].id, tokens: second },
    ]);
    expect(matchSplitToLines(first, lines)).toEqual([
      { lineId: lines[0].id, tokens: first },
    ]);
  });

  it("divides a split of the whole verse over its lines", () => {
    expect(matchSplitToLines([...first, ...second], lines)).toEqual([
      { lineId: lines[0].id, tokens: first },
      { lineId: lines[1].id, tokens: second },
    ]);
  });

  it("finds the line of a verse kept in Telugu letters", () => {
    const telugu = splitVerseLines(
      "శ్రద్ధావాఁల్లభతే జ్ఞానం తత్పరః సంయతేన్ద్రియః ।\nజ్ఞానం లబ్ధ్వా పరాం శాన్తిమచిరేణాధిగచ్ఛతి ॥",
      "TEL",
    );
    expect(matchSplitToLines(second, telugu)?.[0].lineId).toBe(telugu[1].id);
  });

  it("refuses words of another verse", () => {
    expect(
      matchSplitToLines(["धर्मक्षेत्रे", "कुरुक्षेत्रे", "समवेताः"], lines),
    ).toBeNull();
    expect(matchSplitToLines([], lines)).toBeNull();
  });
});
