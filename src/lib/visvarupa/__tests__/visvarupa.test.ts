import { foldVerse, sahityaKey, similarity } from "../align";
import { DEFAULT_SKIPPED_PREDS, isLocus, parseLocus, parseNodeId, predInfo, toConceptKind } from "../ontology";

describe("visvarupa ontology", () => {
  it("tells verse addresses from node ids", () => {
    expect(isLocus("mbh:5.186.11")).toBe(true);
    expect(isLocus("up:katha.1.1.1")).toBe(true);
    expect(isLocus("mbh:person/arjuna")).toBe(false);
    expect(parseNodeId("mbh:person/arjuna")).toEqual({ pack: "mbh", kind: "person", slug: "arjuna" });
  });

  it("parses loci into corpus, chapter path and verse", () => {
    expect(parseLocus("mbh:5.186.11")).toMatchObject({ corpus: "mbh", path: "5.186", verse: "11" });
    expect(parseLocus("up:katha.1.1.1")).toMatchObject({ corpus: "up", path: "katha.1.1", verse: "1" });
  });

  it("maps fine kinds onto the five concept kinds", () => {
    expect(toConceptKind("person")).toBe("character");
    expect(toConceptKind("curse")).toBe("event");
    expect(toConceptKind("emotion")).toBe("state");
    expect(toConceptKind("dilemma")).toBe("concept");
    expect(toConceptKind("unknown-kind")).toBe("concept");
  });

  it("labels predicates and skips derived co-occurrence by default", () => {
    expect(predInfo("FATHER_OF")).toMatchObject({ family: "kinship", label: "father of" });
    expect(predInfo("SPOKE").mention).toBe("SPOKEN_BY");
    expect(predInfo("SOMETHING_NEW").label).toBe("something new");
    expect(DEFAULT_SKIPPED_PREDS).toContain("CO_OCCURS_WITH");
  });
});

describe("visvarupa alignment", () => {
  it("builds Sahitya keys, through an alignment table when given", () => {
    expect(sahityaKey("mbh:5.186.11")).toBe("v:5.186:11");
    expect(sahityaKey("bg:2.47")).toBe("v:2:47");
    const table = new Map([["vr:1.1.1", "vr-ce:1.1.1"]]);
    expect(sahityaKey("vr:1.1.1", table)).toBe("v:1.1:1");
    expect(sahityaKey("vr:9.9.9", table)).toBeNull();
  });

  it("folds Devanāgarī and IAST to the same form", () => {
    const dev = foldVerse("कर्मण्येवाधिकारस्ते मा फलेषु कदाचन ।", "devanagari");
    const iast = foldVerse("karmaṇy evādhikāras te mā phaleṣu kadācana |", "iast");
    expect(dev).toBe(iast);
    expect(similarity(dev, iast)).toBe(1);
    expect(similarity(dev, foldVerse("dharmakṣetre kurukṣetre", "iast"))).toBeLessThan(0.5);
  });
});
