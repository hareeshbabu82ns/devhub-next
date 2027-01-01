import {
  buildHeadwordQuery,
  detectInputScript,
  headwordFilter,
  indexedHeadwordFilters,
  looseItransPattern,
  looseItransStarts,
  meaningSearchText,
  parseMatchMode,
  stemForms,
} from "../lookup-query";

const loose = (q: string) => new RegExp(`^${looseItransPattern(q)}$`, "i");

function conditionFor(q: string, mode: Parameters<typeof buildHeadwordQuery>[1], lang: string) {
  const hq = buildHeadwordQuery(q, mode);
  const c = hq?.conditions.find((x) => x.languages.includes(lang));
  return c ? new RegExp(c.regex, c.caseInsensitive ? "i" : "") : null;
}

describe("detectInputScript", () => {
  it.each([
    ["धर्म", "devanagari"],
    ["ధర్మ", "telugu"],
    ["dharmaḥ", "iast"],
    ["kRRiShNa", "latin"],
    ["krishna", "latin"],
  ])("%s → %s", (text, script) => {
    expect(detectInputScript(text)).toBe(script);
  });
});

describe("looseItransPattern", () => {
  it.each([
    ["krishna", "kRRiShNa"],
    ["siva", "shiva"],
    ["shiva", "shiva"],
    ["rama", "rAma"],
    ["raama", "rAma"],
    ["gyana", "j~nAna"],
    ["jnana", "j~nAna"],
    ["sanskrit", "saMskRRita".slice(0, 9)],
    ["akaranam", "akaraNaM"],
    ["veda", "veda"],
    ["kshatriya", "kShatriya"],
  ])("%s matches ITRANS %s", (typed, itrans) => {
    expect(loose(typed).test(itrans)).toBe(true);
  });

  it("does not match unrelated words", () => {
    expect(loose("rama").test("rAmA")).toBe(true);
    expect(loose("rama").test("rAmaH")).toBe(false);
    expect(loose("dharma").test("karma")).toBe(false);
  });
});

describe("buildHeadwordQuery", () => {
  it("returns null for empty or wildcard-only input", () => {
    expect(buildHeadwordQuery("  ", "smart")).toBeNull();
    expect(buildHeadwordQuery("**", "smart")).toBeNull();
  });

  it("matches the Devanagari form for ITRANS input in prefix mode", () => {
    const re = conditionFor("dharm", "prefix", "SAN")!;
    expect(re.test("धर्म")).toBe(true);
    expect(re.test("धर्मक्षेत्र")).toBe(true);
    expect(re.test("धारणा")).toBe(false);
  });

  it("keeps the inherent vowel: dha does not match dhi", () => {
    const re = conditionFor("dha", "prefix", "SAN")!;
    expect(re.test("धन")).toBe(true);
    expect(re.test("धिक्")).toBe(false);
    expect(re.test("धा")).toBe(false);
  });

  it("anchors exact and suffix modes", () => {
    const exact = conditionFor("धर्म", "exact", "SAN")!;
    expect(exact.test("धर्म")).toBe(true);
    expect(exact.test("अधर्म")).toBe(false);
    const suffix = conditionFor("धर्म", "suffix", "SAN")!;
    expect(suffix.test("अधर्म")).toBe(true);
    expect(suffix.test("धर्मक")).toBe(false);
  });

  it("supports * and ? wildcards as whole-word patterns in smart mode", () => {
    const re = conditionFor("a*ra", "smart", "ITRANS")!;
    expect(re.test("akara")).toBe(true);
    expect(re.test("amara")).toBe(true);
    expect(re.test("akaraNa")).toBe(false);
    const q = conditionFor("ra?a", "smart", "ITRANS")!;
    expect(q.test("rAma")).toBe(true);
  });

  it("matches Telugu input against TEL and SAN forms", () => {
    expect(conditionFor("ధర్మ", "exact", "TEL")!.test("ధర్మ")).toBe(true);
    expect(conditionFor("ధర్మ", "exact", "SAN")!.test("धर्म")).toBe(true);
  });

  it("matches IAST input case-insensitively", () => {
    expect(conditionFor("Dharma", "exact", "IAST")!.test("dharma")).toBe(true);
    expect(conditionFor("dharma", "exact", "SAN")!.test("धर्म")).toBe(true);
  });

  it("does not start a loose suffix match inside an aspirate", () => {
    const re = conditionFor("hara", "suffix", "ITRANS")!;
    expect(re.test("aMshahara")).toBe(true);
    expect(re.test("achara")).toBe(false);
  });

  it("escapes regex characters in ITRANS input", () => {
    expect(() => buildHeadwordQuery("a.N(", "contains")).not.toThrow();
    const re = conditionFor("a.N", "contains", "SLP1")!;
    expect(re.test("a.N")).toBe(true);
    expect(re.test("abN")).toBe(false);
  });

  it("lists strict exact values in several scripts", () => {
    const hq = buildHeadwordQuery("dharma", "smart")!;
    expect(hq.exactValues).toEqual(expect.arrayContaining(["dharma", "धर्म"]));
  });
});

describe("meaningSearchText", () => {
  it("adds an ITRANS form for Indic input", () => {
    expect(meaningSearchText("धर्म")).toBe("धर्म dharma");
  });
  it("keeps quoted phrases intact", () => {
    expect(meaningSearchText('"supreme spirit"')).toBe('"supreme spirit"');
  });
});

describe("parseMatchMode", () => {
  it("maps legacy URL values", () => {
    expect(parseMatchMode("key-exact")).toBe("exact");
    expect(parseMatchMode("key-prefix")).toBe("prefix");
    expect(parseMatchMode(null)).toBe("smart");
    expect(parseMatchMode("meaning")).toBe("meaning");
  });
});

describe("indexedHeadwordFilters", () => {
  type Clause = {
    word: {
      $elemMatch: {
        value: { $regex: string; $options?: string; $gte: string; $lt: string };
      };
    };
  };
  /** Whether a stored word passes the regex and the bounds of any clause */
  const finds = (query: string, stored: string, which: "exact" | "prefix") => {
    const filters = indexedHeadwordFilters(query);
    const clauses = (filters?.[which] as { $or: Clause[] } | undefined)?.$or ?? [];
    return clauses.some(({ word: { $elemMatch: { value } } }) => {
      const bytes = Buffer.from(stored);
      return (
        new RegExp(value.$regex, value.$options).test(stored) &&
        Buffer.compare(bytes, Buffer.from(value.$gte)) >= 0 &&
        Buffer.compare(bytes, Buffer.from(value.$lt)) < 0
      );
    });
  };

  it.each([
    ["krishna", "kRRiShNa"],
    ["Krishna", "kRRiShNa"],
    ["siva", "shiva"],
    ["gyana", "j~nAna"],
    ["jnana", "j~nAna"],
    ["eesha", "Isha"],
    ["ooma", "umA"],
    ["wana", "vana"],
    ["xatriya", "kShatriya"],
    ["dharma", "धर्म"],
    ["dharm", "धर्म"],
    ["dharm", "dharmakShetra"],
    ["Rāma", "rāma"],
    ["Rāma", "राम"],
    ["రామ", "రామదాస"],
    ["రామ", "रामदास"],
    ["राम", "रामदास"],
  ])("keeps %s finding %s", (query, stored) => {
    expect(finds(query, stored, "prefix")).toBe(true);
  });

  it("separates whole words from words that only start with the query", () => {
    expect(finds("dharma", "धर्म", "exact")).toBe(true);
    expect(finds("dharma", "धर्मक्षेत्र", "exact")).toBe(false);
    expect(finds("dharma", "धर्मक्षेत्र", "prefix")).toBe(true);
  });

  it("bounds every clause, so no search reads the whole index", () => {
    for (const query of ["krishna", "राम", "రామ", "Rāma", "zzqqxx", "dh*ma"]) {
      const filters = indexedHeadwordFilters(query)!;
      for (const side of [filters.exact, filters.prefix]) {
        const clauses = (side as { $or: Clause[] }).$or;
        expect(clauses.length).toBeGreaterThan(0);
        for (const { word } of clauses) {
          expect(word.$elemMatch.value.$gte.length).toBeGreaterThan(0);
          expect(word.$elemMatch.value.$lt > word.$elemMatch.value.$gte).toBe(true);
        }
      }
    }
  });

  it("has nothing to look up without a first letter", () => {
    expect(indexedHeadwordFilters("  ")).toBeNull();
    expect(indexedHeadwordFilters("*ma")).toBeNull();
  });

  it("starts loose spellings from every letter they can stand for", () => {
    for (const typed of ["jnana", "gyana", "xa", "ksha", "isha", "uma", "nara", "vana", "siva"]) {
      const pattern = new RegExp(`^${looseItransPattern(typed)}$`, "i");
      for (const stored of ["j~nAna", "jnAna", "gyAna", "kSha", "xa", "IshA", "eeshA", "umA", "oomA", "nara", "wana", "shiva"]) {
        if (pattern.test(stored)) expect(looseItransStarts(typed)).toContain(stored[0]);
      }
    }
  });
});

describe("headwordFilter", () => {
  it("answers smart, exact and prefix searches from the word index", () => {
    const indexed = indexedHeadwordFilters("dharma")!;
    expect(headwordFilter("dharma", "smart")).toEqual({ match: indexed.prefix, indexed: true });
    expect(headwordFilter("dharma", "prefix")).toEqual({ match: indexed.prefix, indexed: true });
    expect(headwordFilter("dharma", "exact")).toEqual({ match: indexed.exact, indexed: true });
  });

  it("treats a smart wildcard as the whole word", () => {
    expect(headwordFilter("kR*a", "smart")).toEqual({
      match: indexedHeadwordFilters("kR*a")!.exact,
      indexed: true,
    });
  });

  it.each([
    ["dharma", "contains"],
    ["dharma", "suffix"],
    ["*dharma", "smart"],
  ] as const)("reads every entry for %s in %s mode", (query, mode) => {
    expect(headwordFilter(query, mode)?.indexed).toBe(false);
  });

  it("has no filter for an empty query", () => {
    expect(headwordFilter(" ", "smart")).toBeNull();
    expect(headwordFilter("*", "contains")).toBeNull();
  });
});

describe("stemForms", () => {
  it.each([
    ["महाभागं", "महाभाग"],
    ["देवाः", "देव"],
    ["रामेण", "राम"],
    ["भगवता", "भगवत्"],
    ["రామేణ", "राम"],
    ["mahābhāgaṃ", "महाभाग"],
  ])("cuts %s down to %s", (word, stem) => {
    expect(stemForms(word)).toContain(stem);
  });

  it("goes from longest to shortest and stops at a third of the word", () => {
    const lengths = stemForms("काकुत्स्थज्वलनोपमम्").map(
      (form) => [...form.replace(/्$/, "")].length,
    );
    expect(lengths).toEqual([...lengths].sort((a, b) => b - a));
    expect(Math.min(...lengths)).toBeGreaterThanOrEqual(5);
  });

  it("has nothing to cut from a very short word", () => {
    expect(stemForms("च")).toEqual([]);
    expect(stemForms("")).toEqual([]);
  });
});
