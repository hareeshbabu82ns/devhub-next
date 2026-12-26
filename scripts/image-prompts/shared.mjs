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
