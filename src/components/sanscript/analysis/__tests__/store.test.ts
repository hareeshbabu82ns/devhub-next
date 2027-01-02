import { diffAnalysisDocs } from "@/lib/slokam-analysis/diff";
import {
  hashActiveWords,
  hashMeaningInputs,
  isMeaningStale,
  isParseStale,
  meaningInputSnapshot,
} from "@/lib/slokam-analysis/hash";
import { seedDocFromSahitya } from "@/lib/slokam-analysis/seed-from-sahitya";
import {
  activeWords,
  wordStatus,
  type BranchSummary,
  type SlokamAnalysisDoc,
} from "@/lib/slokam-analysis/types";
import { TransliterationScheme } from "@/types/sanscript";
import { createAnalysisStore } from "../analysis-store";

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

const fakeBranch = (revision = 1): BranchSummary => ({
  id: "b1",
  entityId: "e1",
  slug: "main",
  title: "Main",
  description: "",
  status: "exploring",
  parentBranchId: null,
  parentBranchTitle: null,
  forkedFromVersionId: null,
  forkedFromVersionNo: null,
  revision,
  headVersionNumber: 0,
  activeSplitPreview: "",
  meaningPreview: "",
  wordCount: 11,
  unresolvedCount: 0,
  createdAt: "2027-01-01T00:00:00Z",
  updatedAt: "2027-01-01T00:00:00Z",
});

const openDoc = (doc: SlokamAnalysisDoc) => {
  const store = createAnalysisStore();
  store.getState().hydrate({ doc, branch: fakeBranch(1), branches: [fakeBranch(1)], versions: [] });
  return store;
};

const openGita = () =>
  openDoc(seedDocFromSahitya({ rawText: GITA_1_1.v, sourceLanguage: "SAN", row: GITA_1_1 }));

/** A verse without imported words, split by hand, for a reader of Telugu */
const openPlain = (words = ["रामः", "वनं", "गच्छति"]) => {
  const store = openDoc(
    seedDocFromSahitya({
      rawText: words.join(" "),
      sourceLanguage: "SAN",
      displayScheme: TransliterationScheme.TELUGU,
      meaningLanguage: "TEL",
      row: null,
    }),
  );
  store.getState().setCustomLineSplit("l1", words);
  return store;
};

type Store = ReturnType<typeof createAnalysisStore>;
const docOf = (store: Store) => store.getState().doc!;
const surfaces = (store: Store) => activeWords(docOf(store)).map((w) => w.surface);
const sentence = (store: Store) => {
  const doc = docOf(store);
  const active = new Set(doc.activeWordIds);
  return doc.anvaya.items.flatMap((i) =>
    i.kind === "word" && active.has(i.wordId) ? [doc.words[i.wordId].surface] : [],
  );
};

describe("analysis store regression tests", () => {
  it("keeps dirty=true when user edits while an autosave is in flight", () => {
    const store = createAnalysisStore();
    const initial = seedDocFromSahitya({ rawText: GITA_1_1.v, sourceLanguage: "SAN", row: GITA_1_1 });
    store.getState().hydrate({ doc: initial, branch: fakeBranch(1), branches: [fakeBranch(1)], versions: [] });

    const firstWord = store.getState().doc!.activeWordIds[0];
    store.getState().setCustomGloss(firstWord, "edit 1");
    const savedDoc = store.getState().doc!;

    // User makes a second edit BEFORE the autosave response returns
    store.getState().setCustomGloss(firstWord, "edit 2");
    store.getState().markClean(fakeBranch(2), savedDoc);

    expect(store.getState().dirty).toBe(true);
    expect(store.getState().branch?.revision).toBe(2);

    // When edit 2 finishes saving, dirty clears
    const latestDoc = store.getState().doc!;
    store.getState().markClean(fakeBranch(3), latestDoc);
    expect(store.getState().dirty).toBe(false);
  });

  it("replaces a translation by AI's in one undo step and knows what it was made from", () => {
    const store = openGita();
    store.getState().setPolishedMeaning("My own translation", "manual");

    const before = store.getState().doc!;
    const madeFrom = { forHash: hashMeaningInputs(before), inputs: meaningInputSnapshot(before) };
    // a word is changed while the model is still writing
    store.getState().setCustomGloss(before.activeWordIds[0], "on the field of dharma");
    store.getState().setPolishedMeaning("Written by AI", "ai", "test-model", madeFrom);

    expect(store.getState().doc!.meaning.polishedOrigin).toBe("ai");
    expect(isMeaningStale(store.getState().doc!)).toBe(true);
    store.getState().undo();
    expect(store.getState().doc!.meaning.polishedText).toBe("My own translation");
  });

  it("restores 100% of imported meanings when switching line 1 away and back", () => {
    const store = createAnalysisStore();
    const initial = seedDocFromSahitya({ rawText: GITA_1_1.v, sourceLanguage: "SAN", row: GITA_1_1 });
    store.getState().hydrate({ doc: initial, branch: null, branches: [], versions: [] });

    const origCandId = initial.lineSplits[0].activeCandidateId;
    store.getState().setCustomLineSplit("l1", ["धर्म", "क्षेत्रे", "कुरु", "क्षेत्रे", "समवेताः", "युयुत्सवः"]);
    store.getState().selectLineCandidate("l1", origCandId);

    const after = store.getState().doc!;
    const withGloss = after.activeWordIds.filter((id) => after.words[id].glosses.length > 0).length;
    expect(withGloss).toBe(11);
  });

  it("marks auto-resolved guesses as suggested until accepted", () => {
    const store = createAnalysisStore();
    const initial = seedDocFromSahitya({ rawText: "रामः वनं गच्छति", sourceLanguage: "SAN", row: null });
    store.getState().hydrate({ doc: initial, branch: null, branches: [], versions: [] });
    store.getState().applyLineSplitResults("l1", [["रामः", "वनं", "गच्छति"]]);

    // Auto-loaded service split starts unconfirmed
    expect(store.getState().doc!.lineSplits[0].candidates[0].confirmed).toBe(false);

    const firstId = store.getState().doc!.activeWordIds[0];
    store.getState().applyWordResolution(firstId, {
      readings: [{ id: "r1", stem: "राम", isRoot: false, tags: ["nom. sg."], origin: "service" }],
      glosses: [{ id: "g1", text: "Rama", language: "ENG", origin: "devhub" }],
    });
    expect(wordStatus(store.getState().doc!.words[firstId])).toBe("suggested");

    store.getState().confirmWords([firstId]);
    expect(wordStatus(store.getState().doc!.words[firstId])).toBe("resolved");
  });

  it("marks parse stale if words changed while parse was running", () => {
    const store = createAnalysisStore();
    const initial = seedDocFromSahitya({ rawText: GITA_1_1.v, sourceLanguage: "SAN", row: GITA_1_1 });
    store.getState().hydrate({ doc: initial, branch: null, branches: [], versions: [] });

    const sentForHash = hashActiveWords(store.getState().doc!);
    const firstId = store.getState().doc!.activeWordIds[0];
    store.getState().subSplitWord(firstId, ["धर्म", "क्षेत्रे"]);
    store.getState().applyParseResult({ status: "OK", relations: [] }, sentForHash);

    expect(isParseStale(store.getState().doc!)).toBe(true);
    const diff = diffAnalysisDocs(initial, store.getState().doc!);
    expect(diff.some((d) => d.category === "split")).toBe(true);
  });

  it("ignores a late markClean from a branch that is no longer open", () => {
    const store = createAnalysisStore();
    const docA = seedDocFromSahitya({ rawText: GITA_1_1.v, sourceLanguage: "SAN", row: GITA_1_1 });
    const docB = seedDocFromSahitya({ rawText: GITA_1_1.v, sourceLanguage: "SAN", row: GITA_1_1 });
    const branchA = { ...fakeBranch(1), id: "branch-a", title: "A" };
    const branchB = { ...fakeBranch(3), id: "branch-b", title: "B" };

    store.getState().hydrate({ doc: docA, branch: branchA, branches: [branchA, branchB], versions: [] });
    const epochA = store.getState().sessionEpoch;
    store.getState().hydrate({ doc: docB, branch: branchB, branches: [branchA, branchB], versions: [] });
    expect(store.getState().sessionEpoch).toBeGreaterThan(epochA);

    store.getState().markClean({ ...branchA, revision: 2 }, docA);
    expect(store.getState().branch?.id).toBe("branch-b");
    expect(store.getState().branch?.revision).toBe(3);
  });

  it("preserves canvas sticky notes when undoing an earlier word edit", () => {
    const store = createAnalysisStore();
    const initial = seedDocFromSahitya({ rawText: GITA_1_1.v, sourceLanguage: "SAN", row: GITA_1_1 });
    store.getState().hydrate({ doc: initial, branch: fakeBranch(1), branches: [], versions: [] });

    const firstId = store.getState().doc!.activeWordIds[0];
    store.getState().setCustomGloss(firstId, "changed gloss");
    store.getState().updateCanvas({
      notes: [{ id: "n1", text: "Keep this note", color: "amber", x: 10, y: 20 }],
    });

    store.getState().undo();
    expect(store.getState().doc!.words[firstId].chosen.customGloss).toBeUndefined();
    expect(store.getState().doc!.canvas.notes).toHaveLength(1);
    expect(store.getState().doc!.canvas.notes[0].text).toBe("Keep this note");
  });

  it("preserves exact anvaya order when switching line 1 away and back", () => {
    const store = createAnalysisStore();
    const initial = seedDocFromSahitya({ rawText: GITA_1_1.v, sourceLanguage: "SAN", row: GITA_1_1 });
    store.getState().hydrate({ doc: initial, branch: null, branches: [], versions: [] });

    const activeOrderOf = () => {
      const d = store.getState().doc!;
      const activeSet = new Set(d.activeWordIds);
      return d.anvaya.items
        .filter((i) => i.kind === "word" && activeSet.has(i.wordId))
        .map((i) => (i.kind === "word" ? d.words[i.wordId].surface : ""));
    };
    const originalOrder = activeOrderOf();
    const origCandId = initial.lineSplits[0].activeCandidateId;

    store.getState().setCustomLineSplit("l1", ["धर्म", "क्षेत्रे", "कुरु", "क्षेत्रे"]);
    store.getState().selectLineCandidate("l1", origCandId);
    expect(activeOrderOf()).toEqual(originalOrder);
  });

  it("keeps meanings on IAST source text when switching splits back and forth", () => {
    const store = createAnalysisStore();
    const initial = seedDocFromSahitya({ rawText: GITA_1_1.v, sourceLanguage: "IAST", row: GITA_1_1 });
    store.getState().hydrate({ doc: initial, branch: null, branches: [], versions: [] });

    const origCandId = initial.lineSplits[0].activeCandidateId;
    store.getState().setCustomLineSplit("l1", ["धर्म", "क्षेत्रे", "कुरुक्षेत्रे", "समवेताः", "युयुत्सवः"]);
    store.getState().selectLineCandidate("l1", origCandId);
    const withGloss = store.getState().doc!.activeWordIds.filter(
      (id) => store.getState().doc!.words[id].glosses.length > 0,
    ).length;
    expect(withGloss).toBe(11);
  });

  it("does not mark dirty for silent auto-split on first open and keeps good parse on TIMEOUT", () => {
    const store = createAnalysisStore();
    const initial = seedDocFromSahitya({ rawText: "रामः वनं गच्छति", sourceLanguage: "SAN", row: null });
    store.getState().hydrate({ doc: initial, branch: null, branches: [], versions: [] });

    store.getState().applyLineSplitResults("l1", [["रामः", "वनं", "गच्छति"]], { markDirty: false });
    expect(store.getState().dirty).toBe(false);

    const hash = hashActiveWords(store.getState().doc!);
    store.getState().applyParseResult({ status: "OK", relations: [] }, hash);
    store.getState().applyParseResult({ status: "TIMEOUT", relations: [] }, hash);
    expect(store.getState().doc!.parse?.status).toBe("OK");
  });
});

describe("joining and splitting words", () => {
  it("joins several words, keeps their place in the sentence, and takes it back", () => {
    const store = openGita();
    const before = { words: surfaces(store), order: sentence(store) };
    const ids = docOf(store).activeWordIds.slice(0, 3);

    const joined = store.getState().joinWords(ids, "धर्मक्षेत्रेकुरुक्षेत्रेसमवेताः");
    expect(surfaces(store)).toEqual(["धर्मक्षेत्रेकुरुक्षेत्रेसमवेताः", ...before.words.slice(3)]);
    expect(sentence(store)[1]).toBe("धर्मक्षेत्रेकुरुक्षेत्रेसमवेताः");
    expect(store.getState().selectedWordId).toBe(joined);

    store.getState().unJoinWord(joined!);
    expect(surfaces(store)).toEqual(before.words);
    expect(activeWords(docOf(store)).slice(0, 3).every((w) => w.glosses.length > 0)).toBe(true);
  });

  it("does not join words that are no neighbours", () => {
    const store = openPlain();
    const [first, , last] = docOf(store).activeWordIds;
    expect(store.getState().joinWords([first, last], "रामगच्छति")).toBeNull();
    expect(surfaces(store)).toHaveLength(3);
  });

  it("puts the parts of a split where the word stood", () => {
    const store = openGita();
    const before = sentence(store);
    const id = docOf(store).activeWordIds[0];
    store.getState().subSplitWord(id, ["धर्म", "क्षेत्रे"]);
    expect(sentence(store)).toEqual(before.flatMap((w) => (w === "धर्मक्षेत्रे" ? ["धर्म", "क्षेत्रे"] : [w])));
    store.getState().unSplitWord(id);
    expect(sentence(store)).toEqual(before);
  });

  it("undoes a join together with the look-up that followed it", () => {
    const store = openPlain();
    const joined = store.getState().joinWords(docOf(store).activeWordIds.slice(0, 2), "रामोवनं", "join-1")!;
    store.getState().applyWordResolution(
      joined,
      { readings: [], glosses: [{ id: "g", text: "x", language: "ENG", origin: "devhub" }] },
      "join-1",
    );
    store.getState().undo();
    expect(surfaces(store)).toEqual(["रामः", "वनं", "गच्छति"]);
    expect(store.getState().selectedWordId).toBeNull();
  });
});

describe("the literal draft", () => {
  it("shows words without a meaning in the script of the page", () => {
    const store = openPlain();
    store.getState().setCustomGloss(docOf(store).activeWordIds[2], "వెళ్తున్నాడు");
    expect(docOf(store).meaning.literalDraft).toBe("[రామః] [వనం] వెళ్తున్నాడు");
    store.getState().setDisplayScheme(TransliterationScheme.IAST);
    expect(docOf(store).meaning.literalDraft).toBe("[rāmaḥ] [vanaṃ] వెళ్తున్నాడు");
  });
});

describe("meanings chosen by AI", () => {
  const meaningsOf = (store: Store) =>
    docOf(store).activeWordIds.map((wordId, i) => ({ wordId, meaning: `అర్థం${i + 1}` }));

  it("fills the open words and the order in one undo step, as suggestions", () => {
    const store = openPlain();
    const [rama, vana, gam] = docOf(store).activeWordIds;
    store.getState().applyWordResolution(vana, {
      readings: [],
      glosses: [{ id: "g1", text: "forest", language: "ENG", origin: "devhub" }],
    });
    const changed = store.getState().applyAiChoices({
      words: meaningsOf(store),
      order: [rama, gam, vana],
    });
    expect(changed).toBe(3);
    expect(docOf(store).meaning.literalDraft).toBe("అర్థం1 అర్థం3 అర్థం2");
    expect(wordStatus(docOf(store).words[vana])).toBe("suggested");
    store.getState().undo();
    expect(docOf(store).meaning.literalDraft).toBe("[రామః] forest [గచ్ఛతి]");
  });

  it("leaves alone what the reader chose, typed or locked", () => {
    const store = openPlain();
    const [typed, picked, locked] = docOf(store).activeWordIds;
    store.getState().setCustomGloss(typed, "my word");
    store.getState().addGloss(picked, { text: "అడవి", language: "TEL", origin: "devhub" });
    store.getState().toggleLock(locked);
    expect(store.getState().applyAiChoices({ words: meaningsOf(store) })).toBe(0);
  });

  it("accepts a meaning that is the only one without it being picked first", () => {
    const store = openPlain();
    const id = docOf(store).activeWordIds[0];
    store.getState().addGloss(id, { text: "రాముడు", language: "TEL", origin: "ai" }, false);
    expect(wordStatus(docOf(store).words[id])).toBe("suggested");
    store.getState().confirmWords([id]);
    expect(wordStatus(docOf(store).words[id])).toBe("resolved");
  });
});

describe("undo", () => {
  it("takes back typing in one field as one step", () => {
    const store = openPlain();
    const id = docOf(store).activeWordIds[0];
    for (const text of ["R", "Ra", "Ram", "Rama"]) store.getState().setCustomGloss(id, text);
    store.getState().undo();
    expect(docOf(store).words[id].chosen.customGloss).toBeUndefined();
    store.getState().redo();
    expect(docOf(store).words[id].chosen.customGloss).toBe("Rama");
  });
});
