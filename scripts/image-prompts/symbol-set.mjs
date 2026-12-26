/** Symbols, objects, people, animals and places: each without and with a background. */
import { FIRST_MD, MIDJOURNEY_NO, NEGATIVE, NOT_DULL, NO_TEXT, anchor, capital, contents, fence, first, midjourney, writeSet } from "./shared.mjs";
import { SYMBOL_GROUPS } from "./symbols.mjs";

const ITEMS = SYMBOL_GROUPS.flatMap((g) => g.items);

const ALONE =
  "one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow";
const ALONE_PLACE = ALONE.replace(
  "no ground, scenery, halo or cast shadow",
  "only the small piece of ground or water it stands on, cut out cleanly like a model, with no sky, distance or halo",
);
const PLATE = "a landscape 3:2 plate with the subject as the one clear focus in the centre";
const BODY = "classical Indian proportions, modestly draped, each hand well formed, exactly the hands and arms named above and no others";
const PAINTED =
  "a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines";

const STYLES = {
  vivid: {
    file: "visvarupa-symbol-image-prompts",
    gods: "visvarupa-god-image-prompts",
    label: "colourful",
    look: "richly coloured engravings with gold leaf",
    suffix: "",
    alone: `${PAINTED}; ${ALONE}`,
    scene: `${PAINTED}; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); ${PLATE}; museum quality, reverent, timeless`,
    negative: NEGATIVE + NOT_DULL.negative,
    midjourneyNo: MIDJOURNEY_NO + NOT_DULL.midjourney,
    colourField: "colours",
    colour: (item, scene) => (scene ? `${item.colours}; around it, ${item.settingColours}` : item.colours),
    prompt: (subject, style, colours) => `${subject} Colours: ${colours}. Style: ${style}.`,
  },
  gold: {
    file: "visvarupa-symbol-image-prompts-gold-accent",
    gods: "visvarupa-god-image-prompts-gold-accent",
    label: "gold accent",
    look: "gold engravings with one quiet accent colour",
    suffix: "-gold",
    alone: `a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; ${ALONE}`,
    scene: `${first.style}; ${PLATE}`,
    negative: `${NEGATIVE}, rainbow colours, full-colour painting`,
    midjourneyNo: MIDJOURNEY_NO,
    colourField: "accent",
    colour: (item) => item.accent,
    prompt: (subject, style, accent) => `${subject} Style: ${style}. Accent: ${accent}.`,
  },
};

/** The two pictures of one entry. */
function buildPair(s, group, item) {
  const picture = (scene) => {
    const colour = s.colour(item, scene);
    const style = (scene ? s.scene : item.place ? s.alone.replace(ALONE, ALONE_PLACE) : s.alone) + (item.person ? `; ${BODY}` : "");
    const subject = `${capital(item.subject)}.${scene ? ` Setting: ${item.setting}.` : ""}`;
    const body = s.prompt(subject, style, colour);
    // a written sign can't be drawn by a tool that is told to avoid letters
    const negative = item.sign ? s.negative.replace("text, letters, words, numerals, script, calligraphy, ", "") : s.negative;
    const no = item.sign ? s.midjourneyNo.replace("text, letters, ", "") : s.midjourneyNo;
    const [aspect, size] = scene ? ["3:2", "1536x1024"] : ["1:1", "1024x1024"];
    return {
      group: group.id,
      name: item.name,
      devanagari: item.sanskrit,
      file: `symbols/${item.slug}${s.suffix}${scene ? "-scene" : ""}.webp`,
      aspect,
      size,
      style: scene ? "scene" : "alone",
      subject: item.subject,
      setting: scene ? item.setting : null,
      [s.colourField]: colour,
      used_by: "your own choice; no page shows it by itself",
      note: item.note ?? "",
      negative: scene ? negative : `${negative}, ${item.place ? "sky" : "scenery, ground, cast shadow"}`,
      prompt: `${body} ${item.sign ? "No other lettering, watermark or border." : NO_TEXT}`,
      midjourney: midjourney(body, aspect, scene ? no : `${no}, ${item.place ? "sky" : "scenery, shadow"}`),
    };
  };
  return { alone: picture(false), scene: picture(true) };
}

function markdown(key, pairs) {
  const s = STYLES[key];
  const vivid = key === "vivid";
  const out = [];
  const p = (...blocks) => out.push(...blocks.flatMap((b) => [b, ""]));

  p(`# Image prompts for symbols and sacred objects: ${s.label}`);
  p(`Prompts for ${ITEMS.length} things often seen in Hindu tradition, from Om, the trident and palm-leaf manuscripts to sages, temples and
sacred animals, as ${s.look}. Each has two prompts: **without a background**, to place on anything, and
**with a background**, as a finished picture. They are written fresh and do not describe Viśvarūpa's own images, which have
no stated licence.`);
  p("They come in two styles, with the same subjects and settings:");
  p(`| Style | Look | Good for |
| --- | --- | --- |
| ${vivid ? "**Colourful** (this page)" : `[Colourful](${STYLES.vivid.file}.md)`} | Jewel tones with gold leaf | Library tiles, headings and covers |
| ${vivid ? `[Gold accent](${STYLES.gold.file}.md)` : "**Gold accent** (this page)"} | Gold, with one quiet accent colour | Matching [the first set](${FIRST_MD}) |`);
  p(`For the gods themselves, and for a prompt that redraws a picture of your own, see [the gods](${s.gods}.md).`);
  p(`Machine-readable copy: [${s.file}.json](${s.file}.json), with the same
\`assets[]\` fields as the first set${vivid ? " (but \`colours\` in place of \`accent\`)" : ""}, plus \`name\`, \`devanagari\`, \`setting\` and a \`negative\` for
each picture.`);
  p(`All of this is written by a script. To change an entry in both styles at once, edit
[symbols.mjs](../scripts/image-prompts/symbols.mjs) and run \`node scripts/image-prompts/build.mjs\`. Changes made here by hand are
lost the next time it runs.`);

  p("## Contents");
  p(["Using the pictures", "Before you keep an image", "Tool notes"].map((h) => `- [${h}](#${anchor(h)})`).concat(contents(SYMBOL_GROUPS, (g) => g.items)).join("\n"));

  p("## Using the pictures");
  p(`No page shows these by itself; use them where you like. In the library, upload one as an entry's **Thumbnail**, or keep them in
Assets. The file names are only suggestions.`);
  p(`- **Without a background** (1:1): save as PNG or WebP. JPEG can't hold a transparent background.
- **With a background** (3:2): for a library tile, change "a landscape 3:2 plate" to "an upright 4:5 plate" in the Style sentence.
- **Another setting**: replace the Setting sentence${vivid ? ", and the colours after \"around it\" with it" : ""}. The rest of the prompt can stay.`);

  p("## Before you keep an image");
  p(`Check that no lettering has crept in, that hands have five fingers, and that countable details are right: three prongs on the
trident, eight spokes on the wheel, five wicks on the standing lamp. Customs differ between regions, so change a subject sentence to match
your own.`);

  p("## Tool notes");
  p(`The notes in [the first set](${FIRST_MD}#tool-notes) apply here too. In addition:`);
  p(`- **Transparent background**: not every tool or model can make one. If yours can't, the prompt asks for flat mid-grey, which
  suits both light and dark subjects. Remove it afterwards with any background remover, for example *Tools → Remove Background* in
  Preview on a Mac. Midjourney usually needs this step.
- **Exclusions**: each entry in the JSON has its own \`negative\`, and its \`midjourney\` line already holds the matching \`--no\` list.
- **One consistent set**: make one picture first until you like it, then attach it as the style reference for all the others.${
    vivid
      ? `
- **Stronger or softer colour**: add "very bright, festival colours" at the end of the Colours sentence, or change "vivid, saturated
  colour" to "soft, muted colour" in the Style sentence.`
      : ""
  }`);

  for (const group of SYMBOL_GROUPS) {
    p(`## ${group.title}`);
    for (const item of group.items) {
      const { alone, scene } = pairs.get(item);
      const label = (a) => `\`${a.file.replace("symbols/", "")}\` · ${a.aspect} · ${a.size}`;
      p(`### ${item.heading}`);
      p(`**${item.name}** · ${item.sanskrit}`);
      if (item.note) p(item.note);
      p(`Without a background · ${label(alone)}`, fence(alone.prompt));
      p(`With a background · ${label(scene)}`, fence(scene.prompt));
    }
  }
  return out.join("\n").trimEnd() + "\n";
}

export async function writeSymbols() {
  for (const [key, s] of Object.entries(STYLES)) {
    const pairs = new Map(SYMBOL_GROUPS.flatMap((g) => g.items.map((item) => [item, buildPair(s, g, item)])));
    const json = {
      alone_style: s.alone,
      scene_style: s.scene,
      assets: ITEMS.flatMap((item) => [pairs.get(item).alone, pairs.get(item).scene]),
    };
    await writeSet(s.file, json, markdown(key, pairs));
    console.log(`${s.file}: ${pairs.size} entries, ${json.assets.length} pictures`);
  }
}
