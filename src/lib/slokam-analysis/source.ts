import sanscript from "@indic-transliteration/sanscript";
import {
  convertTextSmart,
  detectBrahmicScheme,
  getSchemeOption,
} from "@/lib/sanscript/transliteration";
import { TransliterationScheme } from "@/types/sanscript";
import type { AnalysisLine } from "./types";

const APP_LANGUAGE_OF_SCHEME: Record<TransliterationScheme, string> = {
  DEVANAGARI: "SAN",
  IAST: "IAST",
  ITRANS: "ITRANS",
  SLP1: "SLP1",
  TELUGU: "TEL",
  TAMIL: "TAM",
  KANNADA: "KAN",
};

export type LanguageText = { language: string; value: string };

/**
 * Matches `textInScript` priority in `src/lib/reader.ts` except Telugu is
 * checked last so a verse carrying both Telugu and IAST/SLP1/ITRANS starts
 * directly without asking for Telugu confirmation. Tamil and English are excluded.
 */
const DIRECT_SANSKRIT_ORDER = ["SAN", "IAST", "SLP1", "ITRANS"] as const;

const SANSCRIPT_NAME: Record<string, string> = {
  SAN: "devanagari",
  TEL: "telugu",
  IAST: "iast",
  SLP1: "slp1",
  ITRANS: "itrans",
  TAM: "tamil",
  KAN: "kannada",
};

const SCHEME_OF_APP_LANG: Record<string, TransliterationScheme> =
  Object.fromEntries(
    Object.entries(APP_LANGUAGE_OF_SCHEME).map(([scheme, lang]) => [
      lang,
      scheme as TransliterationScheme,
    ]),
  );

export type SourceGate =
  | {
      status: "ready";
      sourceLanguage: string;
      text: string;
      displayScheme: TransliterationScheme;
    }
  | {
      status: "confirm-telugu";
      sourceLanguage: "TEL";
      text: string;
      displayScheme: TransliterationScheme;
    }
  | {
      status: "unsupported";
      reason: string;
    };

function valueOf(texts: LanguageText[], lang: string): string {
  return (
    texts.find((t) => t.language === lang && t.value.trim())?.value.trim() ?? ""
  );
}

/**
 * Picks the canonical source text for analysis. Never uses lossy Tamil or
 * English translations. When only Telugu text exists, asks for confirmation
 * before feeding it to the Sanskrit splitter.
 */
export function selectCanonicalSource(
  texts: LanguageText[],
  preferredScheme?: TransliterationScheme,
): SourceGate {
  for (const lang of DIRECT_SANSKRIT_ORDER) {
    const val = valueOf(texts, lang);
    if (!val) continue;
    const displayScheme =
      preferredScheme ??
      SCHEME_OF_APP_LANG[lang] ??
      TransliterationScheme.DEVANAGARI;
    return { status: "ready", sourceLanguage: lang, text: val, displayScheme };
  }

  const tel = valueOf(texts, "TEL");
  if (tel) {
    return {
      status: "confirm-telugu",
      sourceLanguage: "TEL",
      text: tel,
      displayScheme: preferredScheme ?? TransliterationScheme.TELUGU,
    };
  }

  const hasTamil = Boolean(valueOf(texts, "TAM"));
  return {
    status: "unsupported",
    reason: hasTamil
      ? "Only Tamil script text is stored for this verse, which loses Sanskrit consonant distinctions. Add Devanagari or IAST text to analyze it."
      : "No Sanskrit source text (Devanagari, IAST, SLP1, ITRANS, or Telugu) is available for this verse.",
  };
}

/**
 * Case-preserving normalised SLP1 key for matching Sanskrit words accurately
 * (keeps `D`/`d`, `T`/`t`, `S`/`s`, `R`/`r`, `A`/`a`, etc.).
 */
export function toNormalizedSlp1(text: string, sourceLanguage = "SAN"): string {
  // Auto-detect Devanagari/Telugu tokens so imported `pc`/`xx` words (always
  // Devanagari) normalize accurately even when sourceLanguage is IAST or TEL.
  const from = /[ऀ-ॿ]/.test(text)
    ? "devanagari"
    : /[ఀ-౿]/.test(text)
      ? "telugu"
      : (SANSCRIPT_NAME[sourceLanguage] ?? "devanagari");
  let slp = text;
  if (from !== "slp1") {
    try {
      slp = sanscript.t(text, from, "slp1");
    } catch {
      slp = text;
    }
  }
  return slp
    .replace(/[।॥|.,;:!?'"`~()[\]{}0-9०-९\-–—\s]/g, "")
    .replace(/M/g, "m")
    .replace(/r$/g, "H")
    .replace(/s$/g, "H")
    .trim();
}

/**
 * Converts a word or phrase to Devanagari for querying DevHub MongoDB
 * dictionaries (avoids SLP1/loose-ITRANS collisions and the Latin meaning fallback).
 */
export function toDevanagariQuery(
  text: string,
  sourceLanguage = "SAN",
): string {
  if (!text.trim()) return "";
  if (sourceLanguage === "SAN" && /[ऀ-ॿ]/.test(text)) return text.trim();
  return convertTextSmart(text.trim(), "SAN", sourceLanguage).trim();
}

/**
 * Writes several words as one. Goes through SLP1 so that a final consonant and
 * a following vowel combine ("तत्" + "अपि" gives "ततपि", not "तत्अपि").
 */
export function writeAsOneWord(text: string, sourceLanguage = "SAN"): string {
  const dev = toDevanagariQuery(text, sourceLanguage);
  if (!/\s/.test(dev)) return dev;
  const slp1 = sanscript.t(dev, "devanagari", "slp1").replace(/\s+/g, "");
  return sanscript.t(slp1, "slp1", "devanagari");
}

/**
 * Converts Sanskrit text into `scheme` for UI display. The script is read from
 * the text itself: a verse kept in Telugu or IAST still has Devanagari words,
 * because imported words and service results always are.
 */
export function toDisplayScript(
  text: string,
  sourceLanguage: string,
  scheme: TransliterationScheme,
): string {
  const targetLang = APP_LANGUAGE_OF_SCHEME[scheme];
  if (!targetLang) return text;
  return convertTextSmart(text, targetLang, sourceLanguage);
}

/**
 * Grammar tags for display. Sanskrit terms such as एकवचनम् follow the display
 * script; English ones such as "nom. sg." stay as they are.
 */
export function displayTags(
  tags: string[],
  scheme: TransliterationScheme,
): string[] {
  return tags.map((tag) =>
    /[\u0900-\u097F]/.test(tag) ? toDisplayScript(tag, "SAN", scheme) : tag,
  );
}

/**
 * Splits a verse into clean pāda/half-verse lines, stripping verse numbers,
 * speaker markdown markers, and daṇḍas while keeping line order intact.
 */
export function splitVerseLines(
  rawText: string,
  sourceLanguage: string,
): AnalysisLine[] {
  const cleaned = rawText
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/\*\*[^*]+\*\*\s*[—–-]\s*/g, "")
    .replace(/॥\s*[०-९0-9][०-९0-9.\-–]*\s*॥/g, "\n")
    .replace(/\|\|\s*[0-9.\-–]*\s*\|\|/g, "\n")
    .replace(/[।॥|]/g, "\n")
    .replace(/\r\n/g, "\n");

  const lines: AnalysisLine[] = [];
  for (const raw of cleaned.split("\n")) {
    const text = raw
      .replace(/[०-९0-9]+\s*$/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (!text) continue;
    lines.push({
      id: `l${lines.length + 1}`,
      text,
      slp1: toNormalizedSlp1(text, sourceLanguage),
    });
  }
  return lines;
}

/** Returns the `TransliterationScheme` matching an app language code. */
export function schemeForAppLanguage(lang: string): TransliterationScheme {
  return SCHEME_OF_APP_LANG[lang] ?? TransliterationScheme.DEVANAGARI;
}

/** Returns the app language code matching a `TransliterationScheme`. */
export function appLanguageForScheme(scheme: TransliterationScheme): string {
  return APP_LANGUAGE_OF_SCHEME[scheme];
}

/** Font class for Sanskrit text shown in `scheme`. */
export function scriptFont(scheme: TransliterationScheme): string | undefined {
  return getSchemeOption(appLanguageForScheme(scheme))?.fontClass;
}

/** Font class for any text, such as a meaning, by the script it is written in. */
export function textFont(text: string): string | undefined {
  return getSchemeOption(detectBrahmicScheme(text))?.fontClass;
}

/**
 * The script Sanskrit is edited in. Tamil leaves out distinctions that could
 * not be read back, so there the text is edited in Devanagari.
 */
export function editScheme(scheme: TransliterationScheme): TransliterationScheme {
  return getSchemeOption(appLanguageForScheme(scheme))?.lossy
    ? TransliterationScheme.DEVANAGARI
    : scheme;
}

/**
 * Sanskrit as typed by the reader, in Devanagari. Letters of an Indian script
 * are recognised; Latin letters are read as the display script when that is a
 * Latin one, and as ITRANS otherwise.
 */
export function typedToDevanagari(
  text: string,
  scheme: TransliterationScheme,
): string {
  const option = getSchemeOption(appLanguageForScheme(scheme));
  const latin = option?.kind === "roman" ? option.value : "ITRANS";
  return convertTextSmart(text.trim(), "SAN", latin).trim();
}
