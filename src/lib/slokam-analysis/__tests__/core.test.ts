import { TransliterationScheme } from "@/types/sanscript";
import { composeLiteralDraft, glossLanguageMismatch, wordAnalysisMarkdown, wordMeaningMarkdown } from "../compose";
import { diffAnalysisDocs, summarizeDiff } from "../diff";
import { extractGlossChips } from "../gloss-extract";
import { hashActiveWords, hashMeaningInputs, isMeaningStale, isParseStale } from "../hash";
import { applyLineSplitChange, remapLineWords } from "../remap";
import { resolveWordCascade, type WordResolverDeps } from "../resolve";
import { extractAnvayaTokens, seedDocFromSahitya } from "../seed-from-sahitya";
import { selectCanonicalSource, splitVerseLines, toDevanagariQuery, toNormalizedSlp1 } from "../source";
import { wordStatus } from "../types";

const GITA_1_1 = {
  v: "धर्मक्षेत्रे कुरुक्षेत्रे समवेता युयुत्सवः । मामकाः पाण्डवाश्चैव किमकुर्वत संजय ॥",
  anv: "संजय, धर्मक्षेत्रे कुरुक्षेत्रे समवेताः युयुत्सवः मामकाः च पाण्डवाः एव किम् अकुर्वत?",
  pc: [
    { w: "धर्मक्षेत्रे", p: [{ l: "धर्म" }, { l: "क्षेत्र", cn: "7.1" }], e: "on the holy field" },
    { w: "कुरुक्षेत्रे", p: [{ l: "कुरु" }, { l: "क्षेत्र", cn: "7.1" }], e: "on the field of Kurukshetra" },
    { w: "समवेताः", p: [{ l: "इ", inf: "समवेत", s: ["क्त"], vp: ["सम्", "अव"], cn: "1.3" }], e: "assembled" },
    { w: "युयुत्सवः", p: [{ l: "युध्", inf: "युयुत्सु", s: ["सन्", "उ"], cn: "1.3" }], e: "desirous of fighting" },
    { w: "मामकाः", p: [{ l: "मामक", cn: "1.3" }], e: "my (sons)" },
    { w: "पाण्डवाः", p: [{ l: "पाण्डव", cn: "1.3" }], e: "and the sons of Pandu" },
    { w: "च", p: [{ l: "च" }], e: "and" },
    { w: "एव", p: [{ l: "एव" }], e: "indeed" },
    { w: "किम्", p: [{ l: "किम्" }], e: "what" },
    { w: "अकुर्वत", p: [{ l: "कृ", fin: "अकुर्वत", pn: 9, t: "लङ्", pp: "A1" }], e: "did they do" },
    { w: "संजय", p: [{ l: "संजय", cn: "8.1" }], e: "O Sanjaya" },
  ],
};

describe("source selection and normalization", () => {
  it("prefers SAN/IAST over Telugu and excludes Tamil/English", () => {
    expect(
      selectCanonicalSource([
        { language: "TAM", value: "தர்ம" },
        { language: "TEL", value: "ధర్మ" },
        { language: "IAST", value: "dharma" },
      ]).status,
    ).toBe("ready");

    const telOnly = selectCanonicalSource([{ language: "TEL", value: "ధర్మక్షేత్రే" }]);
    expect(telOnly.status).toBe("confirm-telugu");

    const tamOnly = selectCanonicalSource([
      { language: "TAM", value: "தர்ம" },
      { language: "ENG", value: "righteousness" },
    ]);
    expect(tamOnly.status).toBe("unsupported");
  });

  it("preserves SLP1 case distinctions and strips dandas/numbers from lines", () => {
    expect(toNormalizedSlp1("धर्म", "SAN")).not.toBe(toNormalizedSlp1("दरम", "SAN"));
    expect(toDevanagariQuery("dharma", "IAST")).toBe("धर्म");

    const lines = splitVerseLines(GITA_1_1.v, "SAN");
    expect(lines).toHaveLength(2);
    expect(lines[0].text).toBe("धर्मक्षेत्रे कुरुक्षेत्रे समवेता युयुत्सवः");
    expect(lines[1].text).toBe("मामकाः पाण्डवाश्चैव किमकुर्वत संजय");
  });
});

describe("seedDocFromSahitya", () => {
  it("seeds Gita pc + anv into per-line splits, compound readings, and literal draft", () => {
    const doc = seedDocFromSahitya({
      rawText: GITA_1_1.v,
      sourceLanguage: "SAN",
      displayScheme: TransliterationScheme.DEVANAGARI,
      meaningLanguage: "ENG",
      work: "srimadbhagavadgita",
      row: GITA_1_1,
    });

    expect(doc.importedFrom).toEqual({
      work: "srimadbhagavadgita",
      fields: ["pc", "anv"],
    });
    expect(doc.lineSplits).toHaveLength(2);
    expect(doc.lineSplits[0].candidates[0].origin).toBe("imported");
    expect(doc.lineSplits[0].candidates[0].tokens).toEqual([
      "धर्मक्षेत्रे",
      "कुरुक्षेत्रे",
      "समवेताः",
      "युयुत्सवः",
    ]);
    expect(doc.activeWordIds).toHaveLength(11);
    const sanjayaFirst = doc.anvaya.items[0];
    expect(sanjayaFirst.kind).toBe("word");
    if (sanjayaFirst.kind === "word") {
      expect(doc.words[sanjayaFirst.wordId].surface).toBe("संजय");
    }
    expect(doc.meaning.literalDraft).toContain("O Sanjaya");
    expect(doc.meaning.literalDraft).toContain("did they do");
  });

  it("extracts Sanskrit-only tokens from bilingual Ramayana anvaya", () => {
    const tokens = extractAnvayaTokens(
      "तपस्वी ascetic, वाल्मीकि: Valmiki, नारदम् Narada, परिपप्रच्छ enquired.",
    );
    expect(tokens).toEqual(["तपस्वी", "वाल्मीकिः", "नारदम्", "परिपप्रच्छ"]);
  });
});

describe("remap, repeated words, and locking", () => {
  it("matches repeated words one-to-one by position and preserves locks", () => {
    let seq = 0;
    const makeId = () => `new-${seq++}`;
    const existingWords = {
      w1: {
        id: "w1",
        lineId: "l1",
        surface: "च",
        slp1: "ca",
        position: 0,
        readings: [],
        glosses: [{ id: "g1", text: "first and", language: "ENG", origin: "manual" as const }],
        chosen: { glossIds: ["g1"] },
        locked: true,
      },
      w2: {
        id: "w2",
        lineId: "l1",
        surface: "च",
        slp1: "ca",
        position: 2,
        readings: [],
        glosses: [{ id: "g2", text: "second and", language: "ENG", origin: "manual" as const }],
        chosen: { glossIds: ["g2"] },
        locked: false,
      },
    };
    const res = remapLineWords({
      lineId: "l1",
      newTokens: ["रामः", "च", "लक्ष्मणः", "च"],
      sourceLanguage: "SAN",
      existingWords,
      existingLineWordIds: ["w1", "w2"],
      makeId,
    });
    expect(res.reusedCount).toBe(2);
    expect(res.lineWordIds[1]).toBe("w1");
    expect(res.lineWordIds[3]).toBe("w2");
    expect(res.words.w1.locked).toBe(true);
  });

  it("switches one line without touching the other line", () => {
    const doc = seedDocFromSahitya({
      rawText: GITA_1_1.v,
      sourceLanguage: "SAN",
      row: GITA_1_1,
    });
    const line2Before = doc.activeWordIds.filter((id) => doc.words[id].lineId === "l2");
    const updated = applyLineSplitChange(
      doc,
      "l1",
      "alt1",
      ["धर्म", "क्षेत्रे", "कुरुक्षेत्रे", "समवेताः", "युयुत्सवः"],
      () => `w-${Math.random().toString(36).slice(2, 7)}`,
    );
    const line2After = updated.activeWordIds.filter((id) => updated.words[id].lineId === "l2");
    expect(line2After).toEqual(line2Before);
    expect(isParseStale(updated)).toBe(true);
  });
});

describe("hash, diff, compose, and status", () => {
  it("ignores canvas metadata in hashes and semantic diffs", () => {
    const base = seedDocFromSahitya({ rawText: GITA_1_1.v, sourceLanguage: "SAN", row: GITA_1_1 });
    base.meaning.polishedText = "What did they do?";
    base.meaning.polishedOrigin = "ai";
    base.meaning.polishedForHash = hashMeaningInputs(base);

    const moved = {
      ...base,
      canvas: { ...base.canvas, positions: { w1: { x: 400, y: 200 } } },
    };
    expect(isMeaningStale(moved)).toBe(false);
    expect(diffAnalysisDocs(base, moved)).toEqual([]);

    const edited = structuredClone(base);
    const firstId = edited.activeWordIds[0];
    edited.words[firstId].chosen.customGloss = "sacred battleground";
    edited.meaning.literalDraft = composeLiteralDraft(edited);
    expect(isMeaningStale(edited)).toBe(true);
    const entries = diffAnalysisDocs(base, edited);
    expect(entries.some((e) => e.category === "gloss")).toBe(true);
    expect(summarizeDiff(entries)).toContain("1 gloss");
    expect(wordStatus(edited.words[firstId])).toBe("manual");
  });

  it("flags gloss language mismatch honestly and formats annotations", () => {
    const doc = seedDocFromSahitya({
      rawText: GITA_1_1.v,
      sourceLanguage: "SAN",
      meaningLanguage: "TEL",
      row: GITA_1_1,
    });
    expect(glossLanguageMismatch(doc)).toBe("ENG");
    expect(wordMeaningMarkdown(doc)).toContain("धर्मक्षेत्रे");
    expect(wordAnalysisMarkdown(doc)).toContain("समवेताः");
  });
});

describe("gloss extraction and word resolver cascade", () => {
  it("keeps dhatu artha tagged as Sanskrit and parses English MW glosses", () => {
    const dh = extractGlossChips({
      description: "गतौ",
      dict: "DHATU_PATA",
      origin: "service",
    });
    expect(dh[0].language).toBe("SAN");

    const mw = extractGlossChips({
      description: "m. 1. righteousness, virtue; 2. duty, law",
      dict: "MW",
      origin: "devhub",
    });
    expect(mw.map((g) => g.text)).toEqual(["righteousness", "virtue", "duty", "law"]);
    expect(mw[0].language).toBe("ENG");
  });

  it("queries quickLookupWords in Devanagari and falls back to service dict", async () => {
    const seenQuick: string[] = [];
    const deps: WordResolverDeps = {
      getTags: async () => [{ form: "धर्मक्षेत्रे", word: "धर्मक्षेत्र", tags: ["loc. sg."] }],
      lookupDhatu: async () => [],
      quickDict: async (term) => {
        seenQuick.push(term);
        return [];
      },
      serviceDict: async () => ({
        total: 1,
        results: [{ id: "s1", origin: "MW", key: "धर्मक्षेत्र", description: "sacred field; place of dharma" }],
      }),
      splitPairs: async () => [{ left: "धर्म", right: "क्षेत्रे", valid: true }],
    };

    const res = await resolveWordCascade({
      wordId: "w1",
      surface: "dharmakṣetre",
      sourceLanguage: "IAST",
      deps,
    });
    expect(seenQuick[0]).toBe("धर्मक्षेत्र"); // Devanagari, never SLP1
    expect(res.glosses.some((g) => g.text === "sacred field")).toBe(true);
    expect(res.suggestedSplit).toBeUndefined();
    expect(hashActiveWords(seedDocFromSahitya({ rawText: GITA_1_1.v, sourceLanguage: "SAN", row: GITA_1_1 }))).toHaveLength(16);
  });

  it("triggers sandhiSplitPairs hint when word is unknown", async () => {
    const deps: WordResolverDeps = {
      getTags: async () => [],
      lookupDhatu: async () => [],
      quickDict: async () => [],
      serviceDict: async () => ({ total: 0, results: [] }),
      splitPairs: async () => [{ left: "धर्म", right: "क्षेत्रे", valid: true }],
    };
    const res = await resolveWordCascade({
      wordId: "w2",
      surface: "dharmakṣetre",
      sourceLanguage: "IAST",
      deps,
    });
    expect(res.suggestedSplit).toEqual([["धर्म", "क्षेत्रे"]]);
  });

  it("still queries DevHub dictionaries when Sanskrit service is unreachable", async () => {
    const deps: WordResolverDeps = {
      getTags: async () => {
        throw new Error("ECONNREFUSED");
      },
      lookupDhatu: async () => {
        throw new Error("ECONNREFUSED");
      },
      quickDict: async () => [
        { id: "d1", origin: "MW", word: "धर्म", description: "virtue, duty" },
      ],
      serviceDict: async () => {
        throw new Error("ECONNREFUSED");
      },
      splitPairs: async () => {
        throw new Error("ECONNREFUSED");
      },
    };
    const res = await resolveWordCascade({
      wordId: "w3",
      surface: "धर्म",
      sourceLanguage: "SAN",
      deps,
    });
    expect(res.glosses.some((g) => g.text === "virtue")).toBe(true);
    expect(res.warnings.length).toBeGreaterThan(0);
  });

  it("looks up individual compoundParts instead of combined 'धर्म + क्षेत्र' phrase", async () => {
    const queried: string[] = [];
    const deps: WordResolverDeps = {
      getTags: async () => [],
      lookupDhatu: async () => [],
      quickDict: async (term) => {
        queried.push(term);
        return [];
      },
      serviceDict: async () => ({ total: 0, results: [] }),
      splitPairs: async () => [],
    };
    await resolveWordCascade({
      wordId: "w4",
      surface: "धर्मक्षेत्रे",
      sourceLanguage: "SAN",
      existingReadings: [
        {
          id: "rc",
          stem: "धर्म + क्षेत्र",
          isRoot: false,
          tags: ["loc. sg."],
          origin: "imported",
          compoundParts: [
            { stem: "धर्म", isRoot: false, tags: [] },
            { stem: "क्षेत्र", isRoot: false, tags: ["loc. sg."] },
          ],
        },
      ],
      deps,
    });
    expect(queried).toEqual(["धर्म", "क्षेत्र"]);
  });
});

describe("xx seeding, compound parts, line alignment, and anvaya fallback", () => {
  it("keeps Gita compound parts as non-rival compoundParts on one reading", () => {
    const doc = seedDocFromSahitya({ rawText: GITA_1_1.v, sourceLanguage: "SAN", row: GITA_1_1 });
    const first = doc.words[doc.activeWordIds[0]];
    expect(first.readings).toHaveLength(1);
    expect(first.readings[0].compoundParts?.map((p) => p.stem)).toEqual(["धर्म", "क्षेत्र"]);
    expect(wordStatus(first)).toBe("resolved");
  });

  it("keeps Ramayana xx grammar-only words as suggested (not resolved)", () => {
    const ram = {
      v: "तपःस्वाध्यायनिरतं तपस्वी वाग्विदां वरम् । नारदं परिपप्रच्छ वाल्मीकिर्मुनिपुंगवम् ॥",
      anv: "तपस्वी ascetic वाल्मीकिः Valmiki",
      xx: [
        [
          [
            { w: "तपःस्वाध्यायनिरतं", l: "तपस्", pos: "n", c: 0, n: 0, g: 3 },
            { w: "तपःस्वाध्यायनिरतं", l: "निरम्", pos: "1. P.", c: 2, n: 1, g: 1, pl: "रम्", tm: 19 },
          ],
          [{ w: "तपस्वी", l: "तपस्विन्", pos: "m", c: 1, n: 1, g: 1 }],
        ],
        [
          [{ w: "नारदं", l: "नारद", pos: "m", c: 2, n: 1, g: 1 }],
          [{ w: "परिपप्रच्छ", l: "परिप्रच्छ्", pos: "6. Ā.", pl: "प्रच्छ्", pn: 3, tm: 15 }],
        ],
      ],
    };
    const doc = seedDocFromSahitya({ rawText: ram.v, sourceLanguage: "SAN", row: ram });
    expect(doc.importedFrom?.fields).toEqual(["xx", "anv"]);
    // Grammar alone without any meaning must NOT show green resolved
    for (const id of doc.activeWordIds) {
      expect(wordStatus(doc.words[id])).toBe("suggested");
    }
    // Mismatched anv falls back cleanly to verse order
    expect(doc.anvaya.items.length).toBe(doc.activeWordIds.length);
  });

  it("keeps trailing च on line 1 using sound-based line alignment", () => {
    const verse = {
      v: "अच्छेद्योऽयमदाह्योऽयमक्लेद्योऽशोष्य एव च । नित्यः सर्वगतः स्थाणुरचलोऽयं सनातनः ॥",
      pc: [
        { w: "अच्छेद्यः", p: [{ l: "अच्छेद्य" }], e: "uncuttable" },
        { w: "अयम्", p: [{ l: "इदम्" }], e: "this" },
        { w: "अदाह्यः", p: [{ l: "अदाह्य" }], e: "unburnable" },
        { w: "अयम्", p: [{ l: "इदम्" }], e: "this" },
        { w: "अक्लेद्यः", p: [{ l: "अक्लेद्य" }], e: "unwettable" },
        { w: "अशोष्यः", p: [{ l: "अशोष्य" }], e: "undryable" },
        { w: "एव", p: [{ l: "एव" }], e: "indeed" },
        { w: "च", p: [{ l: "च" }], e: "and" },
        { w: "नित्यः", p: [{ l: "नित्य" }], e: "eternal" },
        { w: "सर्वगतः", p: [{ l: "सर्वगत" }], e: "all-pervading" },
        { w: "स्थाणुः", p: [{ l: "स्थाणु" }], e: "stable" },
        { w: "अचलः", p: [{ l: "अचल" }], e: "immovable" },
        { w: "अयम्", p: [{ l: "इदम्" }], e: "this" },
        { w: "सनातनः", p: [{ l: "सनातन" }], e: "everlasting" },
      ],
    };
    const doc = seedDocFromSahitya({ rawText: verse.v, sourceLanguage: "SAN", row: verse });
    expect(doc.lineSplits[0].candidates[0].tokens.at(-1)).toBe("च");
    expect(doc.lineSplits[1].candidates[0].tokens[0]).toBe("नित्यः");
  });
});
