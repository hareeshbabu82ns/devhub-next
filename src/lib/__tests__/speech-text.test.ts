import {
  dropUnspokenParts,
  nextSpokenPart,
  speechLangFor,
  splitForSpeech,
  toSpeakable,
} from "../speech-text";

describe("toSpeakable", () => {
  it("drops citations, links and formatting", () => {
    expect(
      toSpeakable(
        "## Answer\n\n**Hanuman** finds [Sita](/entities/1) in Lanka [3].\n\n- He gives the *ring* [1, 2]",
      ),
    ).toBe("Answer\nHanuman finds Sita in Lanka.\nHe gives the ring");
  });

  it("removes code blocks", () => {
    expect(toSpeakable("Before\n```js\nx()\n```\nafter")).toBe("Before\nafter");
  });
});

describe("splitForSpeech", () => {
  it("groups short sentences up to the limit", () => {
    expect(splitForSpeech("One. Two. Three.", 10)).toEqual([
      "One. Two.",
      "Three.",
    ]);
  });

  it("splits at Devanagari full stops", () => {
    expect(splitForSpeech("राम। सीता॥", 5)).toEqual(["राम।", "सीता॥"]);
  });

  it("breaks very long sentences at spaces", () => {
    const pieces = splitForSpeech("word ".repeat(100).trim(), 50);
    expect(pieces.every((p) => p.length <= 50)).toBe(true);
    expect(pieces.join(" ")).toBe("word ".repeat(100).trim());
  });
});

describe("speechLangFor", () => {
  it("detects the script", () => {
    expect(speechLangFor("Who is Rama?")).toBe("en");
    expect(speechLangFor("रामो विग्रहवान् धर्मः")).toBe("hi-IN");
    expect(speechLangFor("శ్రీ రామ జయం")).toBe("te-IN");
  });
});

describe("nextSpokenPart", () => {
  it("waits for the end of a phrase", () => {
    expect(nextSpokenPart("", "रामो राज", 0)).toEqual({ text: "", spoken: 0 });
    expect(nextSpokenPart("", "रामो राजमणिः। सदा", 0)).toEqual({
      text: "रामो राजमणिः।",
      spoken: 13,
    });
  });

  it("reads the rest once typing pauses", () => {
    const text = "one. two";
    expect(nextSpokenPart(text, text, 4, true)).toEqual({
      text: "two",
      spoken: 8,
    });
  });

  it("reads nothing twice", () => {
    expect(nextSpokenPart("one.", "one. two.", 4)).toEqual({
      text: "two.",
      spoken: 9,
    });
    expect(nextSpokenPart("one.", "one.", 4, true).text).toBe("");
  });

  it("carries on after a correction further up", () => {
    expect(nextSpokenPart("one. two. thr", "ones. two. thr", 9)).toEqual({
      text: "",
      spoken: 10,
    });
  });

  it("starts over when everything was replaced", () => {
    expect(nextSpokenPart("one. two.", "new.", 9)).toEqual({
      text: "new.",
      spoken: 4,
    });
  });

  it("does not read punctuation alone", () => {
    expect(nextSpokenPart("one", "one ।।", 3, true).text).toBe("");
  });
});

describe("dropUnspokenParts", () => {
  const a = "धर्मक्षेत्रे कुरुक्षेत्रे";
  const b = "मामकाः पाण्डवाश्चैव";

  it.each([
    ["a number line between lines", `${a} ।\n१\n${b} ॥`, `${a} ।\n${b} ॥`],
    ["a dotted number line", `${a}\n1-1\n${b}`, `${a}\n${b}`],
    ["a number first", `१.१\n${a} ।`, `${a} ।`],
    ["a number between single dandas", `${a} । ${b} । १ ।`, `${a} । ${b} ।`],
    ["a number after the verse", `${a} ॥ १ ॥`, `${a} ॥`],
    ["marks and invisible characters", `${a}\n---\n\u200c\n${b}`, `${a}\n${b}`],
    ["a Telugu number", "ధర్మక్షేత్రే\n౧\nమామకాః", "ధర్మక్షేత్రే\nమామకాః"],
  ])("leaves out %s", (_name, text, expected) => {
    expect(dropUnspokenParts(text)).toBe(expected);
  });

  it("keeps everything that can be read", () => {
    for (const text of [
      `${a} ।\n${b} ॥`,
      `ॐ\n${a}`,
      `${a} १०८ ${b}`,
      "Total\n42",
      "१०८",
    ]) {
      expect(dropUnspokenParts(text)).toBe(text);
    }
  });
});
