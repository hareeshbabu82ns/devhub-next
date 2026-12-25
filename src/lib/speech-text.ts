/**
 * Turns a markdown answer into plain text a voice can read: no citation
 * markers, link targets, code or formatting symbols.
 */
export const toSpeakable = (markdown: string) =>
  markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    // citations like [3] or [1, 2]
    .replace(/\s*\[\d+(?:\s*[,–-]\s*\d+)*\]/g, "")
    .replace(/^\s{0,3}#{1,6}\s+/gm, "")
    .replace(/^\s*>\s?/gm, "")
    .replace(/^\s*(?:[-*+]|\d+[.)])\s+/gm, "")
    .replace(/^\s*\|?\s*:?-{3,}.*$/gm, "")
    .replace(/\|/g, ", ")
    .replace(/(\*\*|__|\*|_|~~)(.+?)\1/g, "$2")
    .replace(/[ \t]+/g, " ")
    .replace(/ ?\n ?/g, "\n")
    .replace(/\n{2,}/g, "\n")
    .trim();

/**
 * Splits text into short pieces, at sentence ends where possible. Browsers
 * cut off long utterances, and a server voice starts sooner on short input.
 */
export const splitForSpeech = (text: string, max = 240): string[] => {
  const sentences =
    text.match(/[^.!?।॥\n]+(?:[.!?।॥]+|\n|$)/g)?.map((s) => s.trim()) ?? [];
  const pieces: string[] = [];
  let current = "";
  const flush = () => {
    if (current) pieces.push(current);
    current = "";
  };
  for (const sentence of sentences.filter(Boolean)) {
    if (sentence.length > max) {
      flush();
      // too long for one piece: break at commas, then at spaces
      let rest = sentence;
      while (rest.length > max) {
        const window = rest.slice(0, max);
        const cut = Math.max(window.lastIndexOf(", "), window.lastIndexOf(" "));
        const at = cut > max / 3 ? cut + 1 : max;
        pieces.push(rest.slice(0, at).trim());
        rest = rest.slice(at).trim();
      }
      current = rest;
    } else if (current && current.length + sentence.length + 1 > max) {
      flush();
      current = sentence;
    } else {
      current = current ? `${current} ${sentence}` : sentence;
    }
  }
  flush();
  return pieces;
};

/** Language to read a piece in, from the script most of it is written in. */
export const speechLangFor = (text: string, fallback = "en") => {
  const count = (re: RegExp) => text.match(re)?.length ?? 0;
  const devanagari = count(/[ऀ-ॿ]/g);
  const telugu = count(/[ఀ-౿]/g);
  const latin = count(/[A-Za-z]/g);
  if (telugu > latin && telugu >= devanagari) return "te-IN";
  // Sanskrit voices are rare; a Hindi voice reads Devanagari well
  if (devanagari > latin) return "hi-IN";
  return fallback;
};

/** Ends of a phrase worth speaking on its own while someone is typing. */
const PHRASE_END = /[.!?।॥|,;:\n]/;

/**
 * What to speak of a text that is being typed: everything from `spoken`
 * (how much was read before) up to the last finished phrase, or up to the
 * last finished word when `idle` says the typing has paused. Editing what
 * was already read moves on from the edit instead of reading it all again.
 */
export function nextSpokenPart(
  previous: string,
  current: string,
  spoken: number,
  idle = false,
): { text: string; spoken: number } {
  let from = Math.min(spoken, current.length);
  if (!current.startsWith(previous.slice(0, spoken))) {
    // something that was read already has been edited
    const shared = Math.min(previous.length, current.length);
    let head = 0;
    while (head < shared && previous[head] === current[head]) head++;
    let tail = 0;
    while (
      tail < shared - head &&
      previous[previous.length - 1 - tail] === current[current.length - 1 - tail]
    ) {
      tail++;
    }
    const unread = previous.length - spoken;
    // a correction further up: carry on where the reading was. The end was
    // changed or everything was replaced: read from the change onwards.
    // (Sharing only a full stop with the old text is no sign of a correction.)
    const keptRead = current.slice(
      current.length - tail,
      Math.max(current.length - tail, current.length - unread),
    );
    from = /\p{L}/u.test(keptRead) ? current.length - unread : head;
  }
  const rest = current.slice(from);
  let end = 0;
  if (idle) end = rest.length;
  else {
    for (let i = rest.length - 1; i >= 0; i--) {
      if (PHRASE_END.test(rest[i])) {
        end = i + 1;
        break;
      }
    }
  }
  const text = rest.slice(0, end).trim();
  // punctuation alone is not worth a request
  return { text: /[\p{L}\p{N}]/u.test(text) ? text : "", spoken: from + end };
}

const INDIC_LETTER = /[\u0900-\u0963\u0966-\u0DFF]/;

/** Whether any of the text is in an Indian script. */
export const hasIndicScript = (text: string) => INDIC_LETTER.test(text);

/**
 * Leaves out the parts of a verse that have nothing to pronounce: a line, or a
 * part between daṇḍas, that is only a verse number ("१", "1-1") or marks. They
 * should not be recited, and the chanting voice (vagdhenu) fails on them.
 * Text in other scripts, and text that is nothing but a number, stays as it is.
 */
export function dropUnspokenParts(text: string): string {
  if (!hasIndicScript(text) && !/[।॥|]/.test(text)) return text;
  // part, separator, part, separator, …
  const pieces = text.split(/([\n।॥|]+)/);
  let kept = "";
  for (let i = 0; i < pieces.length; i += 2) {
    if (/\p{L}/u.test(pieces[i])) kept += pieces[i] + (pieces[i + 1] ?? "");
  }
  return kept.trim() || text;
}
