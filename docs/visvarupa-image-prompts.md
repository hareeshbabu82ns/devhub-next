# Canon image prompts

Prompts for your own artwork in the Canon's style: gilt engraving on obsidian, with celestial geometry. They are
written fresh. Viśvarūpa's own images have no stated licence, so they are not reused, and these prompts do not
describe their compositions. Each prompt names the file the Canon pages read. Drop a `.webp` there and the page
uses it in place of the drawn SVG engraving (`src/components/features/canon/CanonArt.tsx`).

Machine-readable copy: [visvarupa-image-prompts.json](visvarupa-image-prompts.json), with `assets[]` holding
`file`, `aspect`, `size`, `prompt` and `midjourney`, plus the shared `style`, `negative` and `midjourney_no`.

For 69 Hindu gods, and for a prompt that redraws a picture of your own, there are two styles:
[colourful](visvarupa-god-image-prompts.md), and [gold accent](visvarupa-god-image-prompts-gold-accent.md), which matches this set.
Symbols and sacred objects, such as Om, tridents, palm-leaf manuscripts and sages, come without and with a background, in the same
two styles: [colourful](visvarupa-symbol-image-prompts.md) and [gold accent](visvarupa-symbol-image-prompts-gold-accent.md).
The app's logo and icons, and the pictures outside the Canon, have their own guide:
[colourful](visvarupa-app-image-prompts.md) and [gold accent](visvarupa-app-image-prompts-gold-accent.md).

## The style

| | |
| --- | --- |
| Ground | Pure black `#0b0a08`, deep vignette, lots of empty black. |
| Line | Copperplate engraving: hairline hatching and cross-hatching, no flat fills. |
| Metal | Burnished gold `#c9a45c` → `#e3c584`, sepia shadows, soft warm highlights, no bloom. |
| Geometry | Thin gold rings, meridians, radial rays, small stars, dotted constellations joined by hairlines. |
| Accent | At most one restrained hue per image, the text's own colour (listed per plate). Vermilion `#d2643f` means cause and effect. |
| Composition | Centred and symmetrical, one sacred object or scene as the focus, horizon low, calm. |
| Never | Text or letters, watermark, frame border, neon, plastic 3D, photographic faces, clutter. |

**Shared style suffix** (appended to every plate and banner):

> antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless

**Negative prompt** (for tools that take one, such as Flux or SDXL):

> text, letters, words, numerals, script, calligraphy, watermark, signature, logo, frame border, UI, modern objects, neon, lens flare, heavy glow or bloom, plastic 3D render look, photographic realism, cartoon, anime, malformed hands, fused fingers, distorted faces, nudity, gore, busy cluttered background, rainbow colours, full-colour painting

**Midjourney `--no` list** (already in every `midjourney` line):

> text, letters, watermark, signature, logo, frame, neon, photo, cartoon, anime, plastic, clutter

The two differ because [Midjourney reads each word after `--no` separately](https://docs.midjourney.com/docs/no): excluding
"colours other than gold" would also exclude gold. Neither list names black, gold or the accent, or says "extra limbs", which
would work against gods with four or more arms.

Icons swap the style for:

> a single isolated object rendered as a vintage gold engraving / woodcut illustration, fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading, centred, about 80% of the frame, on a fully transparent background (or flat pure black if transparency is not supported), no ground shadow, crisp edges that read at 48 px

Figure medallions swap it for:

> a circular gold medallion like an ancient coin: a finely engraved relief portrait inside a beaded rim, sunburst ray engraving behind the head, burnished gold (#c9a45c to #e3c584) with sepia hatching, dignified and serene expression, classical Indian temple-sculpture proportions; outside the circle fully transparent (or pure black)

Flat emblems swap it for:

> flat vector line art, thin uniform gold strokes (#c9a45c) on transparent background, astrolabe precision, small gold dots at intersections, a fine tick-mark scale ring, perfectly symmetrical, no shading, no texture

### Tool notes

- **Midjourney v7**: use the `midjourney` line in the JSON (`--ar`, `--style raw`, `--stylize 200`, `--no …`). For one
  consistent set, make the hero first and pass it as `--sref` to the rest.
- **GPT-image / DALL·E**: paste `prompt`; sizes 1536×1024 (3:2), 1024×1024 (1:1), 1792×1024 for the wide ones,
  then crop. Ask for a transparent background for icons and figures.
- **Flux / SDXL**: `prompt` as the positive prompt and `negative` as the negative; CFG 3.5–5; use the listed size
  (snap to multiples of 64). A gold-engraving LoRA helps.
- **Export**: `.webp`, quality about 82. Plates 1536 px wide. Icons 512 px with alpha. On macOS
  `sips -s format webp in.png --out out.webp` needs a recent sips; otherwise `cwebp -q 82 in.png -o out.webp`.

## Site

### `/assets/canon/hero-canon.webp`

21:9 · 2520x1080 · used by: /universe/canon hero (verse is overlaid at the bottom)

```text
A vast armillary sphere of nested gold rings floating in a starfield, its equator a wide ellipse, a small radiant sun-point at the very centre; on the left and right, six small orbs each holding a distinct constellation, joined to the sphere by curving hairline threads; the lower third quiet and dark so Sanskrit text can sit over it. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless. Accent: none, gold only.
```

### `/assets/canon/emblem.webp`

1:1 · 1024x1024 · used by: logo / favicon of the Canon (not yet wired; drop it in for later)

```text
A sacred-geometry emblem: a hexagram of two interlaced triangles inside six overlapping circles (a seed-of-life rosette), enclosed by a double ring with fine tick marks like an astrolabe, four small dots at the cardinal points outside the ring. Style: flat vector line art, thin uniform gold strokes (#c9a45c) on transparent background, astrolabe precision, small gold dots at intersections, a fine tick-mark scale ring, perfectly symmetrical, no shading, no texture.
```

### `/assets/canon/frame-torana.webp`

16:9 · 1920x1080 · used by: reader page header behind the chapter title

```text
A carved stone temple gateway (toraṇa) seen straight on, two richly carved pillars with lotus capitals and a scalloped arch lintel with a central kīrtimukha and hanging bells, all in dark bronze-gold relief; the entire centre of the image is empty pure black so a title can sit inside the arch. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless. Accent: none, gold only.
```

### `/assets/canon/og-canon.webp`

1.91:1 · 1200x630 · used by: social share image (optional)

```text
The armillary sphere of the hero, smaller and centred, with a thin gold ellipse of nine small bookplate rectangles around it like planets on an orbit. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless. Accent: none, gold only.
```

## Banners (2:1)

### `/assets/canon/banner-karma-chains.webp`

2:1 · 1600x800 · used by: /universe/canon/<pack>/chains header

```text
From the left, a single point of light enters a carved eight-spoked wheel of dharma; from the wheel, braided threads of gold flow to the right, branching and rejoining at small endless-knot nodes; phases of the moon and two small planets sit along the threads like waypoints. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless. Accent: a few threads in vermilion (#d2643f) to mark stated cause and effect.
```

### `/assets/canon/banner-atlas.webp`

2:1 · 1600x800 · used by: atlas section (optional header)

```text
A celestial chart: nine small rectangular bookplates arranged on a wide ellipse, inner dotted elliptical rings carrying star-like nodes of three sizes, fine curved threads running from each node to the plates it touches, like a star map of shared ideas. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless. Accent: none, gold only.
```

### `/assets/canon/banner-reader.webp`

2:1 · 1600x800 · used by: reader / study pages (optional)

```text
An open palm-leaf manuscript bundle untied on a low wooden reading stand, a small oil lamp beside it, the leaves' lines rendered as faint gold hatching (no legible script), a ring of fine constellation lines arching above. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless. Accent: none, gold only.
```

### `/assets/canon/banner-importer.webp`

2:1 · 1600x800 · used by: Scraper → Viśvarūpa packs (optional header)

```text
A scribe's table at night: a brass inkpot, a reed pen, a stack of palm-leaf bundles and a small brass astrolabe; threads of light lift from the leaves and join into a constellation above the table. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless. Accent: none, gold only.
```

### `/assets/canon/banner-ask.webp`

2:1 · 1600x800 · used by: Ask AI (optional)

```text
A single oil lamp flame at the centre whose light becomes concentric circles of knowledge, each ring carrying tiny glyph-like stars; two hands in añjali (offering) at the bottom edge, engraved. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless. Accent: none, gold only.
```

### `/assets/canon/banner-universe.webp`

2:1 · 1600x800 · used by: Universe 3D view (optional)

```text
A cosmic lotus opening in a starfield, each petal a thin gold ellipse holding small orbiting nodes, the stem descending into a coiled serpent on a dark ocean. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless. Accent: none, gold only.
```

## Bookplates for the nine Viśvarūpa texts (3:2)

### `/assets/canon/plate-vedas.webp`

3:2 · 1536x1024 · used by: shelf card and /universe/canon/vedas

```text
A Vedic fire altar of stacked bricks in the shape of a falcon with outspread wings, flames rising in a slender column into a ring of seven bright stars (the Seven Sages); a soma pressing stone and two sacrificial ladles in the foreground; dawn light (Uṣas) as fine rays along the horizon. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless. Accent: a touch of saffron (#d4a54b) in the flames.
```

### `/assets/canon/plate-upanishads.webp`

3:2 · 1536x1024 · used by: shelf card and /universe/canon/upanishads

```text
An aśvattha tree drawn upside down with roots in the sky and branches below, and on one branch two identical birds, one eating a fruit and one only watching; a quiet forest hermitage hut and a single lamp beneath; concentric circles centred on the watching bird. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless. Accent: a faint teal (#4fa59b) in the leaves.
```

### `/assets/canon/plate-bhagavad-gita.webp`

3:2 · 1536x1024 · used by: shelf card and /universe/canon/bhagavad-gita

```text
A war chariot standing still between two vast armies at dawn, seen from behind; the charioteer's raised hand with the reins slack, the bowman seated; behind them a colossal radiant ring of a thousand small suns suggesting the cosmic form. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless. Accent: saffron-orange (#e38d34) pennants on the chariot.
```

### `/assets/canon/plate-mahabharata.webp`

3:2 · 1536x1024 · used by: shelf card and /universe/canon/mahabharata

```text
A gaming cloth with an inlaid dice board, two dice mid-roll and a fallen royal crown upon it; beyond, the plain of Kurukṣetra with tiny banners, and a lone warrior lying on a bed of arrows under the stars. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless. Accent: rust-vermilion (#c8693f) silk on the crown.
```

### `/assets/canon/plate-ramayana.webp`

3:2 · 1536x1024 · used by: shelf card and /universe/canon/ramayana

```text
A great bow and a single arrow laid across a causeway of floating stones that crosses a night ocean to an island city of towers; a leaping monkey traced in the sky as a constellation; a small jewel hair-ornament glowing on a stone. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless. Accent: a little forest green (#61a072) in the ocean reflections.
```

### `/assets/canon/plate-kashmiri-shaivism.webp`

3:2 · 1536x1024 · used by: shelf card and /universe/canon/kashmiri-shaivism

```text
A trident with a small hourglass drum tied to its shaft standing before snowy Himalayan peaks; from a single bindu at its centre a vibration spreads as dozens of fine concentric rings and a six-pointed star of two triangles. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless. Accent: a muted violet (#9183d0) in the outer rings.
```

### `/assets/canon/plate-ashtavakra-gita.webp`

3:2 · 1536x1024 · used by: shelf card and /universe/canon/ashtavakra-gita

```text
An empty royal throne on a terrace beside a perfectly still lake that mirrors a full moon; a crooked ascetic's staff leaning on the throne; the moon's reflection framed by a single perfect circle. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless. Accent: pearl-silver (#c5cdd8) on the moon and water.
```

### `/assets/canon/plate-devi-mahatmya.webp`

3:2 · 1536x1024 · used by: shelf card and /universe/canon/devi-mahatmya

```text
A lion seated in profile, and above it a halo of eight divine weapons (discus, conch, trident, sword, bow, arrow, mace, noose) radiating in a perfect circle; fallen buffalo horns on the ground. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless. Accent: kumkuma crimson (#c4534a) in the halo.
```

### `/assets/canon/plate-yoga-sutras.webp`

3:2 · 1536x1024 · used by: shelf card and /universe/canon/yoga-sutras

```text
Eight lotus stepping-stones rising in a spiral toward a perfectly still flame at the top; at the base a many-hooded serpent coiled in calm protection; fine concentric ripples on dark water. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless. Accent: muted lapis blue (#5b82b8) in the water.
```

## Bookplates for works already in your library (3:2)

### `/assets/canon/plate-srimadbhagavatam.webp`

3:2 · 1536x1024 · used by: your own shelves (Sahitya works); same naming as the Canon plates

```text
A flute crossed with a single peacock feather over a cowherd's staff, cows resting by a river under a kadamba tree, a full moon in a ring of dancing stars. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless. Accent: a single restrained accent of peacock blue-green.
```

### `/assets/canon/plate-vishnupuranam.webp`

3:2 · 1536x1024 · used by: your own shelves (Sahitya works); same naming as the Canon plates

```text
The preserver reclining on a coiled many-hooded serpent floating on the cosmic ocean, a lotus rising from his navel with a small four-faced creator inside, all in profile and very small within a vast circle. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless. Accent: a single restrained accent of deep ocean blue.
```

### `/assets/canon/plate-raghuvansham.webp`

3:2 · 1536x1024 · used by: your own shelves (Sahitya works); same naming as the Canon plates

```text
A radiant sun disc with a royal parasol and a fly-whisk beneath it, a line of royal chariots receding along a river toward a walled capital. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless. Accent: a single restrained accent of solar orange.
```

### `/assets/canon/plate-kumarasambhavam.webp`

3:2 · 1536x1024 · used by: your own shelves (Sahitya works); same naming as the Canon plates

```text
A young ascetic woman standing on one foot in snow before a frozen lake, a burnt bow of sugarcane and five flower-arrows smoking at her feet, Himalayan peaks in a crescent. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless. Accent: a single restrained accent of rose pink.
```

### `/assets/canon/plate-meghadutam.webp`

3:2 · 1536x1024 · used by: your own shelves (Sahitya works); same naming as the Canon plates

```text
A single monsoon cloud drifting over mountain ranges and rivers toward a far palace city on a peak, a few cranes flying beside it, rain drawn as fine hairlines. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless. Accent: a single restrained accent of slate blue.
```

### `/assets/canon/plate-shakuntalam.webp`

3:2 · 1536x1024 · used by: your own shelves (Sahitya works); same naming as the Canon plates

```text
A signet ring lying on a lotus leaf beside a young fawn in a forest hermitage, a fish leaping from a stream nearby. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless. Accent: a single restrained accent of soft jade.
```

### `/assets/canon/plate-kiratarjuniyam.webp`

3:2 · 1536x1024 · used by: your own shelves (Sahitya works); same naming as the Canon plates

```text
A wild boar struck by two arrows from opposite sides, a mountain hunter's bow and a warrior's bow facing each other in the frame's corners, pine forest of the high mountains. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless. Accent: a single restrained accent of ember red.
```

### `/assets/canon/plate-shishupalavadham.webp`

3:2 · 1536x1024 · used by: your own shelves (Sahitya works); same naming as the Canon plates

```text
A spinning discus with a flaming rim above a royal assembly hall of pillars, an empty throne overturned. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless. Accent: a single restrained accent of royal purple.
```

### `/assets/canon/plate-naishadhiyacaritam.webp`

3:2 · 1536x1024 · used by: your own shelves (Sahitya works); same naming as the Canon plates

```text
A golden swan carrying a message across a lotus pond to a palace window, moonlight on the water. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless. Accent: none, gold only.
```

### `/assets/canon/plate-pancatantram.webp`

3:2 · 1536x1024 · used by: your own shelves (Sahitya works); same naming as the Canon plates

```text
Five circular roundels arranged like a flower: a lion, two jackals, a crow, a tortoise held on a stick by two geese, and a monkey on a tree; fine borders between them. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless. Accent: a single restrained accent of leaf green.
```

### `/assets/canon/plate-kathasaritsagara.webp`

3:2 · 1536x1024 · used by: your own shelves (Sahitya works); same naming as the Canon plates

```text
An ocean whose waves are made of many small streams flowing together, each stream ending in a tiny scene-roundel; a palm-leaf book floating at the centre. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless. Accent: a single restrained accent of sea teal.
```

### `/assets/canon/plate-natyashastra.webp`

3:2 · 1536x1024 · used by: your own shelves (Sahitya works); same naming as the Canon plates

```text
A dancer's hands in two classical gestures framed by a stage arch, a two-headed drum and small cymbals below, a ring of nine small circles for the nine sentiments. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless. Accent: a single restrained accent of vermilion.
```

### `/assets/canon/plate-ashtadhyayi.webp`

3:2 · 1536x1024 · used by: your own shelves (Sahitya works); same naming as the Canon plates

```text
A small hourglass drum surrounded by fourteen concentric rings of tiny dots like phonetic tables, a scholar's stylus laid across a palm leaf. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless. Accent: none, gold only.
```

### `/assets/canon/plate-shatakatrayam.webp`

3:2 · 1536x1024 · used by: your own shelves (Sahitya works); same naming as the Canon plates

```text
A balance scale, a single lotus and an ascetic's begging bowl arranged on a triangle, three small circles above each. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless. Accent: a single restrained accent of muted crimson.
```

### `/assets/canon/plate-amarushatakam.webp`

3:2 · 1536x1024 · used by: your own shelves (Sahitya works); same naming as the Canon plates

```text
A lamp burning low in a palace window at night, two shadows close together on a curtain, jasmine strings hanging. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless. Accent: a single restrained accent of rose.
```

## Figure medallions (1:1)

The entity page looks for `figures/<last part of the node id>.webp`: `mbh:person/bhishma` reads `bhishma.webp`.
Other figures follow the same pattern; the subject line is all that changes. These medallions are plain gold and go with
the [gold accent](visvarupa-god-image-prompts-gold-accent.md) gods. The [colourful](visvarupa-god-image-prompts.md) set has its
own versions of the ten gods here, under the same file names.

### `/assets/canon/figures/krishna.webp`

1:1 · 1024x1024 · used by: entity pages of krishna (any pack)

```text
Kṛṣṇa, youthful, dark complexion suggested by deeper hatching, a peacock feather in his crown, a flute at his lips, earrings of makara shape. Style: a circular gold medallion like an ancient coin: a finely engraved relief portrait inside a beaded rim, sunburst ray engraving behind the head, burnished gold (#c9a45c to #e3c584) with sepia hatching, dignified and serene expression, classical Indian temple-sculpture proportions; outside the circle fully transparent (or pure black).
```

### `/assets/canon/figures/arjuna.webp`

1:1 · 1024x1024 · used by: entity pages of arjuna (any pack)

```text
Arjuna, a warrior prince with a high crown and a great bow over his shoulder, focused gaze in profile. Style: a circular gold medallion like an ancient coin: a finely engraved relief portrait inside a beaded rim, sunburst ray engraving behind the head, burnished gold (#c9a45c to #e3c584) with sepia hatching, dignified and serene expression, classical Indian temple-sculpture proportions; outside the circle fully transparent (or pure black).
```

### `/assets/canon/figures/bhishma.webp`

1:1 · 1024x1024 · used by: entity pages of bhishma (any pack)

```text
Bhīṣma, an aged warrior with a long white beard and calm eyes, a plain crown, arrows behind his shoulder. Style: a circular gold medallion like an ancient coin: a finely engraved relief portrait inside a beaded rim, sunburst ray engraving behind the head, burnished gold (#c9a45c to #e3c584) with sepia hatching, dignified and serene expression, classical Indian temple-sculpture proportions; outside the circle fully transparent (or pure black).
```

### `/assets/canon/figures/yudhishthira.webp`

1:1 · 1024x1024 · used by: entity pages of yudhishthira (any pack)

```text
Yudhiṣṭhira, a serene king with a simple crown and a hand raised in teaching, a small dharma wheel on his ear-ring. Style: a circular gold medallion like an ancient coin: a finely engraved relief portrait inside a beaded rim, sunburst ray engraving behind the head, burnished gold (#c9a45c to #e3c584) with sepia hatching, dignified and serene expression, classical Indian temple-sculpture proportions; outside the circle fully transparent (or pure black).
```

### `/assets/canon/figures/karna.webp`

1:1 · 1024x1024 · used by: entity pages of karna (any pack)

```text
Karṇa, a proud warrior with radiant sun-shaped earrings and armour that seems to glow, a sun disc behind him. Style: a circular gold medallion like an ancient coin: a finely engraved relief portrait inside a beaded rim, sunburst ray engraving behind the head, burnished gold (#c9a45c to #e3c584) with sepia hatching, dignified and serene expression, classical Indian temple-sculpture proportions; outside the circle fully transparent (or pure black).
```

### `/assets/canon/figures/draupadi.webp`

1:1 · 1024x1024 · used by: entity pages of draupadi (any pack)

```text
Draupadī, a queen with long unbound hair, steady fierce gaze, simple jewellery. Style: a circular gold medallion like an ancient coin: a finely engraved relief portrait inside a beaded rim, sunburst ray engraving behind the head, burnished gold (#c9a45c to #e3c584) with sepia hatching, dignified and serene expression, classical Indian temple-sculpture proportions; outside the circle fully transparent (or pure black).
```

### `/assets/canon/figures/vyasa.webp`

1:1 · 1024x1024 · used by: entity pages of vyasa (any pack)

```text
Vyāsa, a sage with matted locks piled high and a long beard, holding a manuscript bundle. Style: a circular gold medallion like an ancient coin: a finely engraved relief portrait inside a beaded rim, sunburst ray engraving behind the head, burnished gold (#c9a45c to #e3c584) with sepia hatching, dignified and serene expression, classical Indian temple-sculpture proportions; outside the circle fully transparent (or pure black).
```

### `/assets/canon/figures/rama.webp`

1:1 · 1024x1024 · used by: entity pages of rama (any pack)

```text
Rāma, a prince with a tall crown and a bow, gentle smile, lotus-petal eyes. Style: a circular gold medallion like an ancient coin: a finely engraved relief portrait inside a beaded rim, sunburst ray engraving behind the head, burnished gold (#c9a45c to #e3c584) with sepia hatching, dignified and serene expression, classical Indian temple-sculpture proportions; outside the circle fully transparent (or pure black).
```

### `/assets/canon/figures/sita.webp`

1:1 · 1024x1024 · used by: entity pages of sita (any pack)

```text
Sītā, a princess with a jewelled hair-ornament and downcast serene eyes, a lotus in hand. Style: a circular gold medallion like an ancient coin: a finely engraved relief portrait inside a beaded rim, sunburst ray engraving behind the head, burnished gold (#c9a45c to #e3c584) with sepia hatching, dignified and serene expression, classical Indian temple-sculpture proportions; outside the circle fully transparent (or pure black).
```

### `/assets/canon/figures/hanumat.webp`

1:1 · 1024x1024 · used by: entity pages of hanumat (any pack)

```text
Hanumān, a monkey-faced hero with a mace on his shoulder, a crown, devoted expression. Style: a circular gold medallion like an ancient coin: a finely engraved relief portrait inside a beaded rim, sunburst ray engraving behind the head, burnished gold (#c9a45c to #e3c584) with sepia hatching, dignified and serene expression, classical Indian temple-sculpture proportions; outside the circle fully transparent (or pure black).
```

### `/assets/canon/figures/ravana.webp`

1:1 · 1024x1024 · used by: entity pages of ravana (any pack)

```text
Rāvaṇa, a king with ten crowned heads fanned in a semicircle, the central face proud and stern. Style: a circular gold medallion like an ancient coin: a finely engraved relief portrait inside a beaded rim, sunburst ray engraving behind the head, burnished gold (#c9a45c to #e3c584) with sepia hatching, dignified and serene expression, classical Indian temple-sculpture proportions; outside the circle fully transparent (or pure black).
```

### `/assets/canon/figures/valmiki.webp`

1:1 · 1024x1024 · used by: entity pages of valmiki (any pack)

```text
Vālmīki, an ascetic poet emerging from an anthill, eyes closed, a stylus in hand. Style: a circular gold medallion like an ancient coin: a finely engraved relief portrait inside a beaded rim, sunburst ray engraving behind the head, burnished gold (#c9a45c to #e3c584) with sepia hatching, dignified and serene expression, classical Indian temple-sculpture proportions; outside the circle fully transparent (or pure black).
```

### `/assets/canon/figures/shiva.webp`

1:1 · 1024x1024 · used by: entity pages of shiva (any pack)

```text
Śiva, matted locks with a crescent moon and a small stream of the Gaṅgā, a third eye, a serpent around the neck. Style: a circular gold medallion like an ancient coin: a finely engraved relief portrait inside a beaded rim, sunburst ray engraving behind the head, burnished gold (#c9a45c to #e3c584) with sepia hatching, dignified and serene expression, classical Indian temple-sculpture proportions; outside the circle fully transparent (or pure black).
```

### `/assets/canon/figures/devi.webp`

1:1 · 1024x1024 · used by: entity pages of devi (any pack)

```text
The Goddess, a crowned face of fierce calm, a trident and a sword behind her, a lion's mane suggested at the rim. Style: a circular gold medallion like an ancient coin: a finely engraved relief portrait inside a beaded rim, sunburst ray engraving behind the head, burnished gold (#c9a45c to #e3c584) with sepia hatching, dignified and serene expression, classical Indian temple-sculpture proportions; outside the circle fully transparent (or pure black).
```

### `/assets/canon/figures/indra.webp`

1:1 · 1024x1024 · used by: entity pages of indra (any pack)

```text
Indra, a crowned king of the gods holding a thunderbolt, an elephant's trunk at the rim. Style: a circular gold medallion like an ancient coin: a finely engraved relief portrait inside a beaded rim, sunburst ray engraving behind the head, burnished gold (#c9a45c to #e3c584) with sepia hatching, dignified and serene expression, classical Indian temple-sculpture proportions; outside the circle fully transparent (or pure black).
```

### `/assets/canon/figures/agni.webp`

1:1 · 1024x1024 · used by: entity pages of agni (any pack)

```text
Agni, a fire god with flames for hair and two faces, a ladle in hand. Style: a circular gold medallion like an ancient coin: a finely engraved relief portrait inside a beaded rim, sunburst ray engraving behind the head, burnished gold (#c9a45c to #e3c584) with sepia hatching, dignified and serene expression, classical Indian temple-sculpture proportions; outside the circle fully transparent (or pure black).
```

### `/assets/canon/figures/soma.webp`

1:1 · 1024x1024 · used by: entity pages of soma (any pack)

```text
Soma, a moon-faced youth with a crescent on his brow and a cup of pressed juice. Style: a circular gold medallion like an ancient coin: a finely engraved relief portrait inside a beaded rim, sunburst ray engraving behind the head, burnished gold (#c9a45c to #e3c584) with sepia hatching, dignified and serene expression, classical Indian temple-sculpture proportions; outside the circle fully transparent (or pure black).
```

### `/assets/canon/figures/ushas.webp`

1:1 · 1024x1024 · used by: entity pages of ushas (any pack)

```text
Uṣas, the Dawn, a young woman unveiling her face, rays of dawn behind her. Style: a circular gold medallion like an ancient coin: a finely engraved relief portrait inside a beaded rim, sunburst ray engraving behind the head, burnished gold (#c9a45c to #e3c584) with sepia hatching, dignified and serene expression, classical Indian temple-sculpture proportions; outside the circle fully transparent (or pure black).
```

### `/assets/canon/figures/yajnavalkya.webp`

1:1 · 1024x1024 · used by: entity pages of yajnavalkya (any pack)

```text
Yājñavalkya, a sage teacher in mid-dialogue, one hand raised, a shaved head with a tuft. Style: a circular gold medallion like an ancient coin: a finely engraved relief portrait inside a beaded rim, sunburst ray engraving behind the head, burnished gold (#c9a45c to #e3c584) with sepia hatching, dignified and serene expression, classical Indian temple-sculpture proportions; outside the circle fully transparent (or pure black).
```

### `/assets/canon/figures/nachiketas.webp`

1:1 · 1024x1024 · used by: entity pages of nachiketas (any pack)

```text
Naciketas, a boy seeker with folded hands at the threshold, seen beside the stern profile of Yama. Style: a circular gold medallion like an ancient coin: a finely engraved relief portrait inside a beaded rim, sunburst ray engraving behind the head, burnished gold (#c9a45c to #e3c584) with sepia hatching, dignified and serene expression, classical Indian temple-sculpture proportions; outside the circle fully transparent (or pure black).
```

### `/assets/canon/figures/patanjali.webp`

1:1 · 1024x1024 · used by: entity pages of patanjali (any pack)

```text
Patañjali, a sage whose lower body is a coiled serpent and whose head is sheltered by a five-hooded serpent canopy, hands joined. Style: a circular gold medallion like an ancient coin: a finely engraved relief portrait inside a beaded rim, sunburst ray engraving behind the head, burnished gold (#c9a45c to #e3c584) with sepia hatching, dignified and serene expression, classical Indian temple-sculpture proportions; outside the circle fully transparent (or pure black).
```

### `/assets/canon/figures/ashtavakra.webp`

1:1 · 1024x1024 · used by: entity pages of ashtavakra (any pack)

```text
Aṣṭāvakra, a young sage with a radiant calm face, a body bent in eight places suggested at the rim, a staff. Style: a circular gold medallion like an ancient coin: a finely engraved relief portrait inside a beaded rim, sunburst ray engraving behind the head, burnished gold (#c9a45c to #e3c584) with sepia hatching, dignified and serene expression, classical Indian temple-sculpture proportions; outside the circle fully transparent (or pure black).
```

### `/assets/canon/figures/janaka.webp`

1:1 · 1024x1024 · used by: entity pages of janaka (any pack)

```text
Janaka, a philosopher-king with a simple crown, listening, eyes half closed. Style: a circular gold medallion like an ancient coin: a finely engraved relief portrait inside a beaded rim, sunburst ray engraving behind the head, burnished gold (#c9a45c to #e3c584) with sepia hatching, dignified and serene expression, classical Indian temple-sculpture proportions; outside the circle fully transparent (or pure black).
```

### `/assets/canon/figures/abhinavagupta.webp`

1:1 · 1024x1024 · used by: entity pages of abhinavagupta (any pack)

```text
Abhinavagupta, a Kashmiri master seated in teaching, a rosary of rudrākṣa, long hair tied, a vīṇā behind him. Style: a circular gold medallion like an ancient coin: a finely engraved relief portrait inside a beaded rim, sunburst ray engraving behind the head, burnished gold (#c9a45c to #e3c584) with sepia hatching, dignified and serene expression, classical Indian temple-sculpture proportions; outside the circle fully transparent (or pure black).
```

### `/assets/canon/figures/gargi.webp`

1:1 · 1024x1024 · used by: entity pages of gargi (any pack)

```text
Gārgī, a woman philosopher asking a question, hand raised, braided hair. Style: a circular gold medallion like an ancient coin: a finely engraved relief portrait inside a beaded rim, sunburst ray engraving behind the head, burnished gold (#c9a45c to #e3c584) with sepia hatching, dignified and serene expression, classical Indian temple-sculpture proportions; outside the circle fully transparent (or pure black).
```

### `/assets/canon/figures/vishvamitra.webp`

1:1 · 1024x1024 · used by: entity pages of vishvamitra (any pack)

```text
Viśvāmitra, a royal sage with a fierce beard and blazing eyes, a ring of fire behind. Style: a circular gold medallion like an ancient coin: a finely engraved relief portrait inside a beaded rim, sunburst ray engraving behind the head, burnished gold (#c9a45c to #e3c584) with sepia hatching, dignified and serene expression, classical Indian temple-sculpture proportions; outside the circle fully transparent (or pure black).
```

## Kind icons (1:1, transparent)

Non-person entity pages read `icons/<kind>.webp`. Kinds: `person`, `group`, `lineage`, `place`, `event`, `story`, `boon`, `curse`, `vow`, `prophecy`, `conflict`, `concept`, `dilemma`, `emotion`, `practice`, `object`, `text`, `meter`, `hub`, `verse`, `chain`.

### `/assets/canon/icons/person.webp`

1:1 · 512x512 · used by: entity pages for kind 'person' (non-person kinds)

```text
A classical profile bust of a figure with a tied topknot and an earring. Style: a single isolated object rendered as a vintage gold engraving / woodcut illustration, fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading, centred, about 80% of the frame, on a fully transparent background (or flat pure black if transparency is not supported), no ground shadow, crisp edges that read at 48 px.
```

### `/assets/canon/icons/group.webp`

1:1 · 512x512 · used by: entity pages for kind 'group' (non-person kinds)

```text
Three overlapping small banners on poles, each with a different emblem (sun, moon, lotus). Style: a single isolated object rendered as a vintage gold engraving / woodcut illustration, fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading, centred, about 80% of the frame, on a fully transparent background (or flat pure black if transparency is not supported), no ground shadow, crisp edges that read at 48 px.
```

### `/assets/canon/icons/lineage.webp`

1:1 · 512x512 · used by: entity pages for kind 'lineage' (non-person kinds)

```text
A branching family tree growing from a single root, small fruit-like circles at each branch. Style: a single isolated object rendered as a vintage gold engraving / woodcut illustration, fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading, centred, about 80% of the frame, on a fully transparent background (or flat pure black if transparency is not supported), no ground shadow, crisp edges that read at 48 px.
```

### `/assets/canon/icons/place.webp`

1:1 · 512x512 · used by: entity pages for kind 'place' (non-person kinds)

```text
A hill-top temple gateway with a flag, a small river curving below. Style: a single isolated object rendered as a vintage gold engraving / woodcut illustration, fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading, centred, about 80% of the frame, on a fully transparent background (or flat pure black if transparency is not supported), no ground shadow, crisp edges that read at 48 px.
```

### `/assets/canon/icons/event.webp`

1:1 · 512x512 · used by: entity pages for kind 'event' (non-person kinds)

```text
A large kettle-drum (dundubhi) with two sticks crossed above it. Style: a single isolated object rendered as a vintage gold engraving / woodcut illustration, fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading, centred, about 80% of the frame, on a fully transparent background (or flat pure black if transparency is not supported), no ground shadow, crisp edges that read at 48 px.
```

### `/assets/canon/icons/story.webp`

1:1 · 512x512 · used by: entity pages for kind 'story' (non-person kinds)

```text
An open palm-leaf manuscript with its cord loosened, leaves fanned. Style: a single isolated object rendered as a vintage gold engraving / woodcut illustration, fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading, centred, about 80% of the frame, on a fully transparent background (or flat pure black if transparency is not supported), no ground shadow, crisp edges that read at 48 px.
```

### `/assets/canon/icons/boon.webp`

1:1 · 512x512 · used by: entity pages for kind 'boon' (non-person kinds)

```text
An open right hand in the boon-granting gesture holding a lotus bud. Style: a single isolated object rendered as a vintage gold engraving / woodcut illustration, fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading, centred, about 80% of the frame, on a fully transparent background (or flat pure black if transparency is not supported), no ground shadow, crisp edges that read at 48 px.
```

### `/assets/canon/icons/curse.webp`

1:1 · 512x512 · used by: entity pages for kind 'curse' (non-person kinds)

```text
A sage's water pot (kamaṇḍalu) tipped, water pouring out in a jagged lightning-like line. Style: a single isolated object rendered as a vintage gold engraving / woodcut illustration, fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading, centred, about 80% of the frame, on a fully transparent background (or flat pure black if transparency is not supported), no ground shadow, crisp edges that read at 48 px.
```

### `/assets/canon/icons/vow.webp`

1:1 · 512x512 · used by: entity pages for kind 'vow' (non-person kinds)

```text
A sacred thread tied in a knot around a single upright arrow. Style: a single isolated object rendered as a vintage gold engraving / woodcut illustration, fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading, centred, about 80% of the frame, on a fully transparent background (or flat pure black if transparency is not supported), no ground shadow, crisp edges that read at 48 px.
```

### `/assets/canon/icons/prophecy.webp`

1:1 · 512x512 · used by: entity pages for kind 'prophecy' (non-person kinds)

```text
An oil lamp whose smoke rises in a spiral that becomes a small eye. Style: a single isolated object rendered as a vintage gold engraving / woodcut illustration, fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading, centred, about 80% of the frame, on a fully transparent background (or flat pure black if transparency is not supported), no ground shadow, crisp edges that read at 48 px.
```

### `/assets/canon/icons/conflict.webp`

1:1 · 512x512 · used by: entity pages for kind 'conflict' (non-person kinds)

```text
Two crossed swords over a balance scale. Style: a single isolated object rendered as a vintage gold engraving / woodcut illustration, fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading, centred, about 80% of the frame, on a fully transparent background (or flat pure black if transparency is not supported), no ground shadow, crisp edges that read at 48 px.
```

### `/assets/canon/icons/concept.webp`

1:1 · 512x512 · used by: entity pages for kind 'concept' (non-person kinds)

```text
A lotus flower inside a perfect circle. Style: a single isolated object rendered as a vintage gold engraving / woodcut illustration, fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading, centred, about 80% of the frame, on a fully transparent background (or flat pure black if transparency is not supported), no ground shadow, crisp edges that read at 48 px.
```

### `/assets/canon/icons/dilemma.webp`

1:1 · 512x512 · used by: entity pages for kind 'dilemma' (non-person kinds)

```text
A path that forks into two diverging roads in front of a single figure's footprints. Style: a single isolated object rendered as a vintage gold engraving / woodcut illustration, fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading, centred, about 80% of the frame, on a fully transparent background (or flat pure black if transparency is not supported), no ground shadow, crisp edges that read at 48 px.
```

### `/assets/canon/icons/emotion.webp`

1:1 · 512x512 · used by: entity pages for kind 'emotion' (non-person kinds)

```text
A small flame inside an outline of a heart-shaped leaf (aśvattha leaf). Style: a single isolated object rendered as a vintage gold engraving / woodcut illustration, fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading, centred, about 80% of the frame, on a fully transparent background (or flat pure black if transparency is not supported), no ground shadow, crisp edges that read at 48 px.
```

### `/assets/canon/icons/practice.webp`

1:1 · 512x512 · used by: entity pages for kind 'practice' (non-person kinds)

```text
A rudrākṣa rosary coiled around a small seated-meditation silhouette. Style: a single isolated object rendered as a vintage gold engraving / woodcut illustration, fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading, centred, about 80% of the frame, on a fully transparent background (or flat pure black if transparency is not supported), no ground shadow, crisp edges that read at 48 px.
```

### `/assets/canon/icons/object.webp`

1:1 · 512x512 · used by: entity pages for kind 'object' (non-person kinds)

```text
A conch shell and a mace crossed. Style: a single isolated object rendered as a vintage gold engraving / woodcut illustration, fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading, centred, about 80% of the frame, on a fully transparent background (or flat pure black if transparency is not supported), no ground shadow, crisp edges that read at 48 px.
```

### `/assets/canon/icons/text.webp`

1:1 · 512x512 · used by: entity pages for kind 'text' (non-person kinds)

```text
A bundle of palm leaves tied with a cord between two carved wooden covers. Style: a single isolated object rendered as a vintage gold engraving / woodcut illustration, fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading, centred, about 80% of the frame, on a fully transparent background (or flat pure black if transparency is not supported), no ground shadow, crisp edges that read at 48 px.
```

### `/assets/canon/icons/meter.webp`

1:1 · 512x512 · used by: entity pages for kind 'meter' (non-person kinds)

```text
Three parallel strings of a vīṇā vibrating as wave lines. Style: a single isolated object rendered as a vintage gold engraving / woodcut illustration, fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading, centred, about 80% of the frame, on a fully transparent background (or flat pure black if transparency is not supported), no ground shadow, crisp edges that read at 48 px.
```

### `/assets/canon/icons/hub.webp`

1:1 · 512x512 · used by: entity pages for kind 'hub' (non-person kinds)

```text
A stone arch bridge with a small star above its keystone. Style: a single isolated object rendered as a vintage gold engraving / woodcut illustration, fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading, centred, about 80% of the frame, on a fully transparent background (or flat pure black if transparency is not supported), no ground shadow, crisp edges that read at 48 px.
```

### `/assets/canon/icons/verse.webp`

1:1 · 512x512 · used by: entity pages for kind 'verse' (non-person kinds)

```text
A single palm leaf with faint unreadable hatching lines. Style: a single isolated object rendered as a vintage gold engraving / woodcut illustration, fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading, centred, about 80% of the frame, on a fully transparent background (or flat pure black if transparency is not supported), no ground shadow, crisp edges that read at 48 px.
```

### `/assets/canon/icons/chain.webp`

1:1 · 512x512 · used by: entity pages for kind 'chain' (non-person kinds)

```text
Three interlinked rings forming a small chain with one ring glowing. Style: a single isolated object rendered as a vintage gold engraving / woodcut illustration, fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading, centred, about 80% of the frame, on a fully transparent background (or flat pure black if transparency is not supported), no ground shadow, crisp edges that read at 48 px.
```

## Empty and loading states

### `/assets/canon/state-empty.webp`

4:3 · 1200x900 · used by: empty search / nothing imported yet (optional)

```text
An unlit oil lamp on a stone ledge beside a closed palm-leaf bundle, a few stars above. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless. Accent: none, gold only.
```

### `/assets/canon/state-loading.webp`

1:1 · 800x800 · used by: loading (optional)

```text
A small armillary sphere of three rings, drawn very simply, made to rotate as a loading mark. Style: flat vector line art, thin uniform gold strokes (#c9a45c) on transparent background, astrolabe precision, small gold dots at intersections, a fine tick-mark scale ring, perfectly symmetrical, no shading, no texture.
```

### `/assets/canon/state-404.webp`

4:3 · 1200x900 · used by: not-found page (optional)

```text
A broken palm-leaf manuscript cord, leaves scattered on dark ground, one leaf caught by wind. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless. Accent: none, gold only.
```
