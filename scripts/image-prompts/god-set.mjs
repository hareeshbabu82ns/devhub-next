/** The gods: a full-figure plate each, and a medallion where the Canon has a page. */
import { GROUPS } from "./gods.mjs";
import { FIRST_MD, MIDJOURNEY_NO, NEGATIVE, NOT_DULL, NO_TEXT, anchor, capital, contents, fence, first, midjourney, writeSet } from "./shared.mjs";

const GODS = GROUPS.flatMap((g) => g.gods);

/* ------------------------------------------------------------------ */
/* The two styles                                                      */
/* ------------------------------------------------------------------ */

const VIVID =
  "a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless";
const ENAMEL =
  "a circular gold medallion with the portrait in vivid enamel, like fine Indian mīnākārī jewellery: glossy, saturated enamel colour on skin, clothes and flowers, held between fine engraved gold outlines, inside a beaded gold rim; gold sunburst rays behind the head; classical Indian temple-sculpture proportions, a dignified expression; outside the circle fully transparent (or pure black)";

const STYLES = {
  vivid: {
    file: "visvarupa-god-image-prompts",
    symbols: "visvarupa-symbol-image-prompts",
    label: "colourful",
    look: "richly coloured engravings, jewel tones and gold leaf on black",
    plateStyle: VIVID,
    halo: "a golden halo ring of fine rays",
    medallionStyle: ENAMEL,
    negative: NEGATIVE + NOT_DULL.negative,
    midjourneyNo: MIDJOURNEY_NO + NOT_DULL.midjourney,
    plateFile: (slug) => `${slug}.webp`,
    colourField: "colours",
    plateColour: (god) => god.colours.join("; "),
    medallionColour: (god) => [god.colours[0], god.colours[1], god.medallion.colours].filter(Boolean).join("; "),
    medallionSubject: (m) => m.subject,
    hasMedallion: (god) => Boolean(god.medallion),
    prompt: (subject, style, colours) => `${capital(subject)}. Colours: ${colours}. Style: ${style}.`,
    recreate: {
      intro: "Recreate it as a new engraving in the style and colours below.",
      skin: "or a blue, green or dark skin are part of the figure, not mistakes: keep the exact number and the skin colour.",
      symmetry: "even if the style asks for symmetry",
      leave: "the original lighting,",
      colour:
        "keep the figure's own colours from the picture, skin, clothes, flowers, mount and held objects, and make them deep, vivid and glowing, never pale or brownish. If the picture is faded or has no colour, use the figure's traditional colours. Keep the background black, with only thin gold lines on it. If step 5 says gold only, use black, gold and sepia and nothing else.",
      result: '"Colours:" followed by each colour and where it goes. "Style:" followed by all of steps 4 and 5.',
      medallionEnd: "",
      iconEnd: " Gold only, no other colour.",
      iconNote: " Icons stay gold.",
      short: `Colours: the figure's own colours from the picture, made deep, vivid and glowing, on a black background. Style: ${VIVID}.`,
      midjourney: `Colours: the figure's own colours, made deep, vivid and glowing, on a black background. Style: ${VIVID}.`,
    },
  },
  gold: {
    file: "visvarupa-god-image-prompts-gold-accent",
    symbols: "visvarupa-symbol-image-prompts-gold-accent",
    label: "gold accent",
    look: "gilt engravings on obsidian, black and gold with one quiet accent colour",
    plateStyle: first.style,
    halo: "a thin halo ring of fine rays",
    medallionStyle: first.figure_style,
    negative: `${NEGATIVE}, rainbow colours, full-colour painting`,
    midjourneyNo: MIDJOURNEY_NO,
    plateFile: (slug) => `${slug}-gold.webp`,
    colourField: "accent",
    plateColour: (god) => god.accent,
    medallionColour: () => null,
    medallionSubject: (m) => m.goldSubject ?? m.subject,
    hasMedallion: (god) => Boolean(god.medallion && !god.medallion.inFirstSet),
    prompt: (subject, style, accent) => `${capital(subject)}. Style: ${style}.${accent ? ` Accent: ${accent}.` : ""}`,
    recreate: {
      intro: "Recreate it as a new engraving in the style below.",
      skin: "or a blue or dark skin are part of the figure, not mistakes: keep the exact number, and show dark skin as denser hatching.",
      symmetry: "even though the style asks for symmetry",
      leave: "the original colours, lighting,",
      colour:
        "only black, gold and sepia, plus one quiet accent unless step 5 says gold only. Take the accent from the most important colour in the picture, mute it, and use it in one place only.",
      result: '"Style:" followed by all of steps 4 and 5. "Accent:" followed by the one colour and where it goes.',
      medallionEnd: " Gold only, no accent.",
      iconEnd: " Gold only, no accent.",
      iconNote: "",
      short: `Style: ${first.style}. Colours: black, gold and sepia, with one muted accent taken from the picture.`,
      midjourney: `Style: ${first.style}. Accent: one muted colour taken from the picture.`,
    },
  },
};

/* ------------------------------------------------------------------ */
/* Prompts                                                             */
/* ------------------------------------------------------------------ */

function plateStyles(s) {
  const start = `${s.plateStyle}; an upright portrait plate with the deity whole and centred, clear margin above the crown`;
  const end = `${s.halo} behind the head; the lowest fifth quiet and dark`;
  return {
    god: `${start}; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; ${end}`,
    form: `${start}; exactly the form named above, not turned into a human figure; ${end}`,
  };
}

const medallionSlug = (god) => god.medallion?.slug ?? god.slug;

function buildAssets(s) {
  const styles = plateStyles(s);
  const plates = new Map();
  const medallions = new Map();
  for (const group of GROUPS) {
    for (const god of group.gods) {
      const names = { name: god.name, devanagari: god.sanskrit };
      const colour = s.plateColour(god);
      const body = s.prompt(god.subject, god.form ? styles.form : styles.god, colour);
      plates.set(god, {
        group: group.id,
        ...names,
        file: `gods/${s.plateFile(god.slug)}`,
        aspect: "4:5",
        size: "1024x1280",
        style: god.form ? "god_form" : "god",
        subject: god.subject,
        [s.colourField]: colour,
        used_by: "the thumbnail of this god in your library",
        note: god.note ?? "",
        prompt: `${body} ${NO_TEXT}`,
        midjourney: midjourney(body, "4:5", s.midjourneyNo),
      });
      if (!s.hasMedallion(god)) continue;
      const slug = medallionSlug(god);
      const subject = s.medallionSubject(god.medallion);
      const medallionColour = s.medallionColour(god);
      const text = s.prompt(subject, s.medallionStyle, medallionColour);
      medallions.set(god, {
        group: "figure",
        ...names,
        file: `public/assets/canon/figures/${slug}.webp`,
        aspect: "1:1",
        size: "1024x1024",
        style: "medallion",
        subject,
        [s.colourField]: medallionColour,
        used_by: `Canon entity pages of ${slug} (any text)`,
        note: god.medallion.copies ? `save a copy as ${god.medallion.copies.map((c) => `figures/${c}.webp`).join(", ")}` : "",
        prompt: `${text} ${NO_TEXT}`,
        midjourney: midjourney(text, "1:1", s.midjourneyNo),
      });
    }
  }
  return { plates, medallions };
}

/** The prompt to paste together with a picture of your own, for each shape. */
function buildRecreate(s) {
  const r = s.recreate;
  const shapes = {
    god: { label: "God plate (default)", aspect: "4:5", size: "1024x1280", style: s.plateStyle, format: "Upright portrait, 4:5, 1024x1280. Show the whole figure, centred, with a clear margin above the head and the lowest fifth quiet and dark. If the original is wider, bring the companions in closer; do not cut anyone off." },
    bookplate: { label: "Bookplate, for a text or a scene", aspect: "3:2", size: "1536x1024", style: s.plateStyle, format: "Landscape, 3:2, 1536x1024. One focus in the centre, a low horizon, generous black space on both sides." },
    banner: { label: "Page banner", aspect: "2:1", size: "1600x800", style: s.plateStyle, format: "Wide banner, 2:1, 1600x800. Keep the subject in the middle third of the height, so the top and bottom can be cropped, and let the sides fade into black." },
    medallion: { label: "Medallion, for a Canon entity page", aspect: "1:1", size: "1024x1024", style: s.medallionStyle, format: `Square, 1:1, 1024x1024, with the round medallion filling it. Show head and shoulders only; keep the crown, face, hair and the one or two attributes that identify the figure, placed close to the head, and leave out the rest of the body, the mount and the background.${r.medallionEnd}` },
    icon: { label: "Small icon", aspect: "1:1", size: "512x512", style: first.icon_style, format: `Square, 1:1, 512x512. Reduce the picture to its one most telling object, for example the conch, the trident or the lotus, with nothing around it.${r.iconEnd}` },
  };
  const prompt = ({ style, format }) => `I have attached a picture. ${r.intro} Change how it is drawn, not what it shows.

1. LOOK FIRST. Before you draw, list in a few lines what is in the picture: who or what it shows; the pose and the direction it faces; the number of heads, arms and legs; what each hand holds or which gesture it makes (right and left are the figure's own); the crown, hair, ornaments and clothing; the mount, the companions, and anything in the background that carries meaning. If a detail is unclear or cut off, say so and leave it out. Do not guess or add a replacement.

2. KEEP everything on that list, the pose and the overall arrangement. Many arms or heads, an animal head ${r.skin} Keep a figure that is turned to one side turned that way, ${r.symmetry}. Only step 5 may ask you to show less; then keep the parts it names.

3. LEAVE BEHIND ${r.leave} paint or photo texture, frame, lettering, captions, logos, watermark and signature, and any background clutter without meaning.

4. STYLE: ${style}.

5. SHAPE: ${format}

6. COLOUR: ${r.colour}

7. NEVER ADD: text or letters of any script, a watermark, a border, neon, heavy glow, a plastic 3D look, photographic skin, cartoon or anime features, nudity or gore.

8. CHECK the result against your list from step 1. If the number of heads or arms, or anything held in a hand, is different in the parts you show, or if any lettering has appeared, correct it and draw it again. Then tell me in one or two lines what you could not keep.

If you cannot make pictures yourself, do steps 1 to 3 and then give me one finished prompt to paste into an image tool, in this form: one long sentence that describes the subject with every detail from your list. ${r.result} "No lettering, watermark or border."`;
  const same = "The same subject, pose, number of arms and held objects as the";
  return {
    shapes,
    json: {
      use: "attach your picture and paste the prompt for the shape you want",
      prompts: Object.fromEntries(Object.entries(shapes).map(([k, x]) => [k, { label: x.label, aspect: x.aspect, size: x.size, prompt: prompt(x) }])),
      short: `${same} attached picture, redrawn. ${r.short} ${NO_TEXT}`,
      midjourney: midjourney(`${same} source picture. ${r.midjourney}`, "4:5", s.midjourneyNo),
    },
  };
}

/* ------------------------------------------------------------------ */
/* Markdown                                                            */
/* ------------------------------------------------------------------ */

function markdown(key, { plates, medallions }, recreate) {
  const s = STYLES[key];
  const vivid = key === "vivid";
  const out = [];
  const p = (...blocks) => out.push(...blocks.flatMap((b) => [b, ""]));

  p(`# Image prompts for the gods: ${s.label}`);
  p(`Prompts for ${GODS.length} Hindu gods as ${s.look}, plus a prompt that redraws
[a picture of your own](#recreate-your-own-picture) in the same style. They are written from the gods' traditional attributes, not
from Viśvarūpa's images, which have no stated licence.`);
  p(`The gods come in two styles, with the same poses, arms and held objects:`);
  p(`| Style | Look | Good for |
| --- | --- | --- |
| ${vivid ? "**Colourful** (this page)" : "[Colourful](visvarupa-god-image-prompts.md)"} | Each god in their traditional colours, in jewel tones with gold leaf | Library tiles, and gods who should stand out |
| ${vivid ? "[Gold accent](visvarupa-god-image-prompts-gold-accent.md)" : "**Gold accent** (this page)"} | Black and gold, with one quiet accent colour | Matching the plates and banners of [the first set](${FIRST_MD}) |`);
  p(`For tridents, conches, palm-leaf manuscripts, sages, temples and other sacred things, see
[the symbols and sacred objects](${s.symbols}.md).`);
  p(`Machine-readable copy: [${s.file}.json](${s.file}.json), with the same
\`assets[]\` fields as the first set${vivid ? " (but \`colours\` in place of \`accent\`)" : ""}, plus \`name\`, \`devanagari\` and \`recreate\`.`);
  p(`Both pages and their JSON are written by a script. To change a god in both styles at once, edit
[gods.mjs](../scripts/image-prompts/gods.mjs) and run \`node scripts/image-prompts/build.mjs\`. Changes made here by hand
are lost the next time it runs.`);

  p("## Contents");
  p(
    [
      ...["Where the images go", ...(vivid ? ["Colour"] : []), "Before you keep an image", "Tool notes", "Recreate your own picture"].map((h) => `- [${h}](#${anchor(h)})`),
      ...contents(GROUPS, (g) => g.gods),
    ].join("\n"),
  );

  const inFirst = GODS.filter((d) => d.medallion?.inFirstSet).length;
  p("## Where the images go");
  p(`- **Plate** (4:5, one for every god): the whole figure, for the god's tile in your library. Open the god, choose
  *Edit*, and use *Upload* beside **Thumbnail**. The bottom of each plate is kept dark because the tile prints the name there.${vivid ? "" : "\n  The names end in `-gold`, so you can keep both styles in one folder."}
- **Medallion** (1:1, ${medallions.size} of them): a portrait for the god's Canon page, listed under the god where the Canon has such a
  page. Save it in \`public/assets/canon/figures/\` under the name given and release the app; the page then uses it by itself.${
    vivid
      ? ""
      : `
  Medallions for ${inFirst} more of these gods are already in [the first set](${FIRST_MD}#figure-medallions-11), linked from their
  entries.`
  }`);
  p(`A Canon page shows one medallion per god, so both styles use the same medallion names. Choose one style for all of them, or the
pages won't match. The Canon picks a medallion by the last part of the entry's id, in every text: \`veda:person/brahma\` and
\`veda:person/shukra\` are seers who share a god's name, so they will show the god's medallion too.`);

  if (vivid) {
    p("## Colour");
    p(`Every god has a **Colours** sentence with their traditional skin colour, clothes, flowers and mount. Only the figure is in full
colour: the background stays black with thin gold lines, so the pictures still belong with the rest of the Canon. To change
the strength in your image tool:`);
    p(`- **Stronger**: add "very bright, festival colours" at the end of the Colours sentence.
- **Softer**: in the Style sentence, change "vivid, saturated colour" to "soft, muted colour".`);
  }

  p("## Before you keep an image");
  p(`Image tools often miscount arms and swap hands. Check four things against the prompt: the number of heads and arms, what each
hand holds, the mount, and that no lettering has crept in. *Right* and *left* always mean the god's own, so the god's right hand
is on the left side of the picture.`);
  p(`Each prompt follows one common form. Texts, regions and temples differ, most of all for the nine planets, so change the subject
sentence to match the form your own tradition uses.`);

  p("## Tool notes");
  p(`The notes in [the first set](${FIRST_MD}#tool-notes) apply here too. In addition:`);
  p(`- **Exclusions**: use this page's own \`negative\` and \`midjourney\` lines. ${vivid ? "The gold set's negative prompt steers away from full\n  colour." : "The colourful set's lists steer away from sepia."}
- **GPT-image and similar**: paste \`prompt\`. If the tool has no 4:5 size, take its nearest portrait size and crop.
- **One consistent set**: make one god first until you like it, then attach that image as the style reference for all the others.`);

  p("## Recreate your own picture");
  p(`Attach your picture to an assistant that can see and make images, such as ChatGPT or Gemini, and paste this. An assistant that
can see your picture but cannot draw will give you a finished prompt for an image tool instead. ${
    vivid
      ? `For a quieter, mostly gold
picture, use [the gold prompt](${STYLES.gold.file}.md#recreate-your-own-picture).`
      : `To keep the picture's
own colours, use [the colourful prompt](${STYLES.vivid.file}.md#recreate-your-own-picture).`
  }`);
  p(fence(recreate.json.prompts.god.prompt));
  p(`That makes a god plate. For another shape, replace step 5, and for a medallion or an icon step 4 as well.${s.recreate.iconNote}
The JSON has the whole prompt written out for each shape, under \`recreate.prompts\`.`);
  p(
    [
      "| Shape | Step 5, SHAPE | Step 4, STYLE |",
      "| --- | --- | --- |",
      ...Object.entries(recreate.shapes)
        .filter(([k]) => k !== "god")
        .map(([k, x]) => `| ${x.label} | ${x.format} | ${k === "medallion" || k === "icon" ? `the ${k} style below` : "unchanged"} |`),
    ].join("\n"),
  );
  p("Medallion style:", fence(`4. STYLE: ${s.medallionStyle}.`));
  p("Icon style:", fence(`4. STYLE: ${first.icon_style}.`));

  p("### Short version");
  p("For tools that take a picture and a short text:", fence(recreate.json.short));
  p(`- **Midjourney**: open your picture in the editor's *Retexture* and paste the \`recreate.midjourney\` line from the JSON, without
  the \`--ar\` part. If you already have an image in this style, add it as the style reference (\`--sref\`).
- **Flux / SDXL**: image-to-image at about 0.55 to 0.7 denoising, with a line-art ControlNet to hold the pose, and this page's
  \`negative\`. Lower the denoising if arms or attributes change.`);

  p("### Which pictures you can use");
  p(`Use your own photos and drawings, museum images released for reuse, or art you have permission to adapt. Redrawing someone's painting
in another style still makes a copy based on it. Don't use Viśvarūpa's own images: they have no stated licence.`);

  for (const group of GROUPS) {
    p(`## ${group.title}`);
    if (group.intro) p(group.intro);
    for (const god of group.gods) {
      const plate = plates.get(god);
      const medallion = medallions.get(god);
      p(`### ${god.heading}`);
      p(`**${god.name}** · ${god.sanskrit} · plate \`${s.plateFile(god.slug)}\` · ${plate.aspect} · ${plate.size}`);
      p(fence(plate.prompt));
      const file = `${medallionSlug(god)}.webp`;
      if (medallion) {
        const copies = god.medallion.copies?.map((c) => `\`${c}.webp\``).join(", ");
        p(`Medallion \`/assets/canon/figures/${file}\` · ${medallion.aspect} · ${medallion.size}${copies ? ` · save a copy as ${copies}` : ""}`);
        p(fence(medallion.prompt));
      } else if (god.medallion) {
        p(`Medallion: [\`${file}\` in the first set](${FIRST_MD}#${anchor(`/assets/canon/figures/${file}`)}).`);
      } else if (god.note) {
        p(god.note);
      }
    }
  }
  return out.join("\n").trimEnd() + "\n";
}

/* ------------------------------------------------------------------ */

export async function writeGods() {
  for (const [key, s] of Object.entries(STYLES)) {
    const built = buildAssets(s);
    const recreate = buildRecreate(s);
    const styles = plateStyles(s);
    const json = {
      god_style: styles.god,
      god_form_style: styles.form,
      medallion_style: s.medallionStyle,
      negative: s.negative,
      midjourney_no: s.midjourneyNo,
      recreate: recreate.json,
      assets: GODS.flatMap((god) => [built.plates.get(god), built.medallions.get(god)].filter(Boolean)),
    };
    await writeSet(s.file, json, markdown(key, built, recreate));
    console.log(`${s.file}: ${built.plates.size} gods, ${built.medallions.size} medallions`);
  }
}
