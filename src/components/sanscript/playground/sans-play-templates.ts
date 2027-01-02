import { convertTextSmart } from "@/lib/sanscript/transliteration";
import { TransliterationScheme } from "@/types/sanscript";
import { APP_LANGUAGE_OF_SCHEME } from "./graph-tools";

/** Ready-made set-ups: one text that feeds several tools */
export type PlayTemplate = {
  key: string;
  title: string;
  description: string;
  /** In Devanagari; shown in the script the app is used in */
  sample: string;
  tools: { key: string; data?: Record<string, unknown> }[];
};

export const TEMPLATES: PlayTemplate[] = [
  {
    key: "verse",
    title: "Analyse a verse",
    description: "Split the sandhi, parse the sentence and scan the meter",
    sample: "रामो राजमणिः सदा विजयते",
    tools: [{ key: "splitter" }, { key: "parser" }, { key: "meter" }],
  },
  {
    key: "understand",
    title: "Understand a verse",
    description: "Translation and word by word with AI, and the metre",
    sample:
      "धर्मक्षेत्रे कुरुक्षेत्रे समवेता युयुत्सवः । मामकाः पाण्डवाश्चैव किमकुर्वत सञ्जय",
    tools: [
      { key: "ai" },
      { key: "ai", data: { task: "words" } },
      { key: "meter" },
    ],
  },
  {
    key: "meanings",
    title: "Meaning of every word",
    description: "Look up all words of a split at once",
    sample: "तत्परः ज्ञानम् लभते",
    tools: [{ key: "wordMeanings" }],
  },
  {
    key: "word",
    title: "Study a word",
    description: "Grammar and dictionary entries of one word",
    sample: "गच्छति",
    tools: [{ key: "wordTagger" }, { key: "devhubDictionary" }],
  },
  {
    key: "scripts",
    title: "Compare scripts",
    description: "The same text in Devanagari, Telugu and IAST",
    sample: "धर्मक्षेत्रे कुरुक्षेत्रे",
    tools: [
      TransliterationScheme.DEVANAGARI,
      TransliterationScheme.TELUGU,
      TransliterationScheme.IAST,
    ].map((schemeTo) => ({ key: "transliterate", data: { schemeTo } })),
  },
];

export const templateText = (
  template: PlayTemplate,
  scheme: TransliterationScheme,
) =>
  convertTextSmart(template.sample, APP_LANGUAGE_OF_SCHEME[scheme], "SAN");
