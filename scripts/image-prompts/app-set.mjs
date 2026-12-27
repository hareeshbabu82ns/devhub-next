/** The app's own pictures: three ideas for the logo, and one picture for every other place that shows one. */
import { APP_GROUPS, LOGO_IDEAS } from "./app.mjs";
import {
  ALONE, ALONE_PLACE, FIRST_MD, HAIRLINES, MIDJOURNEY_NO, NEGATIVE, NOT_DULL, NO_TEXT, PAINTED, anchor, capital, contents, fence, first, midjourney, withSign, writeSet,
} from "./shared.mjs";

const PICTURES = APP_GROUPS.flatMap((g) => g.items);
const MARK = "a flat, one-colour pictogram: solid pure black (#000000) on a pure white background (#ffffff), bold, even shapes, every opening a clean white gap; front-on; filling about 90% of a square picture; no grey, no shading, no hatching, no outline around the whole; recognisable at 16 pixels";
// No reasons in the prompts themselves: a tool that reads "phone" or "button" may draw one.
// Phones cut the corners off, some of them to a circle, so the subject keeps to the middle.
const TILE =
  "a full square picture whose background runs to all four edges, with no rounded corners, no border and no transparency; the subject well inside the middle 60% of the width and height, with only plain background around it";
const BOLD = "bold, simple shapes, clearly recognisable at 48 pixels";
// transparent pictures land on parchment in the light themes and on black in the dark ones
const BOTH = "a thin, dark sepia outer line (#4a3a22), so the picture stands out on cream and on black alike";

// The empty parts are where the app puts its text; the sides are cut off on narrow screens.
const LAYOUTS = {
  home: "a wide 16:9 picture; the scene fills only the lowest third, with the temple exactly in the middle; the upper two thirds stay plain and almost empty",
  signIn: "an upright 4:5 picture; the main light in the upper middle; the lowest third and the top left corner dark, plain and quiet; nothing important near the sides",
  share: "a wide 1.91:1 picture; the subject whole and clear in the right half; the left half dark, plain and almost empty; nothing important close to the edges",
};

const STYLES = {
  vivid: {
    file: "visvarupa-app-image-prompts",
    gods: "visvarupa-god-image-prompts",
    symbols: "visvarupa-symbol-image-prompts",
    label: "colourful",
    look: "vivid, jewel-coloured engravings with gold leaf",
    suffix: "",
    tile: `fine Indian mīnākārī enamel: ${BOLD}, in vivid, saturated, glossy colour held between thick burnished-gold outlines (#c9a45c to #f0d68a), with only a few broad engraved lines for depth`,
    alone: PAINTED,
    small: `${PAINTED}; ${BOLD}`,
    day: `${PAINTED}; clear, bright morning colours that melt softly into plain, empty parchment (#f1ebdf) at the top and sides, with no dark areas; ${HAIRLINES}, very faint; museum quality, reverent, timeless`,
    night: `${PAINTED}; warm light on the subject so its colours glow; the surroundings in deep, rich colours, fading to black (#0b0a08) at the edges; ${HAIRLINES}; museum quality, reverent, timeless`,
    negative: NEGATIVE + NOT_DULL.negative,
    midjourneyNo: MIDJOURNEY_NO + NOT_DULL.midjourney,
    colourField: "colours",
    colour: (x, tile) => (tile ? `${x.colours}; the background ${x.background}` : x.colours),
    prompt: (subject, style, colours) => `${subject} Colours: ${colours}. Style: ${style}.`,
  },
  gold: {
    file: "visvarupa-app-image-prompts-gold-accent",
    gods: "visvarupa-god-image-prompts-gold-accent",
    symbols: "visvarupa-symbol-image-prompts-gold-accent",
    label: "gold accent",
    look: "gold engravings with one quiet accent colour",
    suffix: "-gold",
    tile: `a struck gold seal: ${BOLD}, in burnished gold (#c9a45c to #e3c584) with sepia shading and only a few broad engraved lines for depth, on obsidian black (#0b0a08) with a faint warm glow behind the subject`,
    alone: "a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading",
    small: `a vintage gold engraving, burnished gold (#c9a45c to #e3c584) with sepia shading and a few broad hatching lines; ${BOLD}`,
    day: "antique copperplate engraving printed in sepia and dark gold ink on pale parchment (#f1ebdf); fine hairline hatching and cross-hatching; linework from deep sepia (#4a3a22) to dark gold (#8e6a24); a very faint overlay of sacred geometry in thin gold hairlines; a calm, symmetrical composition that melts into plain, empty parchment at the top and sides, with no dark areas; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless",
    night: first.style,
    negative: `${NEGATIVE}, rainbow colours, full-colour painting`,
    midjourneyNo: MIDJOURNEY_NO,
    colourField: "accent",
    colour: (x) => x.accent,
    prompt: (subject, style, accent) => `${subject} Style: ${style}. Accent: ${accent}.`,
  },
};

/** The full style sentence for one picture. */
function styleOf(s, item) {
  if (item.kind === "tile") return `${s.tile}; ${TILE}`;
  if (item.kind === "alone" || item.kind === "small") {
    const alone = (item.ground ? ALONE_PLACE : ALONE).replace("a square picture", item.aspect === "1:1" ? "a square picture" : `a landscape ${item.aspect} picture`);
    return `${s[item.kind]}; ${BOTH}; ${alone}`;
  }
  // the share picture has its subject on one side
  const scene = item.layout === "share" ? s[item.kind].replace("symmetrical, centred, calm composition", "calm, balanced composition") : s[item.kind];
  return `${scene}; ${LAYOUTS[item.layout]}`;
}

function buildPicture(s, group, item, extra = {}) {
  const transparent = item.kind === "alone" || item.kind === "small";
  const colour = s.colour(item, item.kind === "tile");
  const body = s.prompt(`${capital(item.subject)}.`, styleOf(s, item), colour);
  let { negative, no } = item.sign ? withSign(s.negative, s.midjourneyNo) : { negative: s.negative, no: s.midjourneyNo };
  if (transparent) {
    negative += item.ground ? ", sky" : ", scenery, ground, cast shadow";
    no += item.ground ? ", sky" : ", scenery, shadow";
  }
  return {
    group,
    file: `app/${item.slug}${s.suffix}.png`,
    aspect: item.aspect,
    size: item.size,
    style: item.kind,
    subject: item.subject,
    [s.colourField]: colour,
    used_by: item.use.replaceAll("`", ""),
    place: item.place,
    note: item.note ?? "",
    negative,
    prompt: `${body} ${item.sign ? "No other lettering, watermark or border." : NO_TEXT}`,
    midjourney: midjourney(body, item.ratio ?? item.aspect, no),
    ...extra,
  };
}

/** Icon, emblem and mark of one logo idea. Excluding "logo" would work against a logo. */
function buildLogo(s, idea) {
  const allowLogo = (p) => ({ ...p, negative: p.negative.replace("logo, ", ""), midjourney: p.midjourney.replace("logo, ", "") });
  const shared = { aspect: "1:1", size: "1024x1024", place: "replaces", colours: idea.colours, background: idea.background, accent: idea.accent };
  const whole = `${idea.shape}; ${idea.around}`;
  const icon = { ...shared, slug: `logo-${idea.slug}-icon`, kind: "tile", subject: whole, use: "browser tab, home-screen icons and launch screens" };
  const emblem = { ...shared, slug: `logo-${idea.slug}-emblem`, kind: "alone", subject: whole, use: "e-mails, and anywhere the logo stands on its own" };
  const subject = idea.shape;
  const body = `${capital(subject)}. Style: ${MARK}.`;
  return {
    icon: allowLogo(buildPicture(s, "logo", icon, { idea: idea.slug })),
    emblem: allowLogo(buildPicture(s, "logo", emblem, { idea: idea.slug })),
    mark: {
      group: "logo",
      file: `app/logo-${idea.slug}-mark.png`,
      aspect: "1:1",
      size: "1024x1024",
      style: "mark",
      subject,
      [s.colourField]: "black on white; the app colours it to match the theme",
      used_by: "side menu, sign-in page and home page (logo.svg)",
      place: "replaces",
      note: "the same file in both styles",
      negative: "text, letters, words, numerals, script, watermark, signature, grey, colour, gradient, shading, hatching, texture, thin lines, shadow, 3D render, photographic realism, scenery",
      prompt: `${body} ${NO_TEXT}`,
      midjourney: midjourney(body, "1:1", "text, letters, watermark, signature, photo, gradient, texture, shadow, scenery"),
      idea: idea.slug,
    },
  };
}

function markdown(key, logos, pictures) {
  const s = STYLES[key];
  const vivid = key === "vivid";
  const count = pictures.size + 3;
  const out = [];
  const p = (...blocks) => out.push(...blocks.flatMap((b) => [b, ""]));
  const name = (a) => `\`${a.file.replace("app/", "")}\` · ${a.aspect} · ${a.size}`;

  p(`# Image prompts for the logo and the app: ${s.label}`);
  p(`Prompts for the DevHub logo and for every other place in the app that shows a picture, as ${s.look}. They
match [the gods](${s.gods}.md) and [the symbols](${s.symbols}.md).`);
  p("They come in two styles, with the same subjects:");
  p(`| Style | Look | Good for |
| --- | --- | --- |
| ${vivid ? "**Colourful** (this page)" : `[Colourful](${STYLES.vivid.file}.md)`} | Jewel tones with gold leaf | A bright icon that stands out on a phone |
| ${vivid ? `[Gold accent](${STYLES.gold.file}.md)` : "**Gold accent** (this page)"} | Gold on black, with one quiet accent colour | Matching the app's black and gold theme and [the Canon](${FIRST_MD}) |`);
  p(`Machine-readable copy: [${s.file}.json](${s.file}.json).`);
  p(`All of this is written by a script. To change an entry in both styles at once, edit
[app.mjs](../scripts/image-prompts/app.mjs) and run \`node scripts/image-prompts/build.mjs\`. Changes made here by hand are
lost the next time it runs.`);

  p("## Contents");
  p(
    ["What to make", "Handing the pictures over", "What each picture becomes", "Tool notes"]
      .map((h) => `- [${h}](#${anchor(h)})`)
      .concat(contents([{ title: "Logo" }], () => LOGO_IDEAS), contents(APP_GROUPS, (g) => g.items))
      .join("\n"),
  );

  p("## What to make");
  p(`1. **Choose one style** for the whole app, this one or the other.
2. **Choose one idea for the logo**: ${LOGO_IDEAS.map((i) => `[${i.heading.toLowerCase()}](#${anchor(i.heading)})`).join(", ")}. Try the icon prompt of each, look at the results very
   small, and keep the one you still recognise.
3. **Make the other two logo files** for that idea, with the icon attached so all three show the same thing.
4. **Make the rest** in any order. Attach a picture you like as the style reference each time.`);
  p(`That is ${count} pictures in all, and you can stop at any point: whatever you don't make stays as it is today. The logo alone is a
good first step.`);

  p("## Handing the pictures over");
  p(`Save them in \`data/app-art/\` in this project. That folder is kept out of git, and the pictures stay at full size there. Then say
which are ready, and Claude can put them in place.`);
  p(`- Use the file names given here, so each picture finds its place. PNG at the largest size your tool offers is best.
- Leave them as they came: don't resize, round the corners, or convert them.
- Don't add the name "DevHub" to any picture. Image tools misspell words, and the app sets the name in its own font.`);

  p("## What each picture becomes");
  p(`"Replaces" means the app shows a picture there now. "New" means the page needs a small change to show one, made when the picture goes
in.`);
  p(
    [
      "| Picture | Where it goes | |",
      "| --- | --- | --- |",
      "| Logo icon | Browser tab, home-screen icons for phones and computers, and the middle of all 88 iPhone and iPad launch screens | Replaces |",
      "| Logo mark | The one-colour logo in the side menu, on the sign-in page and on the home page; also the browser tab at its smallest | Replaces |",
      "| Logo emblem | Sign-in and welcome e-mails, which point to a picture that doesn't exist today | Replaces |",
      ...PICTURES.map((i) => `| [${i.heading}](#${anchor(i.heading)}) | ${capital(i.use)} | ${capital(i.place)} |`),
    ].join("\n"),
  );
  p(`You only make one icon. The other icon sizes, the round and square versions, and the launch screens are all made from it. The slowly
turning mandala stays a drawing made by the app, because image tools can't draw one evenly enough to turn.`);

  p("## Tool notes");
  p(`The notes in [the first set](${FIRST_MD}#tool-notes) apply here too. In addition:`);
  p(`- **Transparent background**: if your tool can't make one, the prompt asks for flat mid-grey. Hand it over like that; it can be
  removed afterwards.
- **Shape**: if your tool doesn't offer the exact shape, take the nearest one that is larger, and leave the cropping for later.
- **Exclusions**: each entry in the JSON has its own \`negative\`, and its \`midjourney\` line already holds the matching \`--no\` list.
  The logo's lists don't exclude logos, unlike those of the other sets.${
    vivid
      ? `
- **Stronger or softer colour**: add "very bright, festival colours" at the end of the Colours sentence, or change "vivid, saturated"
  to "soft, muted" in the Style sentence.`
      : ""
  }`);

  p("## Logo");
  p("Three ideas, each with an icon, an emblem and a mark. Choose one. The icon keeps to the middle of its square because phones cut the\ncorners off, some of them to a circle.");
  for (const idea of LOGO_IDEAS) {
    const { icon, emblem, mark } = logos.get(idea);
    p(`### ${idea.heading}`, idea.intro);
    p(`Icon · ${name(icon)}`, fence(icon.prompt));
    p(`Emblem, without a background · ${name(emblem)}`, fence(emblem.prompt));
    p(`Mark, in one colour · ${name(mark)} · the same in both styles`, fence(mark.prompt));
  }
  for (const group of APP_GROUPS) {
    p(`## ${group.title}`);
    if (group.intro) p(group.intro);
    for (const item of group.items) {
      const picture = pictures.get(item);
      p(`### ${item.heading}`);
      p(`${name(picture)} · for ${item.use}`);
      if (item.note) p(item.note);
      p(fence(picture.prompt));
    }
  }
  return out.join("\n").trimEnd() + "\n";
}

export async function writeApp() {
  for (const [key, s] of Object.entries(STYLES)) {
    const logos = new Map(LOGO_IDEAS.map((idea) => [idea, buildLogo(s, idea)]));
    const pictures = new Map(APP_GROUPS.flatMap((g) => g.items.map((item) => [item, buildPicture(s, g.id, item)])));
    const json = { assets: [...[...logos.values()].flatMap((l) => [l.icon, l.emblem, l.mark]), ...pictures.values()] };
    await writeSet(s.file, json, markdown(key, logos, pictures));
    console.log(`${s.file}: ${LOGO_IDEAS.length} logo ideas, ${pictures.size} other pictures, ${json.assets.length} prompts`);
  }
}
