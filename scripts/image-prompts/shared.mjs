/** What the image prompt sets have in common. */
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const docs = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../docs");

/** The first set, docs/visvarupa-image-prompts.*: the source of the gold and icon styles. */
export const first = JSON.parse(await readFile(path.join(docs, "visvarupa-image-prompts.json"), "utf8"));
export const FIRST_MD = "visvarupa-image-prompts.md";

export const NO_TEXT = "No lettering, watermark or border.";
export const NEGATIVE =
  "text, letters, words, numerals, script, calligraphy, watermark, signature, logo, frame border, UI, modern objects, neon, lens flare, heavy glow or bloom, plastic 3D render look, photographic realism, cartoon, anime, malformed hands, fused fingers, distorted faces, nudity, gore, busy cluttered background";
// Midjourney reads each word after --no on its own, so: single words only, and never one the picture needs
export const MIDJOURNEY_NO = "text, letters, watermark, signature, logo, frame, neon, photo, cartoon, anime, plastic, clutter";
/** Added to both lists in the colourful style. */
export const NOT_DULL = { negative: ", dull, faded, washed out, monochrome, sepia only", midjourney: ", monochrome, sepia" };

/** One thing on a transparent background. */
export const ALONE =
  "one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow";
/** The same, for something that stands on ground or water. */
export const ALONE_PLACE = ALONE.replace(
  "no ground, scenery, halo or cast shadow",
  "only the small piece of ground or water it stands on, cut out cleanly like a model, with no sky, distance or halo",
);
/** The colourful way of drawing. */
export const PAINTED =
  "a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines";
export const HAIRLINES =
  "a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines)";
/** For a written sign: it can't be drawn by a tool that is told to avoid letters. */
export const withSign = (negative, no) => ({
  negative: negative.replace("text, letters, words, numerals, script, calligraphy, ", ""),
  no: no.replace("text, letters, ", ""),
});

export const capital = (s) => s[0].toUpperCase() + s.slice(1);
export const fence = (t) => "```text\n" + t + "\n```";
/** The anchor GitHub gives a heading (plain ASCII headings only). */
export const anchor = (h) => h.toLowerCase().replace(/[^a-z0-9 -]/g, "").replace(/ /g, "-");
export const midjourney = (body, ratio, no) => `${body} --ar ${ratio} --style raw --stylize 200 --no ${no}`;

/** One line per group, with a link to every entry. */
export const contents = (groups, entries) =>
  groups.map((g) => `- ${g.title}: ${entries(g).map((d) => `[${d.heading.replace(/ \(.*/, "")}](#${anchor(d.heading)})`).join(", ")}`);

export async function writeSet(name, json, markdown) {
  await writeFile(path.join(docs, `${name}.json`), JSON.stringify(json, null, 2) + "\n");
  await writeFile(path.join(docs, `${name}.md`), markdown);
}
