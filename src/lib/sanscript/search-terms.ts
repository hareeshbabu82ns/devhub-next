import {
  detectBrahmicScheme,
  detectScheme,
  getSchemeOption,
  safeTransliterate,
} from "./transliteration";

/**
 * Names as people usually type them. English spelling drops what the scripts
 * need (long vowels, ṣ and ś, ṇ and n), so "krishna" cannot be converted by
 * rule: these are looked up, everything else is read as ITRANS.
 */
const COMMON_SPELLINGS: Record<string, string> = {
  arjuna: "arjuna",
  bhagavad: "bhagavad",
  bhagavata: "bhāgavata",
  brahma: "brahmā",
  devi: "devī",
  durga: "durgā",
  ganapati: "gaṇapati",
  ganesh: "gaṇeśa",
  ganesha: "gaṇeśa",
  gita: "gītā",
  hanuman: "hanumān",
  kali: "kālī",
  kartikeya: "kārtikeya",
  krishna: "kṛṣṇa",
  lakshmi: "lakṣmī",
  lalita: "lalitā",
  mahabharata: "mahābhārata",
  narayana: "nārāyaṇa",
  parvati: "pārvatī",
  purana: "purāṇa",
  rama: "rāma",
  ramayana: "rāmāyaṇa",
  saraswati: "sarasvatī",
  shani: "śani",
  shiva: "śiva",
  sita: "sītā",
  siva: "śiva",
  skanda: "skanda",
  stotra: "stotra",
  stotram: "stotra",
  subrahmanya: "subrahmaṇya",
  surya: "sūrya",
  upanishad: "upaniṣad",
  veda: "veda",
  vinayaka: "vināyaka",
  vishnu: "viṣṇu",
};

const PLAIN_LETTERS: Record<string, string> = {
  ā: "a",
  ī: "i",
  ū: "u",
  ṛ: "ri",
  ṝ: "ri",
  ḷ: "l",
  ḹ: "l",
  ṅ: "n",
  ñ: "n",
  ṇ: "n",
  ṭ: "t",
  ḍ: "d",
  ś: "sh",
  ṣ: "sh",
  ḥ: "h",
  ṃ: "m",
  c: "ch",
};

/** "kṛṣṇa" as English text has it: "krishna" */
const toPlainSpelling = (iast: string) =>
  iast.replace(/[āīūṛṝḷḹṅñṇṭḍśṣḥṃc]/g, (letter) => PLAIN_LETTERS[letter]);

/**
 * Capitals are letters of their own in ITRANS ("viShNu"), but "Shiva" and
 * "SHIVA" are only ordinary capitals.
 */
const withoutOrdinaryCapitals = (word: string) =>
  /^[A-Z]?[a-z]*$|^[A-Z]+$/.test(word) ? word.toLowerCase() : word;

const eachWord = (text: string, change: (word: string) => string) =>
  text.split(/\s+/).map(change).join(" ");

/**
 * The query as a dictionary should read it: well-known names in their proper
 * spelling ("Shiva" is śiva, not षिव), ordinary capitals dropped.
 */
export function dictionarySpelling(rawQuery: string): string {
  return eachWord(rawQuery.normalize("NFC").trim(), (word) => {
    const typed = withoutOrdinaryCapitals(word);
    return COMMON_SPELLINGS[typed] ?? typed;
  });
}

function toIast(query: string): string {
  const brahmic = getSchemeOption(detectBrahmicScheme(query))?.scheme;
  if (brahmic) return safeTransliterate(query, brahmic, "iast");
  const roman = getSchemeOption(detectScheme(query))?.scheme;
  if (roman) return safeTransliterate(query.toLowerCase(), roman, "iast");
  return eachWord(query, (word) => {
    const typed = withoutOrdinaryCapitals(word);
    return (
      COMMON_SPELLINGS[typed] ?? safeTransliterate(typed, "itrans", "iast")
    );
  });
}

/**
 * The query followed by the same words in the other scripts, most useful
 * first, so "krishna", "Kṛṣṇa", "कृष्ण" and "కృష్ణ" find the same texts.
 * Meant for case-insensitive matching: variants differing only in case are
 * left out.
 */
export function expandSearchTerms(rawQuery: string, maxTerms = 8): string[] {
  const query = rawQuery.normalize("NFC").trim();
  if (!query) return [];

  const iast = toIast(query);
  const variants = [
    safeTransliterate(iast, "iast", "devanagari"),
    safeTransliterate(iast, "iast", "telugu"),
    iast,
    toPlainSpelling(iast),
    safeTransliterate(iast, "iast", "itrans"),
  ];

  const terms = new Map([[query.toLowerCase(), query]]);
  for (const variant of variants) {
    const term = variant.trim();
    const key = term.toLowerCase();
    // letters the scheme does not know stay Latin inside the other script
    const halfConverted = /[a-z]/i.test(term) && !!detectBrahmicScheme(term);
    if (term.length < 2 || halfConverted || terms.has(key)) continue;
    terms.set(key, term);
  }
  return [...terms.values()].slice(0, maxTerms);
}
