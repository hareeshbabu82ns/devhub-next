/**
 * How Viśvarūpa's vocabulary maps onto this app's knowledge graph.
 *
 *   Viśvarūpa kind (person, boon, dilemma…) ─▶ RagConcept kind (character, concept, place, state, event)
 *                                              + RagConcept.class keeps the finer Viśvarūpa kind
 *   verse → entity edge (MENTIONS, SPOKE…)  ─▶ RagChunk.mentions (rel MENTIONS | DEFINES | DEPICTS | SPOKEN_BY | ADDRESSES)
 *   entity → entity edge (FATHER_OF…)       ─▶ RagRelation (label "father of", pred, basis, conf, quote, loci)
 *   verse → verse edge (ECHOES_VERSE…)      ─▶ not stored in MongoDB yet; shown by the Canon view from files
 *
 * Pure data: shared by the importer, the Canon view and the browser.
 */
import type { ConceptKind, MentionRelation } from "@/lib/ai/rag/text";

/** Viśvarūpa node kind → this app's concept kind. Anything unlisted becomes a concept. */
export const KIND_MAP: Record<string, ConceptKind> = {
  person: "character",
  group: "character",
  lineage: "character",
  place: "place",
  emotion: "state",
  event: "event",
  story: "event",
  boon: "event",
  curse: "event",
  vow: "event",
  prophecy: "event",
  conflict: "event",
  concept: "concept",
  dilemma: "concept",
  practice: "concept",
  object: "concept",
  text: "concept",
  meter: "concept",
  ascription: "concept",
};

export const toConceptKind = (vvKind: string): ConceptKind =>
  KIND_MAP[vvKind] ?? "concept";

/** Kinds left out of an import unless asked for: Vedic metadata that our verses already carry as attributes. */
export const DEFAULT_SKIPPED_KINDS = ["meter", "ascription"];

/** Every Viśvarūpa kind, in the order the UI lists them. */
export const VV_KINDS = [
  "person",
  "group",
  "lineage",
  "place",
  "event",
  "story",
  "boon",
  "curse",
  "vow",
  "prophecy",
  "conflict",
  "concept",
  "dilemma",
  "emotion",
  "practice",
  "object",
  "text",
  "meter",
  "ascription",
] as const;

export const VV_KIND_LABEL: Record<string, string> = {
  person: "Persons",
  group: "Groups & peoples",
  lineage: "Lineages",
  place: "Places",
  event: "Events",
  story: "Stories (upākhyānas)",
  boon: "Boons",
  curse: "Curses",
  vow: "Vows",
  prophecy: "Prophecies",
  conflict: "Dharma conflicts",
  concept: "Concepts",
  dilemma: "Dilemmas",
  emotion: "States of mind",
  practice: "Practices (dhāraṇā, upāya)",
  object: "Objects & weapons",
  text: "Texts",
  meter: "Metres (chandas)",
  ascription: "Ṛṣi / devatā ascriptions",
};

export type PredFamily =
  | "speech"
  | "mention"
  | "teaching"
  | "kinship"
  | "conflict"
  | "karma"
  | "causal"
  | "narrative"
  | "doctrine"
  | "vedic"
  | "trika"
  | "intertext"
  | "structural";

export const FAMILY_LABEL: Record<PredFamily, string> = {
  speech: "Who speaks to whom",
  mention: "Mentions",
  teaching: "Teachings",
  kinship: "Kinship",
  conflict: "Allies, enemies & battles",
  karma: "Boons, curses, vows & prophecies",
  causal: "Cause & effect",
  narrative: "Stories & events",
  doctrine: "Doctrine",
  vedic: "Vedic ascription",
  trika: "Trika (tattva, upāya, mala)",
  intertext: "Verse to verse",
  structural: "Co-occurrence (derived)",
};

export type PredInfo = {
  family: PredFamily;
  /** how a RagRelation reads it ("father of"); also the mention's `why` prefix */
  label: string;
  /** for verse → entity edges: the mention relation it becomes */
  mention?: MentionRelation;
  /** left out unless the import asks for it (large and derived, or redundant) */
  skipByDefault?: boolean;
};

const P = (
  family: PredFamily,
  label: string,
  extra: Partial<PredInfo> = {},
): PredInfo => ({ family, label, ...extra });

/** Every predicate the nine packs and the bridges use. */
export const PREDICATES: Record<string, PredInfo> = {
  // ── verse → entity
  MENTIONS: P("mention", "mentions", { mention: "MENTIONS" }),
  MENTIONS_CONCEPT: P("mention", "mentions", { mention: "MENTIONS" }),
  MENTIONS_CHARACTER: P("mention", "mentions", { mention: "MENTIONS" }),
  MENTIONS_STATE: P("mention", "mentions the state", { mention: "MENTIONS" }),
  MENTIONS_DEVATA: P("vedic", "mentions the deity", { mention: "MENTIONS" }),
  ABOUT_CONCEPT: P("vedic", "is about", { mention: "MENTIONS" }),
  HAS_DEVATA: P("vedic", "is addressed to the devatā", { mention: "ADDRESSES" }),
  HAS_DEVATA_ASCRIPTION: P("vedic", "devatā ascription", {
    mention: "ADDRESSES",
    skipByDefault: true,
  }),
  HAS_RISHI: P("vedic", "seen by the ṛṣi", { mention: "SPOKEN_BY" }),
  HAS_CHANDAS: P("vedic", "is in the metre", {
    mention: "MENTIONS",
    skipByDefault: true,
  }),
  DEFINES_CONCEPT: P("teaching", "defines", { mention: "DEFINES" }),
  TEACHES: P("teaching", "teaches", { mention: "DEFINES" }),
  EXPOUNDS: P("teaching", "expounds", { mention: "DEFINES" }),
  PRAISES: P("teaching", "praises", { mention: "DEPICTS" }),
  DEPICTS_STATE: P("teaching", "depicts the state", { mention: "DEPICTS" }),
  EVOKES_STATE: P("teaching", "evokes", { mention: "DEPICTS" }),
  CAUSES_STATE: P("causal", "causes the state", { mention: "DEPICTS" }),
  HEALS: P("teaching", "heals", { mention: "DEPICTS" }),
  CULTIVATES: P("teaching", "cultivates", { mention: "DEPICTS" }),
  ADDRESSES_DILEMMA: P("teaching", "addresses the dilemma", { mention: "DEPICTS" }),
  IN_STORY: P("narrative", "belongs to the story", { mention: "DEPICTS" }),
  // ── entity → verse (speaker)
  SPOKE: P("speech", "spoke", { mention: "SPOKEN_BY" }),
  NARRATED: P("speech", "narrated", { mention: "SPOKEN_BY" }),
  // ── entity → entity: speech
  ADDRESSED_TO: P("speech", "speaks to"),
  ADDRESSES: P("speech", "addresses"),
  NARRATED_BY: P("speech", "narrated by"),
  UTTERED_BY: P("speech", "uttered by"),
  // ── kinship
  FATHER_OF: P("kinship", "father of"),
  MOTHER_OF: P("kinship", "mother of"),
  DIVINE_FATHER_OF: P("kinship", "divine father of"),
  LEGAL_FATHER_OF: P("kinship", "legal father of"),
  FOSTER_PARENT_OF: P("kinship", "foster parent of"),
  SPOUSE_OF: P("kinship", "spouse of"),
  SIBLING_OF: P("kinship", "sibling of"),
  OF_LINEAGE: P("kinship", "of the lineage"),
  MEMBER_OF: P("kinship", "member of"),
  INCARNATION_OF: P("kinship", "incarnation of"),
  SHAKTI_OF: P("kinship", "śakti of"),
  MANIFESTS_AS: P("kinship", "manifests as"),
  EMERGES_FROM: P("kinship", "emerges from"),
  VIBHUTI_OF: P("kinship", "vibhūti of"),
  TEACHER_OF: P("kinship", "teacher of"),
  CHARIOTEER_OF: P("kinship", "charioteer of"),
  MINISTER_OF: P("kinship", "minister of"),
  SERVES: P("kinship", "serves"),
  RULES: P("kinship", "rules"),
  LIVES_IN: P("kinship", "lives in"),
  // ── conflict
  ENEMY_OF: P("conflict", "enemy of"),
  ALLY_OF: P("conflict", "ally of"),
  KILLS: P("conflict", "kills"),
  DEFEATS: P("conflict", "defeats"),
  WIELDS: P("conflict", "wields"),
  GIVES: P("conflict", "gives"),
  FACES: P("conflict", "faces"),
  BETWEEN: P("conflict", "a conflict between"),
  DHARMA_CONFLICT: P("conflict", "dharma conflict with"),
  RESOLVED_BY: P("conflict", "resolved by"),
  ADJUDICATED_BY: P("conflict", "adjudicated by"),
  // ── boons, curses, vows, prophecies
  BOON_GRANTED: P("karma", "was granted the boon"),
  GRANTED_BY: P("karma", "granted by"),
  GRANTED_TO: P("karma", "granted to"),
  EARNED_BY: P("karma", "earned by"),
  CURSED_BY: P("karma", "cursed by"),
  CURSE_ON: P("karma", "a curse on"),
  RELEASED_BY: P("karma", "released by"),
  VOW_TAKEN: P("karma", "took the vow"),
  VOW_OF: P("karma", "vow of"),
  KEPT_IN: P("karma", "kept in"),
  BROKEN_IN: P("karma", "broken in"),
  PROPHECY_ABOUT: P("karma", "prophecy about"),
  PROPHESIED_BY: P("karma", "prophesied by"),
  FULFILLED_IN: P("karma", "fulfilled in"),
  // ── cause & effect
  CAUSES: P("causal", "causes"),
  MOTIVATES: P("causal", "motivates"),
  TRIGGERED_BY: P("causal", "triggered by"),
  ENABLES: P("causal", "enables"),
  PREVENTS: P("causal", "prevents"),
  CONSTRAINS: P("causal", "constrains"),
  PRECEDES: P("causal", "precedes"),
  // ── stories & events
  PARTICIPATES_IN: P("narrative", "takes part in"),
  OCCURS_AT: P("narrative", "occurs at"),
  TRAVELS_TO: P("narrative", "travels to"),
  LOCATED_IN: P("narrative", "located in"),
  INVOKED_IN: P("narrative", "invoked in"),
  FOUNDS: P("narrative", "founds"),
  AUTHORED: P("narrative", "authored"),
  AUTHOR_OF: P("narrative", "author of"),
  // ── doctrine
  LEADS_TO: P("doctrine", "leads to"),
  MEANS_TO: P("doctrine", "is a means to"),
  OBSTACLE_TO: P("doctrine", "is an obstacle to"),
  REMOVES: P("doctrine", "removes"),
  ANTIDOTE_TO: P("doctrine", "is the antidote to"),
  CONTRASTS_WITH: P("doctrine", "contrasts with"),
  ASPECT_OF: P("doctrine", "an aspect of"),
  IDENTIFIED_WITH: P("doctrine", "identified with"),
  RESOLVED_THROUGH: P("doctrine", "resolved through"),
  DIAGNOSES: P("doctrine", "diagnoses"),
  DISTILLS: P("doctrine", "distils"),
  EXPLAINS_CONCEPT: P("doctrine", "explains"),
  GROUNDED_IN: P("doctrine", "grounded in"),
  RELATED_TO: P("doctrine", "related to"),
  CITES: P("doctrine", "cites"),
  // ── Trika
  MAPS_TO_TATTVA: P("trika", "maps to the tattva"),
  USES_UPAYA: P("trika", "uses the upāya"),
  DISSOLVES_MALA: P("trika", "dissolves the mala"),
  // ── verse → verse
  ANSWERS_QUESTION_IN: P("intertext", "answers the question in"),
  ECHOES_VERSE: P("intertext", "echoes"),
  CULMINATES_IN: P("intertext", "culminates in"),
  PARALLEL: P("intertext", "parallels"),
  QUOTES: P("intertext", "quotes"),
  RETELLS: P("intertext", "retells"),
  RESONATES_WITH: P("intertext", "resonates with"),
  DERIVED_FROM: P("intertext", "derived from"),
  COMMENTS_ON: P("intertext", "comments on"),
  CONTAINS_TEXT: P("intertext", "contains"),
  // ── cross-text identity (bridges)
  SAME_AS: P("structural", "same as"),
  INSTANCE_OF: P("structural", "instance of"),
  // ── derived structure
  CO_OCCURS_WITH: P("structural", "appears alongside", { skipByDefault: true }),
};

export const predInfo = (p: string): PredInfo =>
  PREDICATES[p] ?? {
    family: "doctrine",
    label: p.toLowerCase().replace(/_/g, " "),
  };

export const humanPred = (p: string) => predInfo(p).label;

/** Predicates an import leaves out unless they are picked. */
export const DEFAULT_SKIPPED_PREDS = Object.entries(PREDICATES)
  .filter(([, v]) => v.skipByDefault)
  .map(([k]) => k);

/** `mbh:5.186.11`, `up:katha.1.1.1`, `rv:1.1.1` — a verse address, not a node id (`mbh:person/arjuna`). */
export const isLocus = (ref: string) => /^[a-z][a-z0-9-]*:[^/]+$/.test(ref);

/** "mbh:person/arjuna" → { pack: "mbh", kind: "person", slug: "arjuna" } */
export const parseNodeId = (id: string) => {
  const m = /^([^:]+):([^/]+)\/(.+)$/.exec(id);
  return m ? { pack: m[1], kind: m[2], slug: m[3] } : null;
};

/** "mbh:5.186.11" → { corpus: "mbh", path: "5.186", verse: "11", parts: ["5","186","11"] } */
export const parseLocus = (locus: string) => {
  const i = locus.indexOf(":");
  if (i < 0) return null;
  const corpus = locus.slice(0, i);
  const ref = locus.slice(i + 1);
  const parts = ref.split(".");
  return {
    corpus,
    ref,
    parts,
    path: parts.slice(0, -1).join("."),
    verse: parts[parts.length - 1],
  };
};

/** The shared colour of each Viśvarūpa kind (the Canon palette, dark stage). */
export const VV_KIND_COLOR: Record<string, string> = {
  person: "#e6dccb",
  group: "#a8c28f",
  lineage: "#c7a3b8",
  place: "#8fb6c9",
  object: "#9fc7b5",
  concept: "#b4a3e3",
  event: "#d9b47a",
  text: "#c9a45c",
  boon: "#e07a55",
  curse: "#e07a55",
  vow: "#e07a55",
  prophecy: "#e07a55",
  conflict: "#e07a55",
  dilemma: "#d79bb4",
  emotion: "#9db3e8",
  story: "#e0b9a0",
  practice: "#a3d2c8",
  meter: "#a8a08c",
  ascription: "#c9b27a",
  hub: "#e3c584",
};

export const FAMILY_COLOR: Record<PredFamily, string> = {
  speech: "#c3b9a4",
  mention: "#8f8775",
  teaching: "#b4a3e3",
  kinship: "#e6dccb",
  conflict: "#d2643f",
  karma: "#e07a55",
  causal: "#d2643f",
  narrative: "#d9b47a",
  doctrine: "#b4a3e3",
  vedic: "#d4a54b",
  trika: "#9183d0",
  intertext: "#c9a45c",
  structural: "#7e8a92",
};
