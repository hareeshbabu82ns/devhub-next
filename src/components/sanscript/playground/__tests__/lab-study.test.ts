import { createAnalysisStore } from "@/components/sanscript/analysis/analysis-store";
import { createEmptyDoc } from "@/lib/slokam-analysis/seed-from-sahitya";
import type { WordGloss } from "@/lib/slokam-analysis/types";
import { TransliterationScheme } from "@/types/sanscript";
import { aiResult, meaningItems, studyWords } from "../lab-study";

const { DEVANAGARI, IAST, TELUGU } = TransliterationScheme;
const words = ["तत्परः", "ज्ञानम्", "लभते"];

const gloss = (id: string, text: string, dict: string): WordGloss => ({
  id,
  text,
  language: "ENG",
  origin: "devhub",
  dict,
});

const study = (scheme: TransliterationScheme) => {
  const store = createAnalysisStore();
  store.getState().hydrate({
    doc: createEmptyDoc({
      rawText: words.join(" "),
      sourceLanguage: "SAN",
      displayScheme: scheme,
      meaningLanguage: "TEL",
    }),
    branch: null,
    branches: [],
    versions: [],
  });
  const line = store.getState().doc!.source.lines[0].id;
  store.getState().setCustomLineSplit(line, words);
  const ids = store.getState().doc!.activeWordIds;
  return { store, ids, doc: () => store.getState().doc! };
};

describe("studyWords", () => {
  it("takes the words of a split, in any script, without dandas and digits", () => {
    expect(studyWords("तत्परः ज्ञानम् । लभते ॥ ३९ ॥", DEVANAGARI)).toEqual(words);
    expect(studyWords("తత్పరః,జ్ఞానమ్,లభతే", TELUGU)).toEqual(words);
    expect(studyWords("tatparaḥ jñānam labhate", IAST)).toEqual(words);
    expect(studyWords(" । 12 ", DEVANAGARI)).toEqual([]);
  });
});

describe("meaningItems", () => {
  it("shows the chosen meaning, the other ones and the literal draft", () => {
    const { store, ids, doc } = study(TELUGU);
    store.getState().applyWordResolution(ids[2], {
      readings: [
        { id: "r", stem: "लभ्", isRoot: true, tags: ["लट्"], origin: "service" },
      ],
      glosses: [gloss("g1", "obtains", "AP90"), gloss("g2", "finds", "MW")],
    });
    const [draft, , , verb] = meaningItems(doc());
    expect(draft).toMatchObject({
      kind: "text",
      label: "[తత్పరః] [జ్ఞానమ్] obtains",
      subTitle: "Literal draft",
    });
    expect(verb).toMatchObject({
      label: "లభతే",
      index: 3,
      root: "లభ్",
      tags: ["లట్"],
      description: "**obtains** · also: finds (MW)",
    });
  });

  it("gives only the words when nothing was found", () => {
    const items = meaningItems(study(DEVANAGARI).doc());
    expect(items.map((item) => item.label)).toEqual(words);
  });
});

describe("aiResult", () => {
  it("feeds other tools with the answer", () => {
    expect(aiResult({ task: "translate", question: "" }, "He finds it.", "m")).toEqual(
      { kind: "text", label: "He finds it.", subTitle: "m" },
    );
    expect(
      aiResult({ task: "question", question: "Who?" }, "The devoted one.", ""),
    ).toMatchObject({
      kind: "text",
      label: "Who?",
      text: "The devoted one.",
      description: "The devoted one.",
    });
  });
});
