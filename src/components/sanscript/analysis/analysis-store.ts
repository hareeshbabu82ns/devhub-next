import { createStore, useStore } from "zustand";
import { createContext, useContext } from "react";
import {
  composeLiteralDraft,
  effectiveGloss,
  needsAiMeaning,
} from "@/lib/slokam-analysis/compose";
import {
  hashMeaningInputs,
  meaningInputSnapshot,
} from "@/lib/slokam-analysis/hash";
import { applyLineSplitChange } from "@/lib/slokam-analysis/remap";
import {
  joinWords,
  splitWord,
  undoJoin,
  undoSplit,
} from "@/lib/slokam-analysis/word-tree";
import type {
  BranchSummary,
  SlokamAnalysisDoc,
  VersionSummary,
  WordAnalysis,
  WordGloss,
  WordReading,
} from "@/lib/slokam-analysis/types";
import type { TransliterationScheme } from "@/types/sanscript";

const MAX_UNDO = 60;
/** Typing in one field within this time is undone in one step */
const SAME_EDIT_MS = 1500;
const uid = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

function withLiteral(doc: SlokamAnalysisDoc): SlokamAnalysisDoc {
  const literalDraft = composeLiteralDraft(doc);
  if (doc.meaning.literalDraft === literalDraft) return doc;
  return { ...doc, meaning: { ...doc.meaning, literalDraft } };
}

export type AnalysisStoreState = {
  doc: SlokamAnalysisDoc | null;
  branch: BranchSummary | null;
  branches: BranchSummary[];
  versions: VersionSummary[];
  selectedWordId: string | null;
  /** Neighbouring words picked to be joined, in order; empty when none are */
  joinIds: string[];
  dirty: boolean;
  saving: boolean;
  saveError: string | null;
  conflictMessage: string | null;
  past: SlokamAnalysisDoc[];
  future: SlokamAnalysisDoc[];
  /** Incremented on every hydrate (switch/restore/rebuild) to drop stale async output */
  sessionEpoch: number;

  hydrate: (payload: {
    doc: SlokamAnalysisDoc;
    branch: BranchSummary | null;
    branches: BranchSummary[];
    versions: VersionSummary[];
    dirty?: boolean;
  }) => void;
  /** Drops everything that is still running for the open doc (see sessionEpoch) */
  endSession: () => void;
  setBranchMeta: (branch: BranchSummary, versions?: VersionSummary[]) => void;
  setBranches: (branches: BranchSummary[]) => void;
  setSaving: (saving: boolean) => void;
  setSaveStatus: (err: string | null, conflict?: string | null) => void;
  /**
   * Clears `dirty` ONLY if `savedDoc` is still the exact document reference in
   * state. If the user edited during the autosave request, `dirty` stays true
   * so those edits are saved on the next cycle instead of silently dropped!
   */
  markClean: (branch: BranchSummary, savedDoc?: SlokamAnalysisDoc) => void;
  setSelectedWord: (wordId: string | null) => void;
  setJoinIds: (wordIds: string[]) => void;
  setDisplayScheme: (scheme: TransliterationScheme) => void;
  setMeaningLanguage: (language: string) => void;

  // Line split operations
  selectLineCandidate: (lineId: string, candidateId: string, step?: string) => void;
  confirmLineCandidate: (lineId: string, candidateId: string) => void;
  setCustomLineSplit: (lineId: string, tokens: string[], step?: string) => void;
  applyLineSplitResults: (
    lineId: string,
    candidateTokens: string[][],
    options?: { markDirty?: boolean; step?: string },
  ) => void;

  // Word operations
  chooseReading: (wordId: string, readingId: string) => void;
  addReading: (wordId: string, reading: Omit<WordReading, "id">, choose?: boolean) => void;
  toggleGloss: (wordId: string, glossId: string) => void;
  /** Accepts what is shown for the words; one undo step */
  confirmWords: (wordIds: string[]) => void;
  addGloss: (wordId: string, gloss: Omit<WordGloss, "id">, choose?: boolean) => void;
  setCustomGloss: (wordId: string, text: string) => void;
  toggleLock: (wordId: string) => void;
  /** Replaces a word by its parts and selects the first; returns their ids */
  subSplitWord: (wordId: string, parts: string[], step?: string) => string[];
  unSplitWord: (parentWordId: string) => void;
  /** Replaces neighbouring words by the joined form; returns the new word's id */
  joinWords: (wordIds: string[], surface: string, step?: string) => string | null;
  unJoinWord: (wordId: string) => void;
  applyWordResolution: (
    wordId: string,
    patch: {
      readings: WordReading[];
      glosses: WordGloss[];
      suggestedSplit?: [string, string][];
    },
    step?: string,
  ) => void;

  /** What an AI model says about one word; does not replace the reader's own choice */
  applyAiWord: (
    wordId: string,
    suggestion: { reading?: Omit<WordReading, "id" | "origin">; gloss?: string },
  ) => void;

  /**
   * Meanings (and readings) an AI model picked for the verse, in one undo step.
   * Locked words, and words with a meaning in the reader's language that was
   * chosen by a person, stay as they are. Returns how many words changed.
   */
  applyAiChoices: (
    result: {
      words: Array<{ wordId: string; meaning: string; readingId?: string }>;
      order?: string[] | null;
    },
    step?: string,
  ) => number;

  // Whole-verse parse (must pass the hash computed BEFORE firing the request!)
  applyParseResult: (
    result: {
      status: "OK" | "NO_PARSE" | "TIMEOUT";
      relations: Array<{ from: string; to: string; label: string }>;
    },
    sentForHash: string,
  ) => void;

  // Anvaya mix-and-match
  moveAnvayaItem: (fromIndex: number, toIndex: number) => void;
  addConnector: (text: string, atIndex?: number) => void;
  removeConnector: (connectorId: string) => void;

  /** The translation of the whole verse, typed or written by AI */
  setPolishedMeaning: (
    text: string,
    origin: "ai" | "manual",
    model?: string,
    /** What the text was written from, when that was asked for earlier */
    madeFrom?: { forHash: string; inputs: Record<string, string> },
    step?: string,
  ) => void;

  // Visual layout (does not push undo history)
  updateCanvas: (patch: Partial<SlokamAnalysisDoc["canvas"]>) => void;

  undo: () => void;
  redo: () => void;
};

export const createAnalysisStore = () =>
  createStore<AnalysisStoreState>()((set, get) => {
    let lastEdit: { name: string; at: number } | null = null;
    /** True while the change goes on with the one before it */
    const continues = (name?: string, within = Infinity) => {
      const now = Date.now();
      const same =
        !!name && lastEdit?.name === name && now - lastEdit.at < within;
      lastEdit = name ? { name, at: now } : null;
      return same;
    };

    const commit = (
      updater: (doc: SlokamAnalysisDoc) => SlokamAnalysisDoc,
      options: {
        undoable?: boolean;
        markDirty?: boolean;
        /** Names the field being typed in, to undo its keystrokes together */
        field?: string;
        /** Names the run a change belongs to, to undo the whole run at once */
        step?: string;
      } = {},
    ) => {
      const current = get().doc;
      if (!current) return;
      const next = withLiteral(updater(current));
      if (next === current) return;
      const undoable =
        options.undoable !== false &&
        !(options.field
          ? continues(options.field, SAME_EDIT_MS)
          : continues(options.step));
      const markDirty = options.markDirty !== false;
      set({
        doc: next,
        dirty: markDirty ? true : get().dirty,
        past: undoable ? [...get().past, current].slice(-MAX_UNDO) : get().past,
        future: undoable ? [] : get().future,
      });
    };

    /** Undo and redo can bring back a doc without the selected word */
    const selectionIn = (doc: SlokamAnalysisDoc) => {
      const { selectedWordId } = get();
      return {
        joinIds: [],
        selectedWordId:
          selectedWordId && !doc.activeWordIds.includes(selectedWordId)
            ? null
            : selectedWordId,
      };
    };

    return {
      doc: null,
      branch: null,
      branches: [],
      versions: [],
      selectedWordId: null,
      joinIds: [],
      dirty: false,
      saving: false,
      saveError: null,
      conflictMessage: null,
      past: [],
      future: [],
      sessionEpoch: 0,

      endSession: () => set((s) => ({ sessionEpoch: s.sessionEpoch + 1 })),

      hydrate: ({ doc, branch, branches, versions, dirty = false }) => {
        lastEdit = null;
        set((s) => ({
          doc: withLiteral(doc),
          branch,
          branches,
          versions,
          dirty,
          selectedWordId: null,
          joinIds: [],
          past: [],
          future: [],
          saveError: null,
          conflictMessage: null,
          sessionEpoch: s.sessionEpoch + 1,
        }));
      },

      setBranchMeta: (branch, versions) =>
        set((s) => {
          // Ignore updates for a branch that is no longer open
          if (s.branch && s.branch.id !== branch.id) {
            return {
              branches: [branch, ...s.branches.filter((b) => b.id !== branch.id)],
            };
          }
          return {
            branch,
            branches: [branch, ...s.branches.filter((b) => b.id !== branch.id)],
            ...(versions ? { versions } : {}),
          };
        }),

      setBranches: (branches) => set({ branches }),
      setSaving: (saving) => set({ saving }),
      setSaveStatus: (saveError, conflictMessage = null) =>
        set({ saveError, conflictMessage }),
      markClean: (branch, savedDoc) =>
        set((s) => {
          // Never let a late save from another branch overwrite the open branch!
          if (s.branch && s.branch.id !== branch.id) {
            return {
              saving: false,
              branches: [branch, ...s.branches.filter((b) => b.id !== branch.id)],
            };
          }
          const unchanged = savedDoc === undefined || s.doc === savedDoc;
          return {
            dirty: unchanged ? false : s.dirty,
            saving: false,
            saveError: null,
            conflictMessage: null,
            branch,
            branches: [branch, ...s.branches.filter((b) => b.id !== branch.id)],
          };
        }),

      setSelectedWord: (selectedWordId) => set({ selectedWordId, joinIds: [] }),
      setJoinIds: (joinIds) => set({ joinIds }),

      setDisplayScheme: (displayScheme) =>
        commit((doc) => ({ ...doc, displayScheme }), { undoable: false }),

      setMeaningLanguage: (meaningLanguage) =>
        commit((doc) => ({ ...doc, meaningLanguage })),

      selectLineCandidate: (lineId, candidateId, step) =>
        commit((doc) => {
          const line = doc.lineSplits.find((ls) => ls.lineId === lineId);
          const cand = line?.candidates.find((c) => c.id === candidateId);
          if (!cand) return doc;
          const marked: SlokamAnalysisDoc = {
            ...doc,
            lineSplits: doc.lineSplits.map((ls) =>
              ls.lineId === lineId
                ? {
                    ...ls,
                    candidates: ls.candidates.map((c) =>
                      c.id === candidateId ? { ...c, confirmed: true } : c,
                    ),
                  }
                : ls,
            ),
          };
          return applyLineSplitChange(marked, lineId, candidateId, cand.tokens, () =>
            uid("w"),
          );
        }, { step }),

      confirmLineCandidate: (lineId, candidateId) =>
        commit((doc) => ({
          ...doc,
          lineSplits: doc.lineSplits.map((ls) =>
            ls.lineId === lineId
              ? {
                  ...ls,
                  candidates: ls.candidates.map((c) =>
                    c.id === candidateId ? { ...c, confirmed: true } : c,
                  ),
                }
              : ls,
          ),
        })),

      setCustomLineSplit: (lineId, tokens, step) =>
        commit((doc) => {
          const clean = tokens.map((t) => t.trim()).filter(Boolean);
          if (clean.length === 0) return doc;
          const candId = uid(`m-${lineId}`);
          const withCand: SlokamAnalysisDoc = {
            ...doc,
            lineSplits: doc.lineSplits.map((ls) =>
              ls.lineId === lineId
                ? {
                    ...ls,
                    candidates: [
                      {
                        id: candId,
                        origin: "manual" as const,
                        tokens: clean,
                        confirmed: true,
                      },
                      ...ls.candidates,
                    ].slice(0, 12),
                  }
                : ls,
            ),
          };
          return applyLineSplitChange(withCand, lineId, candId, clean, () =>
            uid("w"),
          );
        }, { step }),

      applyLineSplitResults: (lineId, candidateTokens, options) =>
        commit(
          (doc) => {
            const existing = doc.lineSplits.find((ls) => ls.lineId === lineId);
            if (!existing) return doc;
            const seen = new Set(
              existing.candidates.map((c) => c.tokens.join(" ")),
            );
            const added = candidateTokens
              .map((tokens) => tokens.map((t) => t.trim()).filter(Boolean))
              .filter((tokens) => tokens.length > 0 && !seen.has(tokens.join(" ")))
              .map((tokens, i) => ({
                id: uid(`s-${lineId}-${i}`),
                origin: "service" as const,
                tokens,
                // Service splits stay unconfirmed ("Suggested") until user accepts
                confirmed: false,
              }));
            const candidates = [...existing.candidates, ...added].slice(0, 12);
            if (added.length === 0) return doc;

            let updated: SlokamAnalysisDoc = {
              ...doc,
              lineSplits: doc.lineSplits.map((ls) =>
                ls.lineId === lineId ? { ...ls, candidates } : ls,
              ),
            };
            if (existing.candidates.length === 0 && added[0]) {
              updated = applyLineSplitChange(
                updated,
                lineId,
                added[0].id,
                added[0].tokens,
                () => uid("w"),
              );
            }
            return updated;
          },
          {
            undoable: !!options?.step,
            step: options?.step,
            markDirty: options?.markDirty,
          },
        ),

      chooseReading: (wordId, readingId) =>
        commit((doc) => {
          const w = doc.words[wordId];
          if (!w) return doc;
          return {
            ...doc,
            words: {
              ...doc.words,
              [wordId]: {
                ...w,
                chosen: { ...w.chosen, readingId, readingBy: "user" },
              },
            },
          };
        }),

      addReading: (wordId, reading, choose = true) =>
        commit((doc) => {
          const w = doc.words[wordId];
          if (!w) return doc;
          const next: WordReading = { ...reading, id: uid("r") };
          return {
            ...doc,
            words: {
              ...doc.words,
              [wordId]: {
                ...w,
                readings: [next, ...w.readings],
                chosen: choose
                  ? {
                      ...w.chosen,
                      readingId: next.id,
                      readingBy: reading.origin === "ai" ? "auto" : "user",
                    }
                  : w.chosen,
              },
            },
          };
        }),

      toggleGloss: (wordId, glossId) =>
        commit((doc) => {
          const w = doc.words[wordId];
          if (!w) return doc;
          const has = w.chosen.glossIds.includes(glossId);
          const glossIds = has
            ? w.chosen.glossIds.filter((id) => id !== glossId)
            : w.chosen.glossBy === "auto"
              ? [glossId]
              : [...w.chosen.glossIds, glossId];
          return {
            ...doc,
            words: {
              ...doc.words,
              [wordId]: {
                ...w,
                chosen: {
                  ...w.chosen,
                  glossIds,
                  customGloss: "",
                  glossBy: glossIds.length > 0 ? "user" : undefined,
                },
              },
            },
          };
        }),

      confirmWords: (wordIds) =>
        commit((doc) => {
          const words = { ...doc.words };
          for (const wordId of wordIds) {
            const w = words[wordId];
            // what is shown for a word is what gets accepted
            if (!w || w.locked || !effectiveGloss(w).text) continue;
            const readingId = w.chosen.readingId ?? w.readings[0]?.id;
            const glossIds =
              w.chosen.glossIds.length === 0 && !w.chosen.customGloss?.trim()
                ? [w.glosses[0].id]
                : w.chosen.glossIds;
            words[wordId] = {
              ...w,
              chosen: {
                ...w.chosen,
                readingId,
                glossIds,
                readingBy: readingId ? "user" : w.chosen.readingBy,
                glossBy: "user",
              },
            };
          }
          return { ...doc, words };
        }),

      addGloss: (wordId, gloss, choose = true) =>
        commit((doc) => {
          const w = doc.words[wordId];
          if (!w) return doc;
          const next: WordGloss = { ...gloss, id: uid("g") };
          return {
            ...doc,
            words: {
              ...doc.words,
              [wordId]: {
                ...w,
                glosses: [next, ...w.glosses],
                chosen: choose
                  ? {
                      ...w.chosen,
                      // a pick of the program gives way to one of the reader
                      glossIds:
                        w.chosen.glossBy === "auto"
                          ? [next.id]
                          : [...w.chosen.glossIds, next.id],
                      customGloss: "",
                      glossBy: gloss.origin === "ai" ? "auto" : "user",
                    }
                  : w.chosen,
              },
            },
          };
        }),

      setCustomGloss: (wordId, text) =>
        commit(
          (doc) => {
            const w = doc.words[wordId];
            if (!w) return doc;
            return {
              ...doc,
              words: {
                ...doc.words,
                [wordId]: {
                  ...w,
                  chosen: {
                    ...w.chosen,
                    customGloss: text,
                    glossBy:
                      text.trim() || w.chosen.glossIds.length > 0
                        ? "user"
                        : undefined,
                  },
                },
              },
            };
          },
          { field: `gloss:${wordId}` },
        ),

      toggleLock: (wordId) =>
        commit((doc) => {
          const w = doc.words[wordId];
          if (!w) return doc;
          return {
            ...doc,
            words: { ...doc.words, [wordId]: { ...w, locked: !w.locked } },
          };
        }),

      subSplitWord: (wordId, parts, step) => {
        const ids: string[] = [];
        const makeId = () => {
          ids.push(uid("sw"));
          return ids[ids.length - 1];
        };
        commit((doc) => splitWord(doc, wordId, parts, makeId), { step });
        if (ids.length > 0) set({ selectedWordId: ids[0], joinIds: [] });
        return ids;
      },

      unSplitWord: (parentWordId) => {
        commit((doc) => undoSplit(doc, parentWordId));
        if (get().doc?.activeWordIds.includes(parentWordId)) {
          set({ selectedWordId: parentWordId, joinIds: [] });
        }
      },

      joinWords: (wordIds, surface, step) => {
        const id = uid("jw");
        commit((doc) => joinWords(doc, wordIds, surface, id), { step });
        if (!get().doc?.words[id]) return null;
        set({ selectedWordId: id, joinIds: [] });
        return id;
      },

      unJoinWord: (wordId) => {
        const first = get().doc?.words[wordId]?.joinedFrom?.[0];
        commit((doc) => undoJoin(doc, wordId));
        if (first && get().doc?.activeWordIds.includes(first)) {
          set({ selectedWordId: first, joinIds: [] });
        }
      },

      applyWordResolution: (wordId, patch, step) =>
        commit(
          (doc) => {
            const w = doc.words[wordId];
            if (!w || w.locked) return doc;

            const seenR = new Set(
              w.readings.map((r) => `${r.stem}|${r.isRoot ? 1 : 0}|${r.tags.join(",")}`),
            );
            const mergedReadings = [...w.readings];
            for (const r of patch.readings) {
              const k = `${r.stem}|${r.isRoot ? 1 : 0}|${r.tags.join(",")}`;
              if (!seenR.has(k)) {
                seenR.add(k);
                mergedReadings.push(r);
              }
            }

            const seenG = new Set(
              w.glosses.map((g) => `${g.language}|${g.text.toLowerCase()}`),
            );
            const mergedGlosses = [...w.glosses];
            for (const g of patch.glosses) {
              const k = `${g.language}|${g.text.toLowerCase()}`;
              if (!seenG.has(k)) {
                seenG.add(k);
                mergedGlosses.push(g);
              }
            }

            const pickedReadingAuto = !w.chosen.readingId && Boolean(mergedReadings[0]);
            const nextReadingId = w.chosen.readingId ?? mergedReadings[0]?.id;
            const nextReadingBy = pickedReadingAuto ? "auto" : w.chosen.readingBy;

            const hasGlossChoice =
              w.chosen.glossIds.length > 0 || Boolean(w.chosen.customGloss?.trim());
            const best =
              mergedGlosses.find((g) => g.language === doc.meaningLanguage) ??
              mergedGlosses.find((g) => g.language === "ENG");
            const pickedGlossAuto = !hasGlossChoice && Boolean(best);
            const nextGlossIds = hasGlossChoice
              ? w.chosen.glossIds
              : best
                ? [best.id]
                : [];
            const nextGlossBy = pickedGlossAuto ? "auto" : w.chosen.glossBy;

            return {
              ...doc,
              words: {
                ...doc.words,
                [wordId]: {
                  ...w,
                  readings: mergedReadings.slice(0, 30),
                  glosses: mergedGlosses.slice(0, 30),
                  chosen: {
                    ...w.chosen,
                    readingId: nextReadingId,
                    readingBy: nextReadingBy,
                    glossIds: nextGlossIds,
                    glossBy: nextGlossBy,
                  },
                  suggestedSplit: patch.suggestedSplit ?? w.suggestedSplit,
                },
              },
            };
          },
          { undoable: !!step, step },
        ),

      applyAiWord: (wordId, { reading, gloss }) =>
        commit((doc) => {
          const w = doc.words[wordId];
          if (!w || w.locked || (!reading && !gloss)) return doc;
          const next: WordAnalysis = { ...w, chosen: { ...w.chosen } };
          if (reading) {
            const added = { ...reading, id: uid("r"), origin: "ai" as const };
            next.readings = [added, ...w.readings].slice(0, 40);
            if (w.chosen.readingBy !== "user") {
              next.chosen.readingId = added.id;
              next.chosen.readingBy = "auto";
            }
          }
          if (gloss) {
            const added = {
              id: uid("g"),
              text: gloss,
              language: doc.meaningLanguage,
              origin: "ai" as const,
            };
            next.glosses = [added, ...w.glosses].slice(0, 40);
            if (w.chosen.glossBy !== "user") {
              next.chosen.glossIds = [added.id];
              next.chosen.glossBy = "auto";
            }
          }
          return { ...doc, words: { ...doc.words, [wordId]: next } };
        }),

      applyAiChoices: ({ words: choices, order }, step) => {
        let changed = 0;
        commit((doc) => {
          const words = { ...doc.words };
          for (const { wordId, meaning, readingId } of choices) {
            const w = words[wordId];
            if (!w || w.locked || !doc.activeWordIds.includes(wordId)) continue;
            if (!needsAiMeaning(doc, w, true)) continue;
            changed++;
            const known = w.glosses.find(
              (g) =>
                g.language === doc.meaningLanguage &&
                g.text.toLowerCase() === meaning.toLowerCase(),
            );
            const gloss: WordGloss = known ?? {
              id: uid("g"),
              text: meaning,
              language: doc.meaningLanguage,
              origin: "ai",
            };
            const keepsReading =
              w.chosen.readingBy === "user" ||
              !w.readings.some((r) => r.id === readingId);
            words[wordId] = {
              ...w,
              glosses: known ? w.glosses : [gloss, ...w.glosses].slice(0, 40),
              chosen: {
                ...w.chosen,
                glossIds: [gloss.id],
                glossBy: "auto",
                ...(keepsReading ? {} : { readingId, readingBy: "auto" as const }),
              },
            };
          }

          const active = new Set(doc.activeWordIds);
          const placed = doc.anvaya.items.filter(
            (item) => item.kind === "word" && active.has(item.wordId),
          );
          const fits =
            order?.length === placed.length && order.every((id) => active.has(id));
          if (changed === 0 && !fits) return doc;
          let next = 0;
          const items = fits
            ? doc.anvaya.items.map((item) =>
                item.kind === "word" && active.has(item.wordId)
                  ? { kind: "word" as const, wordId: order[next++] }
                  : item,
              )
            : doc.anvaya.items;
          return { ...doc, words, anvaya: { ...doc.anvaya, items } };
        }, { step });
        return changed;
      },

      applyParseResult: (result, sentForHash) =>
        commit(
          (doc) => {
            // Never let a timed-out parse overwrite an earlier good parse!
            if (result.status === "TIMEOUT" && doc.parse?.status === "OK") {
              return doc;
            }
            return {
              ...doc,
              parse: {
                // Always tie to the hash of the words that were SENT, not current words
                forHash: sentForHash,
                status: result.status,
                relations: result.relations.map((r) => ({
                  ...r,
                  origin: "service" as const,
                })),
              },
            };
          },
          { undoable: false },
        ),

      moveAnvayaItem: (fromIndex, toIndex) =>
        commit((doc) => {
          const items = [...doc.anvaya.items];
          if (
            fromIndex < 0 ||
            toIndex < 0 ||
            fromIndex >= items.length ||
            toIndex >= items.length ||
            fromIndex === toIndex
          ) {
            return doc;
          }
          const [moved] = items.splice(fromIndex, 1);
          items.splice(toIndex, 0, moved);
          return { ...doc, anvaya: { ...doc.anvaya, items } };
        }),

      addConnector: (text, atIndex) =>
        commit((doc) => {
          const clean = text.trim();
          if (!clean) return doc;
          const items = [...doc.anvaya.items];
          const item = { kind: "connector" as const, id: uid("c"), text: clean };
          if (atIndex === undefined || atIndex < 0 || atIndex > items.length) {
            items.push(item);
          } else {
            items.splice(atIndex, 0, item);
          }
          return { ...doc, anvaya: { ...doc.anvaya, items } };
        }),

      removeConnector: (connectorId) =>
        commit((doc) => ({
          ...doc,
          anvaya: {
            ...doc.anvaya,
            items: doc.anvaya.items.filter(
              (item) => !(item.kind === "connector" && item.id === connectorId),
            ),
          },
        })),

      setPolishedMeaning: (text, origin, model, madeFrom, step) =>
        commit(
          (doc) => ({
            ...doc,
            meaning: {
              ...doc.meaning,
              polishedText: text,
              polishedOrigin: text.trim() ? origin : "none",
              polishedModel: model ?? doc.meaning.polishedModel,
              polishedForHash: madeFrom?.forHash ?? hashMeaningInputs(doc),
              polishedInputs: madeFrom?.inputs ?? meaningInputSnapshot(doc),
            },
          }),
          { field: origin === "manual" ? "polished" : undefined, step },
        ),

      updateCanvas: (patch) => {
        const doc = get().doc;
        if (!doc) return;
        set({
          doc: { ...doc, canvas: { ...doc.canvas, ...patch } },
          dirty: true,
        });
      },

      undo: () => {
        const { past, future, doc } = get();
        if (past.length === 0 || !doc) return;
        const prev = past[past.length - 1];
        // Preserve current canvas notes & layout so semantic undo never wipes sticky notes
        lastEdit = null;
        set({
          ...selectionIn(prev),
          doc: { ...prev, canvas: doc.canvas },
          past: past.slice(0, -1),
          future: [doc, ...future].slice(0, MAX_UNDO),
          dirty: true,
        });
      },

      redo: () => {
        const { past, future, doc } = get();
        if (future.length === 0 || !doc) return;
        const next = future[0];
        lastEdit = null;
        set({
          ...selectionIn(next),
          doc: { ...next, canvas: doc.canvas },
          past: [...past, doc].slice(-MAX_UNDO),
          future: future.slice(1),
          dirty: true,
        });
      },
    };
  });

export type AnalysisStore = ReturnType<typeof createAnalysisStore>;

export const AnalysisStoreContext = createContext<AnalysisStore | null>(null);

export function useAnalysisStoreApi(): AnalysisStore {
  const store = useContext(AnalysisStoreContext);
  if (!store) throw new Error("Missing AnalysisStoreContext");
  return store;
}

export default function useAnalysisStore<T>(
  selector: (state: AnalysisStoreState) => T,
): T {
  return useStore(useAnalysisStoreApi(), selector);
}
