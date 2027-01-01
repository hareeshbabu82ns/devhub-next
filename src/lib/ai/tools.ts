import { quickLookupWords } from "@/lib/dictionary/lookup-service";
import { dictionarySpelling } from "@/lib/sanscript/search-terms";
import { runGlobalSearch } from "@/lib/global-search";
import { idsWithAudio } from "@/lib/db/audio";
import { PANCHANGAM_PLACE_SELECT_DEFAULT } from "@/lib/constants";
import { getDayPanchangam } from "@/lib/panchangam/actions";

export type AskAction = {
  kind: "play";
  entityId: string;
  title: string;
  subtitle: string;
  href: string;
};

export type AiToolOutput = {
  tools: string[];
  extraContext: string[];
  actions: AskAction[];
};

const WORD = String.raw`["'“”‘’]?([\p{L}\p{M}-]{2,40})["'“”‘’]?`;
/** Nothing follows but where the word comes from: "in Sanskrit", "in the Gita" */
const END = String.raw`(?:\s+(?:in|from)\s.*)?[\s?.!]*$`;

// Only questions about a word. "What does Krishna say about duty?" and "What
// is the best way to meditate?" name words too, but ask something else.
const DICT_PATTERNS = [
  String.raw`\bwhat\s+(?:does|do)\s+(?:the\s+)?(?:word\s+|term\s+)?${WORD}\s+mean\b`,
  String.raw`\b(?:meaning|definition|etymology)\s+of\s+(?:the\s+)?(?:word\s+|term\s+)?${WORD}${END}`,
  String.raw`^\s*(?:please\s+)?(?:define|look\s+up)\s+(?:the\s+)?(?:word\s+|term\s+)?${WORD}${END}`,
  String.raw`\bdictionary\s+(?:entry\s+)?for\s+${WORD}${END}`,
  String.raw`\b(?:sanskrit|telugu)\s+word\s+${WORD}`,
  String.raw`^\s*what\s+is\s+(?:an?\s+|the\s+)?${WORD}${END}`,
].map((source) => new RegExp(source, "iu"));

const PANCHANGAM_PATTERN =
  /\b(panchangam?|tithi|nakshatra|rahu\s*kalam|yamagandam|gulika|ekadashi|pradosh\w*|purnima|amavasya|today(?:'s)?\s+(?:calendar|day|festival))\b/i;

const PLAY_PATTERN =
  /^\s*(?:please\s+)?(?:play|listen\s+to|queue|recite|chant|start\s+playing)\s+(?!(?:a|an|the)?\s*(?:\w+\s+)?(?:role|part)\b)(.{2,80}?)[.?!]*$/i;

const IGNORED_DICT_WORDS = new Set([
  "this",
  "that",
  "it",
  "these",
  "those",
  "for",
  "life",
  "verse",
  "chapter",
  "book",
  "gita",
  "sloka",
  "shloka",
  "text",
  "today",
  "tithi",
  "line",
  "passage",
  "they",
  "there",
  "here",
  "mean",
  "meaning",
  "word",
]);

/** Extracts a single headword to look up if the question asks for a definition. */
export function detectDictionaryTerm(question: string): string | null {
  const trimmed = question.trim();
  for (const pattern of DICT_PATTERNS) {
    const match = trimmed.match(pattern);
    const word = match?.[1]?.trim();
    if (word && !IGNORED_DICT_WORDS.has(word.toLowerCase())) {
      return word;
    }
  }
  return null;
}

/** True when the question asks about today's Panchangam, tithi, or timings. */
export function isPanchangamQuery(question: string): boolean {
  return PANCHANGAM_PATTERN.test(question);
}

/** Extracts an entity title when the user asks to play or queue audio. */
export function detectPlayRequest(question: string): string | null {
  const match = question.trim().match(PLAY_PATTERN);
  const title = match?.[1]?.trim();
  if (!title) return null;
  return title.replace(/^(?:the|some|a)\s+/i, "").trim() || null;
}

const firstLine = (value: string, max = 260) => {
  const clean = value.replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
};

/**
 * Provider-agnostic tool layer for Ask AI: works uniformly across Claude,
 * OpenAI, Gemini, OpenRouter, and local Ollama models without relying on
 * model-specific function-calling schemas.
 */
export async function runAiTools(
  question: string,
  /** The place chosen for the Panchangam, as on the home page */
  place: string = PANCHANGAM_PLACE_SELECT_DEFAULT,
): Promise<AiToolOutput> {
  const tools: string[] = [];
  const extraContext: string[] = [];
  const actions: AskAction[] = [];

  const dictTerm = detectDictionaryTerm(question);
  const wantsPanchangam = isPanchangamQuery(question);
  const playQuery = detectPlayRequest(question);

  const tasks: Promise<void>[] = [];

  if (dictTerm) {
    tasks.push(
      quickLookupWords(dictionarySpelling(dictTerm), 4)
        .then((rows) => {
          if (rows.length === 0) return;
          tools.push("Dictionary");
          const lines = rows.map((row) => {
            const head =
              row.word.find((w) => w.language === "IAST")?.value ??
              row.word[0]?.value ??
              dictTerm;
            const desc =
              row.description.find((d) => d.language === "ENG")?.value ??
              row.description[0]?.value ??
              "";
            return `- [${row.origin}] ${head}: ${firstLine(desc)}`;
          });
          extraContext.push(
            `Dictionary lookup for "${dictTerm}":\n${lines.join("\n")}`,
          );
        })
        .catch(() => {}),
    );
  }

  if (wantsPanchangam) {
    tasks.push(
      getDayPanchangam({ place, date: new Date() })
        .then((res) => {
          const info = res?.consizeInfo;
          if (!info) return;
          tools.push("Panchangam");
          const p = info.day.panchang;
          const festivals = (info.festivals ?? []).map((f) => f.name).join(", ");
          const lines = [
            `Date: ${info.date} (${p.weekday})`,
            `Tithi: ${p.tithiToday.name} (Paksha: ${p.paksha})`,
            `Nakshatra: ${p.nakshatraToday.name}`,
            `Month / Ayana / Ritu: ${info.month} / ${info.ayana} / ${info.ritu}`,
            ...(festivals ? [`Festivals: ${festivals}`] : []),
          ];
          extraContext.push(`Today's Panchangam (${info.place}):\n${lines.join("\n")}`);
        })
        .catch(() => {}),
    );
  }

  if (playQuery) {
    tasks.push(
      runGlobalSearch(playQuery, "IAST")
        .then(async ({ entities }) => {
          if (entities.length === 0) return;
          const playable = await idsWithAudio(entities.map((e) => e.id));
          const hits = entities.filter((e) => playable.has(e.id)).slice(0, 3);
          if (hits.length === 0) {
            extraContext.push(
              `The library has these items for "${playQuery}", but no recordings of them, so they cannot be played:\n${entities
                .slice(0, 3)
                .map((e) => `- ${e.title} (${e.typeLabel})`)
                .join("\n")}`,
            );
            return;
          }
          tools.push("Audio Queue");
          for (const hit of hits) {
            actions.push({
              kind: "play",
              entityId: hit.id,
              title: hit.title,
              subtitle: hit.typeLabel,
              href: hit.readHref ?? hit.href,
            });
          }
          extraContext.push(
            `Matching playable library items for "${playQuery}":\n${hits
              .map((h) => `- ${h.title} (${h.typeLabel})`)
              .join("\n")}`,
          );
        })
        .catch(() => {}),
    );
  }

  await Promise.all(tasks);
  return { tools, extraContext, actions };
}
