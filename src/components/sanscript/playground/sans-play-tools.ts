import {
  AudioLinesIcon,
  BookOpenIcon,
  BracesIcon,
  BrainCircuitIcon,
  DrumIcon,
  LanguagesIcon,
  LibraryIcon,
  MergeIcon,
  ScissorsIcon,
  SplitIcon,
  SproutIcon,
  SquareSplitHorizontalIcon,
  StickyNoteIcon,
  TagIcon,
  TypeIcon,
  type LucideIcon,
} from "lucide-react";
import { TransliterationScheme } from "@/types/sanscript";

export type PlayTool = {
  key: string;
  title: string;
  icon: LucideIcon;
  /** What it is for, in a few words */
  description: string;
  /** Which of the node's schemes follow the script of the text it is given */
  schemes: "both" | "output" | "none";
};

/** One entry per capability of the sanscript-utils service */
export const TOOLS: PlayTool[] = [
  { key: "textInput", description: "Text to feed to one or more tools", title: "Text", icon: TypeIcon, schemes: "none" },
  { key: "parser", description: "How the words of a sentence depend on each other", title: "Sentence Parser", icon: BrainCircuitIcon, schemes: "both" },
  { key: "splitter", description: "Undo sandhi: find the words in a phrase", title: "Sandhi Splitter", icon: SplitIcon, schemes: "both" },
  { key: "splitPairs", description: "Every way to split one word in two", title: "Split Pairs", icon: SquareSplitHorizontalIcon, schemes: "both" },
  { key: "joiner", description: "Join words with sandhi", title: "Sandhi Joiner", icon: MergeIcon, schemes: "both" },
  { key: "wordTagger", description: "Case, number, tense and root of a word", title: "Word Tagger", icon: TagIcon, schemes: "both" },
  { key: "segmenter", description: "Split running text into words", title: "Word Segmenter", icon: ScissorsIcon, schemes: "both" },
  { key: "dhatu", description: "Look up a verbal root", title: "Dhatu", icon: SproutIcon, schemes: "both" },
  { key: "pratyahara", description: "The sounds a pratyahara stands for", title: "Pratyahara", icon: BracesIcon, schemes: "both" },
  { key: "meter", description: "Heavy and light syllables of a verse", title: "Meter", icon: DrumIcon, schemes: "both" },
  { key: "transliterate", description: "Write the text in another script", title: "Transliterate", icon: LanguagesIcon, schemes: "output" },
  { key: "phoneticSearch", description: "Words that sound alike", title: "Phonetic Search", icon: AudioLinesIcon, schemes: "output" },
  { key: "dictionary", description: "Dictionaries of the Sanskrit service", title: "Service Dictionary", icon: BookOpenIcon, schemes: "both" },
  { key: "devhubDictionary", description: "The dictionaries of this app", title: "DevHub Dictionary", icon: LibraryIcon, schemes: "none" },
];

/** A remark on the canvas. It takes no input, so nothing can be sent to it. */
export const NOTE_TOOL: PlayTool = {
  key: "note",
  title: "Note",
  description: "A remark to keep on the canvas",
  icon: StickyNoteIcon,
  schemes: "none",
};

/** Scheme fields for a tool added from the toolbar, in the app's language */
export function toolbarSchemes(tool: PlayTool, scheme: TransliterationScheme) {
  if (tool.schemes === "both") return { schemeFrom: scheme, schemeTo: scheme };
  if (tool.schemes === "output") return { schemeTo: scheme };
  return {};
}
