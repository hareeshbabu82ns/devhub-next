import { SAMSKRUTHAM_CHANDAS_INFO } from "@/lib/chhanda";
import { convertText } from "./transliteration";

/**
 * Finds the metre (chandas) of a verse from its heavy (G, guru) and light
 * (L, laghu) syllables. Works in the browser, without the Sanskrit service.
 */

export type VerseMetre = {
  /** In Devanagari; empty when the metre has no name here */
  name: string;
  /** Weights of every quarter, e.g. "GGLGGLLGLGG" */
  quarters: string[];
  syllables: number;
};

const LONG = /[AIUFXeEoO]/;
const VOWEL = /[aAiIuUfFxXeEoO]/;

/** One letter per syllable: G for heavy, L for light. */
export function syllableWeights(text: string, script = "SAN"): string {
  const slp1 = (script === "SLP1" ? text : convertText(text, script, "SLP1"))
    // a verse is scanned across its word breaks
    .replace(/[^a-zA-Z]/g, "");
  let weights = "";
  for (let i = 0; i < slp1.length; i++) {
    if (!VOWEL.test(slp1[i])) continue;
    let closing = 0;
    let j = i + 1;
    while (j < slp1.length && !VOWEL.test(slp1[j])) {
      // anusvara and visarga make a syllable heavy by themselves
      closing += slp1[j] === "M" || slp1[j] === "H" ? 2 : 1;
      j++;
    }
    const closed = closing >= 2 || (j === slp1.length && closing > 0);
    weights += LONG.test(slp1[i]) || closed ? "G" : "L";
  }
  return weights;
}

const GANAS: Record<string, string> = {
  य: "LGG",
  र: "GLG",
  त: "GGL",
  न: "LLL",
  भ: "GLL",
  ज: "LGL",
  स: "LLG",
  म: "GGG",
  ल: "L",
  ग: "G",
};

/** Metres with the same pattern in every quarter */
const FIXED = SAMSKRUTHAM_CHANDAS_INFO.flatMap((metre) => {
  const ganas = "ganas" in metre ? metre.ganas : undefined;
  if (!ganas) return [];
  const pattern = [...ganas].map((gana) => GANAS[gana] ?? "").join("");
  return pattern.length === Number(metre.count)
    ? [{ name: metre.name, pattern }]
    : [];
});

/** Metres that may change from quarter to quarter within one family */
const MIXED = [
  { name: "उपजातिः", members: ["इन्द्रवज्रा", "उपेन्द्रवज्रा"] },
  { name: "उपजातिः", members: ["वंशस्थम्", "इन्द्रवंशा"] },
];

/** The last syllable of a quarter counts as heavy or light, as needed */
const fits = (quarter: string, pattern: string) =>
  quarter.length === pattern.length &&
  quarter.slice(0, -1) === pattern.slice(0, -1);

const isShloka = (quarters: string[]) =>
  quarters.length >= 2 &&
  quarters.every((q) => q.length === 8) &&
  // the even quarters close with light, heavy, light
  quarters.every((q, i) => i % 2 === 0 || q.slice(4, 7) === "LGL");

function nameOfQuarters(quarters: string[]): string {
  const fixed = FIXED.find(({ pattern }) =>
    quarters.every((q) => fits(q, pattern)),
  );
  if (fixed) return fixed.name;
  const mixed = MIXED.find(({ members }) =>
    quarters.every((q) =>
      FIXED.some((m) => members.includes(m.name) && fits(q, m.pattern)),
    ),
  );
  if (mixed) return mixed.name;
  return isShloka(quarters) ? "अनुष्टुप्" : "";
}

/** Metres counted in morae: a light syllable is one, a heavy one two */
const MORAIC: Record<string, string> = {
  "30,27": "आर्या",
  "30,30": "गीति",
  "27,27": "उपगीति",
  "27,30": "उद्गीति",
};

const morae = (weights: string) =>
  [...weights.slice(0, -1)].reduce((sum, w) => sum + (w === "G" ? 2 : 1), 2);

/**
 * The metre of a verse given by its lines. A line may hold one quarter, two or
 * the whole verse. Null when the text has no syllables.
 */
export function detectMetre(
  lines: string[],
  script = "SAN",
): VerseMetre | null {
  const weights = lines.map((l) => syllableWeights(l, script)).filter(Boolean);
  if (weights.length === 0) return null;
  const syllables = weights.reduce((sum, w) => sum + w.length, 0);

  for (const perLine of [1, 2, 4]) {
    if (weights.some((w) => w.length % perLine !== 0)) continue;
    const quarters = weights.flatMap((w) => {
      const size = w.length / perLine;
      return Array.from({ length: perLine }, (_, i) =>
        w.slice(i * size, (i + 1) * size),
      );
    });
    const name = nameOfQuarters(quarters);
    if (name) return { name, quarters, syllables };
  }

  if (weights.length === 2) {
    const name = MORAIC[weights.map(morae).join(",")];
    if (name) return { name, quarters: weights, syllables };
  }
  return { name: "", quarters: weights, syllables };
}
