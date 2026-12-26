# Image prompts for the gods: colourful

Prompts for 69 Hindu gods as richly coloured engravings, jewel tones and gold leaf on black, plus a prompt that redraws
[a picture of your own](#recreate-your-own-picture) in the same style. They are written from the gods' traditional attributes, not
from Viśvarūpa's images, which have no stated licence.

The gods come in two styles, with the same poses, arms and held objects:

| Style | Look | Good for |
| --- | --- | --- |
| **Colourful** (this page) | Each god in their traditional colours, in jewel tones with gold leaf | Library tiles, and gods who should stand out |
| [Gold accent](visvarupa-god-image-prompts-gold-accent.md) | Black and gold, with one quiet accent colour | Matching the plates and banners of [the first set](visvarupa-image-prompts.md) |

For tridents, conches, palm-leaf manuscripts, sages, temples and other sacred things, see
[the symbols and sacred objects](visvarupa-symbol-image-prompts.md).

Machine-readable copy: [visvarupa-god-image-prompts.json](visvarupa-god-image-prompts.json), with the same
`assets[]` fields as the first set (but `colours` in place of `accent`), plus `name`, `devanagari` and `recreate`.

Both pages and their JSON are written by a script. To change a god in both styles at once, edit
[gods.mjs](../scripts/image-prompts/gods.mjs) and run `node scripts/image-prompts/build.mjs`. Changes made here by hand
are lost the next time it runs.

## Contents

- [Where the images go](#where-the-images-go)
- [Colour](#colour)
- [Before you keep an image](#before-you-keep-an-image)
- [Tool notes](#tool-notes)
- [Recreate your own picture](#recreate-your-own-picture)
- The most widely worshipped: [Ganesha](#ganesha), [Shiva](#shiva), [Vishnu](#vishnu), [Brahma](#brahma), [Lakshmi](#lakshmi), [Sarasvati](#sarasvati), [Parvati](#parvati), [Durga](#durga), [Krishna](#krishna), [Rama](#rama), [Hanuman](#hanuman), [Karttikeya](#karttikeya-murugan-skanda), [Surya](#surya)
- Avatāras of Viṣṇu: [Matsya](#matsya), [Kurma](#kurma), [Varaha](#varaha), [Nrisimha](#nrisimha-narasimha), [Vamana](#vamana), [Parashurama](#parashurama), [Balarama](#balarama), [Buddha](#buddha), [Kalki](#kalki)
- Other forms of Viṣṇu: [Venkateshvara](#venkateshvara-balaji), [Jagannatha](#jagannatha-jagannath), [Vitthala](#vitthala-vithoba), [Anantashayana](#anantashayana-padmanabha), [Hayagriva](#hayagriva), [Dhanvantari](#dhanvantari), [Dattatreya](#dattatreya)
- Forms of Śiva: [Nataraja](#nataraja), [Dakshinamurti](#dakshinamurti), [Ardhanarishvara](#ardhanarishvara), [Harihara](#harihara), [Bhairava](#bhairava), [Virabhadra](#virabhadra)
- The Goddess in her many forms: [Kali](#kali), [Lalita](#lalita-tripurasundari), [Annapurna](#annapurna), [Gayatri](#gayatri), [Radha](#radha), [Sita](#sita), [Minakshi](#minakshi-meenakshi), [Manasa](#manasa), [Mariyamman](#mariyamman), [Ganga](#ganga), [Bhudevi](#bhudevi-prithivi)
- Vedic gods and guardians of the directions: [Rudra](#rudra), [Indra](#indra), [Agni](#agni), [Vayu](#vayu), [Varuna](#varuna), [Yama](#yama), [Kubera](#kubera), [Vishvakarman](#vishvakarman), [Ashvins](#ashvins), [Ushas](#ushas), [Kama](#kama)
- The nine planets (navagraha): [Chandra](#chandra-soma), [Mangala](#mangala-mars), [Budha](#budha-mercury), [Brihaspati](#brihaspati-jupiter), [Shukra](#shukra-venus), [Shani](#shani-saturn), [Rahu](#rahu), [Ketu](#ketu)
- Ayyappa and the divine companions: [Ayyappa](#ayyappa), [Garuda](#garuda), [Nandi](#nandi), [Shesha](#shesha)

## Where the images go

- **Plate** (4:5, one for every god): the whole figure, for the god's tile in your library. Open the god, choose
  *Edit*, and use *Upload* beside **Thumbnail**. The bottom of each plate is kept dark because the tile prints the name there.
- **Medallion** (1:1, 37 of them): a portrait for the god's Canon page, listed under the god where the Canon has such a
  page. Save it in `public/assets/canon/figures/` under the name given and release the app; the page then uses it by itself.

A Canon page shows one medallion per god, so both styles use the same medallion names. Choose one style for all of them, or the
pages won't match. The Canon picks a medallion by the last part of the entry's id, in every text: `veda:person/brahma` and
`veda:person/shukra` are seers who share a god's name, so they will show the god's medallion too.

## Colour

Every god has a **Colours** sentence with their traditional skin colour, clothes, flowers and mount. Only the figure is in full
colour: the background stays black with thin gold lines, so the pictures still belong with the rest of the Canon. To change
the strength in your image tool:

- **Stronger**: add "very bright, festival colours" at the end of the Colours sentence.
- **Softer**: in the Style sentence, change "vivid, saturated colour" to "soft, muted colour".

## Before you keep an image

Image tools often miscount arms and swap hands. Check four things against the prompt: the number of heads and arms, what each
hand holds, the mount, and that no lettering has crept in. *Right* and *left* always mean the god's own, so the god's right hand
is on the left side of the picture.

Each prompt follows one common form. Texts, regions and temples differ, most of all for the nine planets, so change the subject
sentence to match the form your own tradition uses.

## Tool notes

The notes in [the first set](visvarupa-image-prompts.md#tool-notes) apply here too. In addition:

- **Exclusions**: use this page's own `negative` and `midjourney` lines. The gold set's negative prompt steers away from full
  colour.
- **GPT-image and similar**: paste `prompt`. If the tool has no 4:5 size, take its nearest portrait size and crop.
- **One consistent set**: make one god first until you like it, then attach that image as the style reference for all the others.

## Recreate your own picture

Attach your picture to an assistant that can see and make images, such as ChatGPT or Gemini, and paste this. An assistant that
can see your picture but cannot draw will give you a finished prompt for an image tool instead. For a quieter, mostly gold
picture, use [the gold prompt](visvarupa-god-image-prompts-gold-accent.md#recreate-your-own-picture).

```text
I have attached a picture. Recreate it as a new engraving in the style and colours below. Change how it is drawn, not what it shows.

1. LOOK FIRST. Before you draw, list in a few lines what is in the picture: who or what it shows; the pose and the direction it faces; the number of heads, arms and legs; what each hand holds or which gesture it makes (right and left are the figure's own); the crown, hair, ornaments and clothing; the mount, the companions, and anything in the background that carries meaning. If a detail is unclear or cut off, say so and leave it out. Do not guess or add a replacement.

2. KEEP everything on that list, the pose and the overall arrangement. Many arms or heads, an animal head or a blue, green or dark skin are part of the figure, not mistakes: keep the exact number and the skin colour. Keep a figure that is turned to one side turned that way, even if the style asks for symmetry. Only step 5 may ask you to show less; then keep the parts it names.

3. LEAVE BEHIND the original lighting, paint or photo texture, frame, lettering, captions, logos, watermark and signature, and any background clutter without meaning.

4. STYLE: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless.

5. SHAPE: Upright portrait, 4:5, 1024x1280. Show the whole figure, centred, with a clear margin above the head and the lowest fifth quiet and dark. If the original is wider, bring the companions in closer; do not cut anyone off.

6. COLOUR: keep the figure's own colours from the picture, skin, clothes, flowers, mount and held objects, and make them deep, vivid and glowing, never pale or brownish. If the picture is faded or has no colour, use the figure's traditional colours. Keep the background black, with only thin gold lines on it. If step 5 says gold only, use black, gold and sepia and nothing else.

7. NEVER ADD: text or letters of any script, a watermark, a border, neon, heavy glow, a plastic 3D look, photographic skin, cartoon or anime features, nudity or gore.

8. CHECK the result against your list from step 1. If the number of heads or arms, or anything held in a hand, is different in the parts you show, or if any lettering has appeared, correct it and draw it again. Then tell me in one or two lines what you could not keep.

If you cannot make pictures yourself, do steps 1 to 3 and then give me one finished prompt to paste into an image tool, in this form: one long sentence that describes the subject with every detail from your list. "Colours:" followed by each colour and where it goes. "Style:" followed by all of steps 4 and 5. "No lettering, watermark or border."
```

That makes a god plate. For another shape, replace step 5, and for a medallion or an icon step 4 as well. Icons stay gold.
The JSON has the whole prompt written out for each shape, under `recreate.prompts`.

| Shape | Step 5, SHAPE | Step 4, STYLE |
| --- | --- | --- |
| Bookplate, for a text or a scene | Landscape, 3:2, 1536x1024. One focus in the centre, a low horizon, generous black space on both sides. | unchanged |
| Page banner | Wide banner, 2:1, 1600x800. Keep the subject in the middle third of the height, so the top and bottom can be cropped, and let the sides fade into black. | unchanged |
| Medallion, for a Canon entity page | Square, 1:1, 1024x1024, with the round medallion filling it. Show head and shoulders only; keep the crown, face, hair and the one or two attributes that identify the figure, placed close to the head, and leave out the rest of the body, the mount and the background. | the medallion style below |
| Small icon | Square, 1:1, 512x512. Reduce the picture to its one most telling object, for example the conch, the trident or the lotus, with nothing around it. Gold only, no other colour. | the icon style below |

Medallion style:

```text
4. STYLE: a circular gold medallion with the portrait in vivid enamel, like fine Indian mīnākārī jewellery: glossy, saturated enamel colour on skin, clothes and flowers, held between fine engraved gold outlines, inside a beaded gold rim; gold sunburst rays behind the head; classical Indian temple-sculpture proportions, a dignified expression; outside the circle fully transparent (or pure black).
```

Icon style:

```text
4. STYLE: a single isolated object rendered as a vintage gold engraving / woodcut illustration, fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading, centred, about 80% of the frame, on a fully transparent background (or flat pure black if transparency is not supported), no ground shadow, crisp edges that read at 48 px.
```

### Short version

For tools that take a picture and a short text:

```text
The same subject, pose, number of arms and held objects as the attached picture, redrawn. Colours: the figure's own colours from the picture, made deep, vivid and glowing, on a black background. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless. No lettering, watermark or border.
```

- **Midjourney**: open your picture in the editor's *Retexture* and paste the `recreate.midjourney` line from the JSON, without
  the `--ar` part. If you already have an image in this style, add it as the style reference (`--sref`).
- **Flux / SDXL**: image-to-image at about 0.55 to 0.7 denoising, with a line-art ControlNet to hold the pose, and this page's
  `negative`. Lower the denoising if arms or attributes change.

### Which pictures you can use

Use your own photos and drawings, museum images released for reuse, or art you have permission to adapt. Redrawing someone's painting
in another style still makes a copy based on it. Don't use Viśvarūpa's own images: they have no stated licence.

## The most widely worshipped

### Ganesha

**Gaṇeśa** · गणेश · plate `ganesha.webp` · 4:5 · 1024x1280

```text
Gaṇeśa (Ganesha), the elephant-headed god, seated at ease on a low lotus throne with one leg folded and the other resting down; a round belly with a serpent tied as a belt, one whole tusk and one broken tusk, a small jewelled crown; four arms: the upper right hand holds an elephant goad, the upper left a noose, the lower right his broken-off tusk, the lower left a bowl of round sweets that the tip of his trunk is touching; a small mouse looks up from beside the throne. Colours: warm coral-pink skin (#f0876a); crimson silk (#c81d2b) edged with saffron (#f58220); a bright pink lotus throne (#f277a8), golden sweets, a red mark on the forehead. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

### Shiva

**Śiva** · शिव · plate `shiva.webp` · 4:5 · 1024x1280

```text
Śiva (Shiva) as the lord of yogis, seated cross-legged on a tiger skin on a ledge of Mount Kailāsa, eyes half closed; matted hair piled high with a thin crescent moon in it and a small stream of the Gaṅgā falling from it, a third eye upright on a brow marked with three lines of ash, a cobra resting around his neck, strings of rudrākṣa beads; two arms, the hands resting one on the other in his lap; beside him a planted trident with a small hourglass drum tied to its shaft; snow peaks behind. Colours: camphor-white skin with a cool blue sheen (#cfe3f7) and a deep blue throat (#2f74c9); an orange and black tiger skin (#f58220); a turquoise stream (#22b8c4), a glowing white crescent, violet-blue shadows (#3a36a8) on the snow peaks. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

Medallion `/assets/canon/figures/shiva.webp` · 1:1 · 1024x1024

```text
Śiva, matted locks with a crescent moon and a small stream of the Gaṅgā, a third eye, a serpent around the neck. Colours: camphor-white skin with a cool blue sheen (#cfe3f7) and a deep blue throat (#2f74c9); an orange and black tiger skin (#f58220); russet hair, a glowing white crescent and a turquoise stream. Style: a circular gold medallion with the portrait in vivid enamel, like fine Indian mīnākārī jewellery: glossy, saturated enamel colour on skin, clothes and flowers, held between fine engraved gold outlines, inside a beaded gold rim; gold sunburst rays behind the head; classical Indian temple-sculpture proportions, a dignified expression; outside the circle fully transparent (or pure black). No lettering, watermark or border.
```

### Vishnu

**Viṣṇu** · विष्णु · plate `vishnu.webp` · 4:5 · 1024x1280

```text
Viṣṇu (Vishnu) the preserver, standing perfectly straight on an open lotus; a tall cylindrical crown, a jewel and a small curl of hair on the chest, a long flower garland reaching the knees, a pleated silk dhoti; four arms: the upper right hand holds a discus with small flames at its rim, the upper left a conch, the lower right an open lotus, the lower left rests on a standing mace; a small winged Garuḍa kneels at one side of the base. Colours: deep sky-blue skin (#2f74c9); bright yellow silk (#f6b91a) with a crimson sash (#c81d2b); a garland of pink, white and green flowers, a pink lotus (#f277a8), Garuḍa with emerald wings (#119a5b). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

Medallion `/assets/canon/figures/vishnu.webp` · 1:1 · 1024x1024

```text
Viṣṇu, a tall cylindrical crown, a calm young face, the Kaustubha jewel at his throat, a discus rising behind one shoulder and a conch behind the other. Colours: deep sky-blue skin (#2f74c9); bright yellow silk (#f6b91a) with a crimson sash (#c81d2b); a garland of pink and white flowers. Style: a circular gold medallion with the portrait in vivid enamel, like fine Indian mīnākārī jewellery: glossy, saturated enamel colour on skin, clothes and flowers, held between fine engraved gold outlines, inside a beaded gold rim; gold sunburst rays behind the head; classical Indian temple-sculpture proportions, a dignified expression; outside the circle fully transparent (or pure black). No lettering, watermark or border.
```

### Brahma

**Brahmā** · ब्रह्मा · plate `brahma.webp` · 4:5 · 1024x1280

```text
Brahmā (Brahma) the creator, seated on a wide open lotus; four crowned and bearded heads facing the four directions, three of them visible, one from the front and two in profile; four arms: the upper right hand holds a sacrificial ladle, the upper left a palm-leaf manuscript with blank leaves, the lower right a string of prayer beads, the lower left a small water pot; a swan rests beside the lotus. Colours: rose-gold skin (#e79a6b) and white beards; scarlet silk (#e0202f); a bright pink lotus (#f277a8) with emerald leaves (#119a5b), a white swan with an orange beak. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

Medallion `/assets/canon/figures/brahma.webp` · 1:1 · 1024x1024

```text
Brahmā the creator, three bearded faces visible, one from the front and two in profile, each with a small crown, a string of prayer beads over the shoulder. Colours: rose-gold skin (#e79a6b) and white beards; scarlet silk (#e0202f). Style: a circular gold medallion with the portrait in vivid enamel, like fine Indian mīnākārī jewellery: glossy, saturated enamel colour on skin, clothes and flowers, held between fine engraved gold outlines, inside a beaded gold rim; gold sunburst rays behind the head; classical Indian temple-sculpture proportions, a dignified expression; outside the circle fully transparent (or pure black). No lettering, watermark or border.
```

### Lakshmi

**Lakṣmī** · लक्ष्मी · plate `lakshmi.webp` · 4:5 · 1024x1280

```text
Lakṣmī (Lakshmi), goddess of fortune, seated cross-legged on a full-blown lotus rising from still water; a jewelled crown, long garland, silk sari with a fine border; four arms: both upper hands hold lotus flowers, the lower right hand is raised with the palm out in reassurance, the lower left is open downward with gold coins falling from it into a bowl; two small elephants, one on each side, pour water over her from round pots. Colours: glowing golden skin (#f0b45c); a rose-red silk sari (#d81b60) with an emerald border (#119a5b); bright pink lotuses (#f277a8), turquoise water (#22b8c4), shining gold coins, white elephants with red cloths. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

### Sarasvati

**Sarasvatī** · सरस्वती · plate `sarasvati.webp` · 4:5 · 1024x1280

```text
Sarasvatī (Saraswati), goddess of learning and speech, seated on a white lotus with a swan at its foot; a slim crown over loose hair, a plain flowing sari; four arms: the two front hands play a long-necked vīṇā laid across her body, the upper right hand holds a string of crystal beads, the upper left a palm-leaf manuscript with blank leaves; a slow river with reeds behind her. Colours: fair, moon-bright skin (#f6dcc4); a white silk sari with a broad peacock-blue and gold border (#0fa3a3); a vīṇā in polished red lacquer (#c81d2b), a white swan with a coral beak, a turquoise river (#22b8c4), lotus petals flushed with pink. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

Medallion `/assets/canon/figures/sarasvati.webp` · 1:1 · 1024x1024

```text
Sarasvatī, a slim crown over loose hair, a serene downward gaze, the carved neck of a vīṇā crossing in front of her shoulder, a swan's head curving up at the rim. Colours: fair, moon-bright skin (#f6dcc4); a white silk sari with a broad peacock-blue and gold border (#0fa3a3); a vīṇā in polished red lacquer, a white swan. Style: a circular gold medallion with the portrait in vivid enamel, like fine Indian mīnākārī jewellery: glossy, saturated enamel colour on skin, clothes and flowers, held between fine engraved gold outlines, inside a beaded gold rim; gold sunburst rays behind the head; classical Indian temple-sculpture proportions, a dignified expression; outside the circle fully transparent (or pure black). No lettering, watermark or border.
```

### Parvati

**Pārvatī** · पार्वती · plate `parvati.webp` · 4:5 · 1024x1280

```text
Pārvatī (Parvati), daughter of the mountain, standing in a gentle three-bend pose on a round lotus base like a Chola bronze; a tall conical crown, a draped silk sari, armlets and a sacred thread; two arms: the right hand raised to chest height and holding one blue water-lily, the left arm hanging loose in a long graceful curve; low snow peaks far behind her. Colours: warm golden skin (#e8a860); an emerald silk sari (#119a5b) with a ruby border (#b3123b); a bright blue water-lily (#3f6fe0), a pink lotus base (#f277a8), violet shadows on the snow peaks. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

Medallion `/assets/canon/figures/parvati.webp` · 1:1 · 1024x1024 · save a copy as `uma.webp`

```text
Pārvatī, a tall conical crown, large calm eyes, a blue water-lily held beside her cheek, a line of snow peaks along the lower rim. Colours: warm golden skin (#e8a860); an emerald silk sari (#119a5b) with a ruby border (#b3123b); a bright blue water-lily. Style: a circular gold medallion with the portrait in vivid enamel, like fine Indian mīnākārī jewellery: glossy, saturated enamel colour on skin, clothes and flowers, held between fine engraved gold outlines, inside a beaded gold rim; gold sunburst rays behind the head; classical Indian temple-sculpture proportions, a dignified expression; outside the circle fully transparent (or pure black). No lettering, watermark or border.
```

### Durga

**Durgā** · दुर्गा · plate `durga.webp` · 4:5 · 1024x1280

```text
Durgā (Durga), the invincible goddess, seated sideways on a walking lion; a high crown, a third eye, a composed and fearless face, a silk sari with a pleated fan; eight arms spread like an open fan: the four right hands hold a trident, a discus, a sword and an arrow, the four left hands hold a conch, a bow, a round shield and a noose; the lion's mane drawn in long curling lines. Colours: radiant golden skin (#efae5a); a scarlet silk sari (#e0202f) with a broad gold border; a tawny lion with a flame-orange mane (#f58220), a royal-blue shield (#2350b8), rubies in the crown. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

Medallion `/assets/canon/figures/devi.webp` · 1:1 · 1024x1024

```text
The Goddess, a crowned face of fierce calm, a trident and a sword behind her, a lion's mane suggested at the rim. Colours: radiant golden skin (#efae5a); a scarlet silk sari (#e0202f) with a broad gold border; a flame-orange lion's mane along the rim. Style: a circular gold medallion with the portrait in vivid enamel, like fine Indian mīnākārī jewellery: glossy, saturated enamel colour on skin, clothes and flowers, held between fine engraved gold outlines, inside a beaded gold rim; gold sunburst rays behind the head; classical Indian temple-sculpture proportions, a dignified expression; outside the circle fully transparent (or pure black). No lettering, watermark or border.
```

### Krishna

**Kṛṣṇa** · कृष्ण · plate `krishna.webp` · 4:5 · 1024x1280

```text
Kṛṣṇa (Krishna) the young cowherd, standing with ankles crossed under a flowering kadamba tree; a peacock feather in his tied-up hair, a garland of forest flowers, a pleated dhoti; two arms, both hands holding a bamboo flute to his lips; a cow and her calf stand close beside him and listen. Colours: deep blue skin (#2560c0); bright yellow silk (#f6b91a) with a crimson sash (#c81d2b); an iridescent peacock feather in blue, green and violet (#0fa3a3, #7b3fc4), a garland of many-coloured flowers, golden kadamba blossom among emerald leaves (#119a5b), a white cow. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

Medallion `/assets/canon/figures/krishna.webp` · 1:1 · 1024x1024

```text
Kṛṣṇa, youthful, a peacock feather in his crown, a flute at his lips, earrings of makara shape. Colours: deep blue skin (#2560c0); bright yellow silk (#f6b91a) with a crimson sash (#c81d2b); an iridescent peacock feather in blue, green and violet. Style: a circular gold medallion with the portrait in vivid enamel, like fine Indian mīnākārī jewellery: glossy, saturated enamel colour on skin, clothes and flowers, held between fine engraved gold outlines, inside a beaded gold rim; gold sunburst rays behind the head; classical Indian temple-sculpture proportions, a dignified expression; outside the circle fully transparent (or pure black). No lettering, watermark or border.
```

### Rama

**Rāma** · राम · plate `rama.webp` · 4:5 · 1024x1280

```text
Rāma (Rama), prince of Ayodhyā, standing upright on a lotus base; a tall crown, a quiver behind the shoulder, a long pleated dhoti and a narrow scarf; two arms: the left hand holds a great bow as tall as he is, the right hand holds a single arrow pointing down; a level gaze and a slight smile. Colours: dusky blue skin (#3b8fc5); a saffron-yellow silk dhoti (#f6a81a) and an emerald scarf (#119a5b); a bow banded in red and gold, a pink lotus base (#f277a8). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

Medallion `/assets/canon/figures/rama.webp` · 1:1 · 1024x1024

```text
Rāma, a prince with a tall crown and a bow, gentle smile, lotus-petal eyes. Colours: dusky blue skin (#3b8fc5); a saffron-yellow silk dhoti (#f6a81a) and an emerald scarf (#119a5b); a bow banded in red and gold. Style: a circular gold medallion with the portrait in vivid enamel, like fine Indian mīnākārī jewellery: glossy, saturated enamel colour on skin, clothes and flowers, held between fine engraved gold outlines, inside a beaded gold rim; gold sunburst rays behind the head; classical Indian temple-sculpture proportions, a dignified expression; outside the circle fully transparent (or pure black). No lettering, watermark or border.
```

### Hanuman

**Hanumān** · हनुमान् · plate `hanuman.webp` · 4:5 · 1024x1280

```text
Hanumān (Hanuman), the monkey hero, kneeling on one knee; a monkey's face with a crown and round earrings, a powerful body in a short pleated dhoti, a sacred thread; two arms, the palms pressed together before his heart; his mace lies on the ground beside him and his long tail curves up behind him into a wide ring; far behind, one small mountain covered in herbs. Colours: bright sindoor-orange skin (#f2641c); a crimson dhoti (#c81d2b) with an emerald border (#119a5b); a fresh green mountain of herbs (#3fae49), a polished golden mace. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

Medallion `/assets/canon/figures/hanumat.webp` · 1:1 · 1024x1024

```text
Hanumān, a monkey-faced hero with a mace on his shoulder, a crown, devoted expression. Colours: bright sindoor-orange skin (#f2641c); a crimson dhoti (#c81d2b) with an emerald border (#119a5b). Style: a circular gold medallion with the portrait in vivid enamel, like fine Indian mīnākārī jewellery: glossy, saturated enamel colour on skin, clothes and flowers, held between fine engraved gold outlines, inside a beaded gold rim; gold sunburst rays behind the head; classical Indian temple-sculpture proportions, a dignified expression; outside the circle fully transparent (or pure black). No lettering, watermark or border.
```

### Karttikeya (Murugan, Skanda)

**Kārttikeya** · कार्त्तिकेय · plate `karttikeya.webp` · 4:5 · 1024x1280

```text
Kārttikeya (Murugan, Skanda), the youthful commander of the gods, one-faced, standing before his peacock, whose opened tail makes a wide halo behind him; a jewelled crown, a broad necklace, a short pleated dhoti; two arms: the right hand holds upright a tall spear with a leaf-shaped blade, the left hand rests on the hip; a cobra lies under the peacock's foot, and a small pennant showing a rooster is planted at one side. Colours: glowing copper-gold skin (#e8955a); a scarlet silk dhoti (#e0202f) with a violet sash (#7b3fc4); a peacock's tail in full blue, green and violet (#0fa3a3, #3a36a8), a bright red pennant. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

Medallion `/assets/canon/figures/karttikeya.webp` · 1:1 · 1024x1024 · save a copy as `skanda.webp`

```text
Kārttikeya, a youthful warrior with a jewelled crown, the leaf-shaped blade of a tall spear rising beside his head, peacock feathers fanned along the rim. Colours: glowing copper-gold skin (#e8955a); a scarlet silk dhoti (#e0202f) with a violet sash (#7b3fc4); peacock feathers in blue, green and violet. Style: a circular gold medallion with the portrait in vivid enamel, like fine Indian mīnākārī jewellery: glossy, saturated enamel colour on skin, clothes and flowers, held between fine engraved gold outlines, inside a beaded gold rim; gold sunburst rays behind the head; classical Indian temple-sculpture proportions, a dignified expression; outside the circle fully transparent (or pure black). No lettering, watermark or border.
```

### Surya

**Sūrya** · सूर्य · plate `surya.webp` · 4:5 · 1024x1280

```text
Sūrya (Surya), the sun god, standing upright and facing the front in a chariot drawn by seven horses, their heads fanned out in a row below him; a broad rayed disc behind his head, a tall crown, a belted tunic and high boots; two arms raised to shoulder height, each hand holding a full-blown lotus; his small charioteer Aruṇa sits in front with the reins, and a single great wheel shows at the centre. Colours: glowing copper-red skin (#e8703a); a crimson and gold tunic (#c81d2b); a blazing sun disc running from orange to yellow (#f58220 to #ffd23f), pink lotuses (#f277a8), white horses in red harness. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

Medallion `/assets/canon/figures/surya.webp` · 1:1 · 1024x1024

```text
Sūrya, a tall crown before a broad rayed sun disc, a lotus in full bloom at each shoulder, seven small horse heads along the lower rim. Colours: glowing copper-red skin (#e8703a); a crimson and gold tunic (#c81d2b); a blazing orange and yellow sun disc, pink lotuses. Style: a circular gold medallion with the portrait in vivid enamel, like fine Indian mīnākārī jewellery: glossy, saturated enamel colour on skin, clothes and flowers, held between fine engraved gold outlines, inside a beaded gold rim; gold sunburst rays behind the head; classical Indian temple-sculpture proportions, a dignified expression; outside the circle fully transparent (or pure black). No lettering, watermark or border.
```

## Avatāras of Viṣṇu

Rāma and Kṛṣṇa are in the group above. Lists of the ten differ: some give Buddha as the ninth, others Balarāma, so both are here.

### Matsya

**Matsya** · मत्स्य · plate `matsya.webp` · 4:5 · 1024x1280

```text
Matsya, the fish avatāra of Viṣṇu: a crowned human upper body rising from the body and tail of a great fish with finely engraved scales, curving up through the waves of a flood; four arms: the upper right hand holds a discus, the upper left a conch, the lower right is raised with the palm out in reassurance, the lower left holds a mace; behind him a small boat carries King Manu and seven sages across the water. Colours: deep sky-blue skin (#2f74c9); fish scales shimmering from turquoise to emerald (#22b8c4 to #119a5b) with a yellow silk sash (#f6b91a); deep blue waves with white crests (#1273b8), a small boat painted red and saffron. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

### Kurma

**Kūrma** · कूर्म · plate `kurma.webp` · 4:5 · 1024x1280

```text
Kūrma (Kurma), the tortoise avatāra of Viṣṇu: a crowned human upper body rising from the shell of an immense tortoise that rests on a calm ocean; four arms: the upper right hand holds a discus, the upper left a conch, the lower right is raised with the palm out in reassurance, the lower left holds a mace; directly behind him Mount Mandara stands like a churning post with the serpent Vāsuki wound around it as a rope. Colours: deep sky-blue skin (#2f74c9); a yellow silk sash (#f6b91a) above a jade-green shell (#2fa37a); a turquoise sea (#22b8c4), a violet mountain (#7b3fc4), the serpent Vāsuki in emerald and gold. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

No medallion: the Canon's `veda:person/kurma` is a seer of the same name, not the avatāra.

### Varaha

**Varāha** · वराह · plate `varaha.webp` · 4:5 · 1024x1280

```text
Varāha (Varaha), the boar avatāra of Viṣṇu: a boar's head with a crown and curved tusks on a powerful human body, striding up out of the ocean with his left foot raised on the coil of a serpent; four arms: the upper right hand holds a discus, the upper left a conch, the lower right rests on his hip, and his lower left arm carries the small goddess Earth, who sits on his bent elbow with her palms together. Colours: storm-blue skin (#2a5fb0) and white tusks; bright yellow silk (#f6b91a) with a crimson sash (#c81d2b); the goddess Earth in a fresh green sari (#3fae49), turquoise waves (#22b8c4). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

Medallion `/assets/canon/figures/varaha.webp` · 1:1 · 1024x1024

```text
Varāha, a noble boar's head in profile with a tall crown and one curved tusk, on which the small round Earth rests, waves along the lower rim. Colours: storm-blue skin (#2a5fb0) and white tusks; bright yellow silk (#f6b91a) with a crimson sash (#c81d2b); the round Earth in green and blue, turquoise waves. Style: a circular gold medallion with the portrait in vivid enamel, like fine Indian mīnākārī jewellery: glossy, saturated enamel colour on skin, clothes and flowers, held between fine engraved gold outlines, inside a beaded gold rim; gold sunburst rays behind the head; classical Indian temple-sculpture proportions, a dignified expression; outside the circle fully transparent (or pure black). No lettering, watermark or border.
```

### Nrisimha (Narasimha)

**Nṛsiṃha** · नृसिंह · plate `nrisimha.webp` · 4:5 · 1024x1280

```text
Nṛsiṃha (Narasimha), the man-lion avatāra of Viṣṇu, calm in yoga: a lion's head with a heavy mane and wide steady eyes on a human body, seated with both knees raised and the shins crossed, a cloth band tied around his knees and back; four arms: the upper right hand holds a discus, the upper left a conch, the two lower arms stretch forward and rest on his knees; behind him a tall stone pillar split down the middle. Colours: a golden-tawny lion's face with a flame-orange mane (#f58220); bright yellow silk (#f6b91a) and a crimson yoga band (#c81d2b); glowing amber eyes, a pillar of deep red stone (#b3123b). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

Medallion `/assets/canon/figures/nrisimha.webp` · 1:1 · 1024x1024

```text
Nṛsiṃha, a lion's face seen from the front with a tall crown, a heavy mane in long curling lines, wide steady eyes, a flower garland on human shoulders. Colours: a golden-tawny lion's face with a flame-orange mane (#f58220); bright yellow silk (#f6b91a) and a crimson yoga band (#c81d2b); glowing amber eyes, a garland of pink and white flowers. Style: a circular gold medallion with the portrait in vivid enamel, like fine Indian mīnākārī jewellery: glossy, saturated enamel colour on skin, clothes and flowers, held between fine engraved gold outlines, inside a beaded gold rim; gold sunburst rays behind the head; classical Indian temple-sculpture proportions, a dignified expression; outside the circle fully transparent (or pure black). No lettering, watermark or border.
```

### Vamana

**Vāmana** · वामन · plate `vamana.webp` · 4:5 · 1024x1280

```text
Vāmana (Vamana), the dwarf avatāra of Viṣṇu: a very short, boyish brahmin student standing with a gentle smile; a shaved head with a tuft of hair, a sacred thread, a deerskin over one shoulder, a plain cotton dhoti; two arms: the right hand carries a small water pot, the left holds up a palm-leaf parasol; behind him three widening arcs of stars, like three strides across the sky. Colours: soft blue skin (#5b9be0); a saffron cotton dhoti (#f58220); a fresh green parasol (#3fae49), three arcs in bright blue, violet and rose (#4aa3e8, #7b3fc4, #d81b60). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

Medallion `/assets/canon/figures/vamana.webp` · 1:1 · 1024x1024

```text
Vāmana, a boyish brahmin student with a tuft of hair and a sacred thread, a palm-leaf parasol opening behind his head like a halo. Colours: soft blue skin (#5b9be0); a saffron cotton dhoti (#f58220); a fresh green parasol. Style: a circular gold medallion with the portrait in vivid enamel, like fine Indian mīnākārī jewellery: glossy, saturated enamel colour on skin, clothes and flowers, held between fine engraved gold outlines, inside a beaded gold rim; gold sunburst rays behind the head; classical Indian temple-sculpture proportions, a dignified expression; outside the circle fully transparent (or pure black). No lettering, watermark or border.
```

### Parashurama

**Paraśurāma** · परशुराम · plate `parashurama.webp` · 4:5 · 1024x1280

```text
Paraśurāma (Parashurama), the warrior-sage avatāra of Viṣṇu, standing on a rocky shore; a full beard, matted hair tied up in a knot, bark cloth, a sacred thread, a quiver on his back; two arms: the right hand holds a long-handled battle axe resting on his shoulder, the left holds a strung bow; the sea draws back in fine lines before him. Colours: sun-warmed skin (#d99a66) and copper-brown hair; russet bark cloth (#b5541c) with a saffron sash (#f58220); a fiery red gleam on the axe blade (#ee4f1d), a turquoise sea with white foam (#22b8c4). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

Medallion `/assets/canon/figures/parashurama.webp` · 1:1 · 1024x1024

```text
Paraśurāma, a stern bearded sage with matted hair tied in a knot, the broad blade of a battle axe over his shoulder. Colours: sun-warmed skin (#d99a66) and copper-brown hair; russet bark cloth (#b5541c) with a saffron sash (#f58220); a fiery red gleam on the axe blade. Style: a circular gold medallion with the portrait in vivid enamel, like fine Indian mīnākārī jewellery: glossy, saturated enamel colour on skin, clothes and flowers, held between fine engraved gold outlines, inside a beaded gold rim; gold sunburst rays behind the head; classical Indian temple-sculpture proportions, a dignified expression; outside the circle fully transparent (or pure black). No lettering, watermark or border.
```

### Balarama

**Balarāma** · बलराम · plate `balarama.webp` · 4:5 · 1024x1280

```text
Balarāma (Balarama), the strong elder brother of Kṛṣṇa, standing broad-shouldered; a crown, a single earring in one ear only, a garland of forest flowers; seven serpent hoods rise behind his head like a canopy; two arms: the right hand holds a heavy wooden pestle used as a club, the left holds a curved plough upright; ears of ripe grain at his feet. Colours: bright fair skin (#f2cfa8); royal-blue silk (#2350b8); white serpent hoods shaded with rose, a garland of many-coloured flowers, ripe golden grain (#f6b91a). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

Medallion `/assets/canon/figures/balarama.webp` · 1:1 · 1024x1024

```text
Balarāma, a broad strong face with a crown and one earring, the curved blade of a plough beside his shoulder, serpent hoods arched behind the crown. Colours: bright fair skin (#f2cfa8); royal-blue silk (#2350b8); white serpent hoods shaded with rose. Style: a circular gold medallion with the portrait in vivid enamel, like fine Indian mīnākārī jewellery: glossy, saturated enamel colour on skin, clothes and flowers, held between fine engraved gold outlines, inside a beaded gold rim; gold sunburst rays behind the head; classical Indian temple-sculpture proportions, a dignified expression; outside the circle fully transparent (or pure black). No lettering, watermark or border.
```

### Buddha

**Buddha** · बुद्ध · plate `buddha.webp` · 4:5 · 1024x1280

```text
The Buddha, seated cross-legged on a lotus under the bodhi tree with its heart-shaped leaves; hair in small tight curls with a rounded crown to the head, long earlobes, a plain monastic robe in fine parallel folds, eyes lowered; two arms: the right hand reaches down over the knee and touches the earth, the left rests open in his lap. Colours: golden skin (#edb65e); a bright saffron-orange robe (#f58220); fresh green bodhi leaves (#3fae49), a pink lotus (#f277a8). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

### Kalki

**Kalki** · कल्कि · plate `kalki.webp` · 4:5 · 1024x1280

```text
Kalki, the avatāra of Viṣṇu still to come: a crowned rider on a galloping white horse seen from the side; armour of fine scales, a long scarf flying behind; two arms: the right hand raises a long straight sword that burns like a comet, the left holds the reins; dark storm clouds below, stars scattering behind. Colours: clear blue skin (#3f7fd0); golden armour and a flying crimson scarf (#c81d2b); a snow-white horse in ruby and emerald harness, a white-gold blaze along the sword, violet storm clouds (#7b3fc4). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

## Other forms of Viṣṇu

### Venkateshvara (Balaji)

**Veṅkaṭeśvara** · वेङ्कटेश्वर · plate `venkateshvara.webp` · 4:5 · 1024x1280

```text
Veṅkaṭeśvara (Venkateswara, Balaji) of Tirumala, a temple image standing straight and facing the front; a very tall jewelled crown, a broad upright mark on the brow that partly covers the eyes, many layers of necklaces, thick flower garlands from the shoulders to the feet, a small figure of Lakṣmī on the chest; four arms: the upper right hand holds a discus, the upper left a conch, the lower right hand is open and points down to his feet, the lower left rests at the thigh; two hanging oil lamps, one on each side. Colours: glossy blue-black skin (#1d2f55); bright yellow silk (#f6b91a) with a crimson sash (#c81d2b); thick garlands of pink lotus, orange marigold and green tulasī (#f277a8, #f58220, #3fae49), a white and red brow mark, rubies and emeralds in the crown, warm yellow lamps. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

### Jagannatha (Jagannath)

**Jagannātha** · जगन्नाथ · plate `jagannatha.webp` · 4:5 · 1024x1280

```text
Jagannātha (Jagannath) of Puri, exactly as the painted wooden temple image: a squat, block-like dark body with no legs, two short stump arms stretched straight forward from the level of the face with no hands, very large perfectly round eyes with ringed pupils, a wide curved smile, no neck and no ears; a tall leaf-shaped headdress and a thick flower garland; he stands on a carved wooden platform under a pleated canopy. Colours: a glossy black face and body; cloth in bright red and yellow (#e0202f, #f6b91a); white eyes ringed in red, a vivid red smile (#e0202f), a garland of orange marigolds and green leaves, a canopy in red, yellow and green. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; exactly the form named above, not turned into a human figure; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

### Vitthala (Vithoba)

**Viṭṭhala** · विठ्ठल · plate `vitthala.webp` · 4:5 · 1024x1280

```text
Viṭṭhala (Vithoba, Panduranga) of Paṇḍharpur, standing perfectly straight with feet together on a single brick; a tall conical crown, fish-shaped earrings, a broad garland of tulasī leaves; two arms bent outward with both hands on the hips, the left hand holding a conch and the right a lotus stalk; a patient, waiting face; a sandy river bank with small temple spires low behind him. Colours: deep blue-black skin (#20365f); bright yellow silk (#f6b91a) with a red border (#e0202f); a fresh green tulasī garland (#3fae49), a terracotta-red brick (#c4512e), a blue river (#1273b8). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

### Anantashayana (Padmanabha)

**Anantaśayana** · अनन्तशयन · plate `anantashayana.webp` · 4:5 · 1024x1280

```text
Viṣṇu asleep on the cosmic ocean (Anantaśayana, Padmanabha), lying across the lower half of the plate on the thick coils of the serpent Śeṣa, whose seven hoods arch over his crowned head; two arms, one pillowing his head and the other resting along his side; Lakṣmī sits at his feet; from his navel a long lotus stem rises straight up the centre, and in its open flower near the top sits a small four-faced Brahmā. Colours: deep sky-blue skin (#2f74c9); bright yellow silk (#f6b91a); the serpent in emerald and turquoise (#119a5b, #22b8c4), Lakṣmī in a rose-red sari (#d81b60), a bright pink lotus (#f277a8), Brahmā in scarlet, a sapphire ocean (#1273b8). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

### Hayagriva

**Hayagrīva** · हयग्रीव · plate `hayagriva.webp` · 4:5 · 1024x1280

```text
Hayagrīva (Hayagriva), the horse-headed form of Viṣṇu and lord of knowledge, seated cross-legged on a white lotus; a gentle white horse's head with a crown and combed mane on a human body; four arms: the upper right hand holds a discus, the upper left a conch, the lower right makes the teaching gesture with thumb and forefinger joined and a string of beads hanging from it, the lower left holds a palm-leaf manuscript with blank leaves; a full moon behind his head. Colours: a snow-white horse's head and luminous pale skin (#f3f1ea); bright yellow silk (#f6b91a) with a crimson sash (#c81d2b); a white lotus flushed with pink (#f277a8), a pale gold moon in a ring of deep indigo (#3a36a8). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

No medallion: the Canon's `mbh:person/hayagriva` is filed as a human, so check which Hayagrīva it means first.

### Dhanvantari

**Dhanvantari** · धन्वन्तरि · plate `dhanvantari.webp` · 4:5 · 1024x1280

```text
Dhanvantari, the physician of the gods, standing on a lotus as he rises from the churned ocean of milk; a crown, a kindly face, a long garland, a pleated dhoti; four arms: the upper right hand holds a discus, the upper left a conch, the lower right a sprig of healing herbs, the lower left a round covered pot of nectar held at the waist; medicinal plants along the shore on both sides. Colours: luminous blue skin (#3f8fd6); bright yellow silk (#f6b91a) with a crimson sash (#c81d2b); vivid green herbs (#3fae49), a golden pot, a turquoise sea (#22b8c4), a pink lotus (#f277a8). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

### Dattatreya

**Dattātreya** · दत्तात्रेय · plate `dattatreya.webp` · 4:5 · 1024x1280

```text
Dattātreya (Dattatreya), the wandering teacher in whom Brahmā, Viṣṇu and Śiva are one, standing under a cluster-fig tree; three heads side by side on one body, matted hair, a wanderer's simple cloth, strings of beads; six arms: the right hands hold a trident, a discus and a string of prayer beads, the left hands hold an hourglass drum, a conch and a water pot; a cow stands behind him and four dogs sit at his feet. Colours: three faces tinted rose, blue and white on a warm golden body (#e8a860); a saffron-orange cloth (#f58220); fresh green fig leaves (#3fae49) with red figs, a white cow, four dogs in white, tawny, russet and black. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

Medallion `/assets/canon/figures/dattatreya.webp` · 1:1 · 1024x1024

```text
Dattātreya, three young serene faces side by side with matted hair, one from the front and two in profile, strings of rudrākṣa beads. Colours: three faces tinted rose, blue and white on a warm golden body (#e8a860); a saffron-orange cloth (#f58220). Style: a circular gold medallion with the portrait in vivid enamel, like fine Indian mīnākārī jewellery: glossy, saturated enamel colour on skin, clothes and flowers, held between fine engraved gold outlines, inside a beaded gold rim; gold sunburst rays behind the head; classical Indian temple-sculpture proportions, a dignified expression; outside the circle fully transparent (or pure black). No lettering, watermark or border.
```

## Forms of Śiva

### Nataraja

**Naṭarāja** · नटराज · plate `nataraja.webp` · 4:5 · 1024x1280

```text
Naṭarāja (Nataraja), Śiva as lord of the dance, inside a full ring of small flames; matted locks flying out level on both sides, a crescent moon in the hair; four arms: the upper right hand holds a small hourglass drum, the upper left a flame, the lower right is raised with the palm out in reassurance, the lower left crosses the body and points to the lifted foot; he balances on the right leg, on the back of a small crouching dwarf, with the left leg raised and swung across. Colours: bright blue skin (#4a90d9); an orange and black tiger skin (#f58220); a ring of flames running from red through orange to yellow (#ee4f1d, #f58220, #ffd23f), a dusky violet dwarf (#7b3fc4), a white crescent. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

### Dakshinamurti

**Dakṣiṇāmūrti** · दक्षिणामूर्ति · plate `dakshinamurti.webp` · 4:5 · 1024x1280

```text
Dakṣiṇāmūrti (Dakshinamurti), Śiva as the silent teacher facing south, seated on a rock under a great banyan tree; the left leg is folded across the right thigh, the right foot rests on a small dwarf; loose matted locks, a third eye, a still young face; four arms: the upper right hand holds a string of beads, the upper left a flame, the lower right makes the teaching gesture with thumb and forefinger joined, the lower left holds a palm-leaf manuscript with blank leaves; four aged sages sit at his feet, listening. Colours: moon-white skin (#e6eefb) with a blue throat (#2f74c9); an orange and black tiger skin (#f58220); rich green banyan leaves with red figs (#3fae49, #e0202f), sages in saffron robes (#f58220). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

### Ardhanarishvara

**Ardhanārīśvara** · अर्धनारीश्वर · plate `ardhanarishvara.webp` · 4:5 · 1024x1280

```text
Ardhanārīśvara (Ardhanarishvara), Śiva and Pārvatī as one standing figure divided by a fine vertical line; the figure's right half is Śiva with matted hair, half a crescent moon, a serpent and a tiger-skin cloth, the left half is Pārvatī with a jewelled crown, a long earring and a draped silk sari; four arms: the two right hands hold a trident and give reassurance with the palm out, the two left hands hold a water-lily and rest on the hip; the bull Nandī stands behind. Colours: camphor-white skin on Śiva's half and golden skin (#f0b45c) on Pārvatī's; an orange tiger skin (#f58220) on his half and a rose-red silk sari (#d81b60) on hers; a bright blue water-lily (#3f6fe0), the white bull in marigold garlands. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

### Harihara

**Harihara** · हरिहर · plate `harihara.webp` · 4:5 · 1024x1280

```text
Harihara, Viṣṇu and Śiva as one standing figure divided by a fine vertical line; the figure's right half is Śiva with matted hair, half a crescent moon and a tiger-skin cloth, the left half is Viṣṇu with half of a tall cylindrical crown, a flower garland and pleated silk; four arms: the upper right hand holds a trident, the lower right is raised with the palm out in reassurance, the upper left holds a conch, the lower left rests on a mace; a small bull and a small winged Garuḍa sit at either side of the base. Colours: camphor-white skin on Śiva's half and deep sky-blue (#2f74c9) on Viṣṇu's; an orange tiger skin (#f58220) on Śiva's half and bright yellow silk (#f6b91a) on Viṣṇu's; a garland of pink and white flowers, a white bull, Garuḍa with emerald wings (#119a5b). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

### Bhairava

**Bhairava** · भैरव · plate `bhairava.webp` · 4:5 · 1024x1280

```text
Bhairava, the fierce guardian form of Śiva, standing with his dog beside him; hair rising like flames, a third eye, round staring eyes, small fangs, a garland of small skulls, a serpent as a sacred thread, a tiger skin at the waist; four arms: the upper right hand holds a trident, the upper left a noose, the lower right an hourglass drum, the lower left a bowl; an old city's river steps and lamps low behind him. Colours: midnight-blue skin (#26358c); an orange and black tiger skin (#f58220); flame-red hair (#ee4f1d), white skulls, a black dog with a red collar, warm yellow lamps along the river (#ffd23f). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

No medallion: the Canon's `trika:concept/bhairava` is a concept, and concepts show an icon.

### Virabhadra

**Vīrabhadra** · वीरभद्र · plate `virabhadra.webp` · 4:5 · 1024x1280

```text
Vīrabhadra (Virabhadra), the warrior born from Śiva's anger, standing in wooden sandals with feet apart; a curled moustache, wide eyes, a third eye, a crown of flame-like hair, a long garland of small skulls; four arms: the two right hands hold a sword and an arrow, the two left hands a bow and a round shield; small at his side stands Dakṣa with a ram's head and folded hands. Colours: deep violet-blue skin (#4a3fb5); scarlet cloth (#e0202f); flame-orange hair (#f58220), white skulls, a red and gold shield, Dakṣa in green (#119a5b). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

## The Goddess in her many forms

Lakṣmī, Sarasvatī, Pārvatī and Durgā are in the first group.

### Kali

**Kālī** · काली · plate `kali.webp` · 4:5 · 1024x1280

```text
Kālī (Kali), the dark goddess, standing on Śiva, who lies calm and unharmed with closed eyes; long unbound hair falling like a dark river, a third eye, the tongue out, a garland of small skulls, a dark draped cloth; four arms: the upper right hand is raised with the palm out in reassurance, the lower right is open in giving, the upper left holds a curved sword, the lower left a demon's mask-like head, without gore; a cremation-ground fire burns low behind her. Colours: midnight-blue skin (#22307a); a dark crimson cloth (#b3123b); a scarlet tongue (#e0202f), bright red hibiscus, white skulls, Śiva in luminous white, an orange fire (#f58220). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

Medallion `/assets/canon/figures/kali.webp` · 1:1 · 1024x1024

```text
Kālī, a midnight-blue face with three wide eyes and the tongue out, long unbound hair spreading to the rim, a hibiscus flower at the ear, a small crescent moon on the brow. Colours: midnight-blue skin (#22307a); a dark crimson cloth (#b3123b); a scarlet tongue, a bright red hibiscus, a white crescent. Style: a circular gold medallion with the portrait in vivid enamel, like fine Indian mīnākārī jewellery: glossy, saturated enamel colour on skin, clothes and flowers, held between fine engraved gold outlines, inside a beaded gold rim; gold sunburst rays behind the head; classical Indian temple-sculpture proportions, a dignified expression; outside the circle fully transparent (or pure black). No lettering, watermark or border.
```

### Lalita (Tripurasundari)

**Lalitā Tripurasundarī** · ललिता त्रिपुरसुन्दरी · plate `lalita.webp` · 4:5 · 1024x1280

```text
Lalitā Tripurasundarī (Lalita), the queen of the worlds, seated on a throne with one foot on a small lotus footstool; a high crown with a crescent moon, a third eye, a silk sari; four arms: the upper right hand holds an elephant goad, the upper left a noose, the lower right five arrows tipped with flowers, the lower left a bow of sugarcane; behind her the Śrīcakra in fine gold hairlines, nine interlocking triangles inside rings of lotus petals and a square with four gates. Colours: skin rosy as sunrise (#f08a6c); a scarlet silk sari (#e0202f) with a gold border; a fresh green sugarcane bow (#3fae49), flowers in pink, white, blue, yellow and red, the Śrīcakra in gold over petals of ruby and indigo (#b3123b, #3a36a8). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

### Annapurna

**Annapūrṇā** · अन्नपूर्णा · plate `annapurna.webp` · 4:5 · 1024x1280

```text
Annapūrṇā (Annapurna), the goddess who feeds the world, seated on a jewelled throne; a crown, a motherly face, a silk sari; two arms: the left hand holds a round jewelled pot full of cooked rice, the right a long serving ladle held out over its rim; before her, smaller, Śiva stands as a wandering beggar with matted hair and holds out his bowl; sheaves of grain on both sides. Colours: warm rose-gold skin (#eba36f); a ruby silk sari (#b3123b) with an emerald border (#119a5b); white rice, golden grain (#f6b91a), Śiva in pale blue-white with an orange tiger skin. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

### Gayatri

**Gāyatrī** · गायत्री · plate `gayatri.webp` · 4:5 · 1024x1280

```text
Gāyatrī (Gayatri), the mother of the Vedas, seated cross-legged on a red lotus; five crowned faces side by side, the middle one facing the front; ten arms spread in an even fan: the uppermost pair hold two lotuses, the next pairs a discus and a conch, a goad and a whip, a mace and a white bowl, and the lowest right hand is raised in reassurance while the lowest left is open in giving; a swan rests below, and the first light of sunrise stands behind her. Colours: five faces in pearl white, coral red, gold, sapphire blue and moon white; a scarlet and gold silk sari (#e0202f); a bright red lotus (#c81d2b), a white swan, a sunrise of orange and pink (#f58220, #f277a8). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

### Radha

**Rādhā** · राधा · plate `radha.webp` · 4:5 · 1024x1280

```text
Rādhā (Radha), beloved of Kṛṣṇa, standing in a flowering grove on the bank of the Yamunā; a light veil over braided hair with jasmine, a long full skirt, a shy sideways glance; two arms: the right hand holds a lotus bud, the left gathers the edge of her veil; one peacock feather lies on the ground, and a full moon stands above the trees. Colours: fair golden skin (#f3c48c); a deep pink skirt (#e5478c) and a sky-blue veil (#4aa3e8); emerald trees with pink and white blossom (#119a5b), an iridescent peacock feather, a pale gold moon. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

### Sita

**Sītā** · सीता · plate `sita.webp` · 4:5 · 1024x1280

```text
Sītā (Sita), daughter of the Earth, standing in a quiet, upright pose; hair in a simple knot with a single jewel, a plain draped sari, few ornaments; two arms: the right hand holds a lotus bud, the left hangs at her side; behind her a long curving furrow runs through a ploughed field to a golden plough, where she was found as a child. Colours: warm golden skin (#e8a860); a saffron-yellow sari (#f6a81a) with a red border (#e0202f); fresh green shoots (#3fae49) in rich red-brown earth (#8f4526), a pink lotus bud (#f277a8). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

Medallion `/assets/canon/figures/sita.webp` · 1:1 · 1024x1024

```text
Sītā, a princess with a jewelled hair-ornament and downcast serene eyes, a lotus in hand. Colours: warm golden skin (#e8a860); a saffron-yellow sari (#f6a81a) with a red border (#e0202f); a single ruby jewel in the hair. Style: a circular gold medallion with the portrait in vivid enamel, like fine Indian mīnākārī jewellery: glossy, saturated enamel colour on skin, clothes and flowers, held between fine engraved gold outlines, inside a beaded gold rim; gold sunburst rays behind the head; classical Indian temple-sculpture proportions, a dignified expression; outside the circle fully transparent (or pure black). No lettering, watermark or border.
```

### Minakshi (Meenakshi)

**Mīnākṣī** · मीनाक्षी · plate `minakshi.webp` · 4:5 · 1024x1280

```text
Mīnākṣī (Meenakshi) of Madurai, the fish-eyed queen, standing in a gentle bend on a lotus base; a tall crown, long fish-shaped eyes, layered necklaces and a long flower garland, a pleated silk sari; two arms: the right hand is raised and holds a flower on which a parrot perches, the left arm hangs loose in a graceful curve; a tall carved temple tower stands far behind her. Colours: emerald-green skin (#1f9d6b); a ruby silk sari (#c2183a) with a gold border; a bright green parrot with a red beak (#3fae49), a garland of white jasmine and pink flowers, a temple tower painted in many colours. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

### Manasa

**Manasā** · मनसा · plate `manasa.webp` · 4:5 · 1024x1280

```text
Manasā (Manasa), the goddess of serpents, seated on a lotus among reeds; seven cobra hoods spread behind her head like a canopy, a crown, armlets shaped like small snakes, a draped sari; two arms: the right hand is raised with the palm out in reassurance, the left holds a small upright cobra; a swan rests beside the lotus, and rain falls in fine hairlines. Colours: golden skin (#f0b45c); an emerald silk sari (#119a5b) with a crimson border (#c81d2b); cobra hoods in turquoise with gold spots (#22b8c4), a pink lotus (#f277a8), green reeds, a white swan. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

### Mariyamman

**Māriyammaṉ** · मारियम्मन् · plate `mariyamman.webp` · 4:5 · 1024x1280

```text
Māriyammaṉ (Mariyamman), the South Indian goddess of rain and healing, seated on a throne with one leg folded; a crown of flame-shaped rays, five cobra hoods above it, a broad necklace, a silk sari; four arms: the upper right hand holds an hourglass drum with a small snake around it, the upper left a noose, the lower right a short trident, the lower left a small bowl of kumkuma; sprays of neem leaves and round clay pots on both sides. Colours: turmeric-yellow skin (#f2b632); a scarlet silk sari (#e0202f); a crown of flame-orange rays (#f58220), fresh green neem leaves (#3fae49), bright red kumkuma, terracotta pots. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

### Ganga

**Gaṅgā** · गङ्गा · plate `ganga.webp` · 4:5 · 1024x1280

```text
Gaṅgā (Ganga), the river goddess, standing on a makara, a mythical water creature with crocodile jaws, a short trunk and a curling fish tail; a crown, a sari whose folds turn into ripples at the hem; two arms: the right hand holds an open lotus, the left steadies a full round water pot at her hip; behind her the river falls from a high mountain in long parallel lines. Colours: pale, water-bright skin (#cfe6f5); a white sari flowing into turquoise (#22b8c4); a deep blue river (#1273b8), a green makara with a coral mouth (#119a5b), a pink lotus (#f277a8). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

Medallion `/assets/canon/figures/ganga.webp` · 1:1 · 1024x1024

```text
Gaṅgā, a slim crown, hair and veil flowing into long river ripples that follow the rim, a lotus at her shoulder, a small makara head below. Colours: pale, water-bright skin (#cfe6f5); a white sari flowing into turquoise (#22b8c4); turquoise ripples, a pink lotus, a green makara. Style: a circular gold medallion with the portrait in vivid enamel, like fine Indian mīnākārī jewellery: glossy, saturated enamel colour on skin, clothes and flowers, held between fine engraved gold outlines, inside a beaded gold rim; gold sunburst rays behind the head; classical Indian temple-sculpture proportions, a dignified expression; outside the circle fully transparent (or pure black). No lettering, watermark or border.
```

### Bhudevi (Prithivi)

**Bhūdevī, Pṛthivī** · भूदेवी, पृथिवी · plate `prithivi.webp` · 4:5 · 1024x1280

```text
Bhūdevī (Bhudevi, Prithivi), the goddess Earth, seated on a broad lotus carried on the backs of four small elephants that face the four directions; a crown, a patient, generous face, a sari with hills, trees and rivers traced as fine lines along its hem; two arms: the right hand holds a blue water-lily, the left is open on her knee with young ears of grain in the palm. Colours: warm earth-brown skin (#b9774a); a sari in fresh greens (#3fae49) with blue rivers along the hem (#1273b8); a blue water-lily (#3f6fe0), golden grain (#f6b91a), white elephants with red cloths. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

Medallion `/assets/canon/figures/prithivi.webp` · 1:1 · 1024x1024

```text
Pṛthivī, the goddess Earth, a patient broad face, ears of grain and leaves woven into her crown, a line of hills along the lower rim. Colours: warm earth-brown skin (#b9774a); a sari in fresh greens (#3fae49) with blue rivers along the hem (#1273b8); green leaves and golden grain in the crown. Style: a circular gold medallion with the portrait in vivid enamel, like fine Indian mīnākārī jewellery: glossy, saturated enamel colour on skin, clothes and flowers, held between fine engraved gold outlines, inside a beaded gold rim; gold sunburst rays behind the head; classical Indian temple-sculpture proportions, a dignified expression; outside the circle fully transparent (or pure black). No lettering, watermark or border.
```

## Vedic gods and guardians of the directions

### Rudra

**Rudra** · रुद्र · plate `rudra.webp` · 4:5 · 1024x1280

```text
Rudra, the Vedic archer of the wild, standing on a windy mountain ridge; braided hair coiled like a shell, a sun-browned stern face, a hide around the waist, a broad gold necklace; two arms: the left hand holds a strong bow, the right a single arrow lowered to the ground with a sprig of healing herbs tied to it; storm clouds and small wind-blown figures of the Maruts behind him. Colours: ruddy copper-brown skin (#b5552e) and blue-black braids; a tawny hide (#c98a3c); violet storm clouds with electric-blue edges (#7b3fc4, #4aa3e8), fresh green herbs (#3fae49). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

Medallion `/assets/canon/figures/rudra.webp` · 1:1 · 1024x1024

```text
Rudra, the Vedic archer, a stern sun-browned face, braided hair coiled like a shell, the curve of a strong bow behind his shoulder. Colours: ruddy copper-brown skin (#b5552e) and blue-black braids; a tawny hide (#c98a3c); a golden necklace, a red-lacquered bow. Style: a circular gold medallion with the portrait in vivid enamel, like fine Indian mīnākārī jewellery: glossy, saturated enamel colour on skin, clothes and flowers, held between fine engraved gold outlines, inside a beaded gold rim; gold sunburst rays behind the head; classical Indian temple-sculpture proportions, a dignified expression; outside the circle fully transparent (or pure black). No lettering, watermark or border.
```

### Indra

**Indra** · इन्द्र · plate `indra.webp` · 4:5 · 1024x1280

```text
Indra, king of the gods, seated on Airāvata, a white elephant with four tusks; a tall crown, a broad necklace, a royal silk dhoti; two arms: the right hand holds the vajra, a short thunderbolt sceptre with curved prongs at both ends, the left an elephant goad; storm clouds on both sides with one fine line of lightning, and a thin arc of rainbow above. Colours: golden skin (#edb65e); royal-blue silk (#2350b8) with a crimson sash (#c81d2b); a snow-white elephant in ruby and emerald trappings, violet-blue storm clouds (#3a36a8), a bright rainbow. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

Medallion `/assets/canon/figures/indra.webp` · 1:1 · 1024x1024

```text
Indra, a crowned king of the gods holding a thunderbolt, an elephant's trunk at the rim. Colours: golden skin (#edb65e); royal-blue silk (#2350b8) with a crimson sash (#c81d2b); rubies and emeralds in the crown. Style: a circular gold medallion with the portrait in vivid enamel, like fine Indian mīnākārī jewellery: glossy, saturated enamel colour on skin, clothes and flowers, held between fine engraved gold outlines, inside a beaded gold rim; gold sunburst rays behind the head; classical Indian temple-sculpture proportions, a dignified expression; outside the circle fully transparent (or pure black). No lettering, watermark or border.
```

### Agni

**Agni** · अग्नि · plate `agni.webp` · 4:5 · 1024x1280

```text
Agni, the god of fire, riding a ram; two bearded heads looking left and right, hair rising as flames, seven small tongues of fire around them; four arms: the upper right hand holds a flaming spear, the upper left a long sacrificial ladle, the lower right is raised in blessing, the lower left holds a small pot of ghee; a square brick fire altar below, smoke rising in fine lines. Colours: bright red skin (#dd3a22); orange silk (#f58220); flames running from red through orange to yellow (#ee4f1d, #f58220, #ffd23f), a russet ram, a brick-red altar. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

Medallion `/assets/canon/figures/agni.webp` · 1:1 · 1024x1024

```text
Agni, a fire god with flames for hair and two faces, a ladle in hand. Colours: bright red skin (#dd3a22); orange silk (#f58220); hair of red, orange and yellow flame. Style: a circular gold medallion with the portrait in vivid enamel, like fine Indian mīnākārī jewellery: glossy, saturated enamel colour on skin, clothes and flowers, held between fine engraved gold outlines, inside a beaded gold rim; gold sunburst rays behind the head; classical Indian temple-sculpture proportions, a dignified expression; outside the circle fully transparent (or pure black). No lettering, watermark or border.
```

### Vayu

**Vāyu** · वायु · plate `vayu.webp` · 4:5 · 1024x1280

```text
Vāyu (Vayu), the god of wind, riding a leaping antelope; hair and a long scarf streaming behind him in many fine parallel lines, a light crown; two arms: the right hand holds a tall pole with a fluttering plain pennant, the left a goad; leaves and thin clouds swirl around him in wide curves. Colours: cool sky-blue skin (#6fb0dd); a streaming turquoise and white scarf (#22b8c4); a golden-fawn antelope with white spots, green and gold leaves (#3fae49), a bright blue pennant (#2350b8). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

Medallion `/assets/canon/figures/vayu.webp` · 1:1 · 1024x1024

```text
Vāyu, a lean face turned into the wind, hair and scarf streaming in long parallel lines around the rim, a light crown. Colours: cool sky-blue skin (#6fb0dd); a streaming turquoise and white scarf (#22b8c4). Style: a circular gold medallion with the portrait in vivid enamel, like fine Indian mīnākārī jewellery: glossy, saturated enamel colour on skin, clothes and flowers, held between fine engraved gold outlines, inside a beaded gold rim; gold sunburst rays behind the head; classical Indian temple-sculpture proportions, a dignified expression; outside the circle fully transparent (or pure black). No lettering, watermark or border.
```

### Varuna

**Varuṇa** · वरुण · plate `varuna.webp` · 4:5 · 1024x1280

```text
Varuṇa (Varuna), lord of the waters and of cosmic order, seated on a makara, a mythical sea creature with crocodile jaws, a short trunk and a fish tail; a crown, a grave and watchful face, strings of pearls; two arms: the right hand holds a coiled noose, the left a small water pot; waves below, and above him a dense field of stars like watching eyes. Colours: sea-blue skin (#3d9bc9); emerald silk (#119a5b) and strings of white pearls; turquoise waves with white crests (#22b8c4), a green makara with a coral mouth, bright white stars. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

Medallion `/assets/canon/figures/varuna.webp` · 1:1 · 1024x1024

```text
Varuṇa, a grave watchful face with a crown set with pearls, a coiled noose behind his shoulder, waves along the lower rim and stars above. Colours: sea-blue skin (#3d9bc9); emerald silk (#119a5b) and strings of white pearls; turquoise waves, bright white stars. Style: a circular gold medallion with the portrait in vivid enamel, like fine Indian mīnākārī jewellery: glossy, saturated enamel colour on skin, clothes and flowers, held between fine engraved gold outlines, inside a beaded gold rim; gold sunburst rays behind the head; classical Indian temple-sculpture proportions, a dignified expression; outside the circle fully transparent (or pure black). No lettering, watermark or border.
```

### Yama

**Yama** · यम · plate `yama.webp` · 4:5 · 1024x1280

```text
Yama, the lord of the dead and of dharma, seated on a great dark buffalo; a tall crown, a moustache, a stern but just face, heavy earrings; two arms: the right hand holds a thick upright staff, the left a noose; two four-eyed dogs walk in front, and a path of small lamps leads away into the dark behind him. Colours: deep green skin (#1f7a55); a crimson robe (#c81d2b) with a gold border; a blue-black buffalo with a red halter, warm yellow lamps (#ffd23f). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

Medallion `/assets/canon/figures/yama.webp` · 1:1 · 1024x1024

```text
Yama, a stern but just face with a moustache and a tall crown, a thick staff beside his head, the curved horns of a buffalo along the lower rim. Colours: deep green skin (#1f7a55); a crimson robe (#c81d2b) with a gold border; blue-black buffalo horns. Style: a circular gold medallion with the portrait in vivid enamel, like fine Indian mīnākārī jewellery: glossy, saturated enamel colour on skin, clothes and flowers, held between fine engraved gold outlines, inside a beaded gold rim; gold sunburst rays behind the head; classical Indian temple-sculpture proportions, a dignified expression; outside the circle fully transparent (or pure black). No lettering, watermark or border.
```

### Kubera

**Kubera** · कुबेर · plate `kubera.webp` · 4:5 · 1024x1280

```text
Kubera, the lord of wealth and guardian of the north, seated at ease; a short, round-bellied figure with a heavy crown and thick necklaces, a contented face; two arms: the right hand holds a mace resting on his shoulder, the left squeezes a purse shaped like a mongoose from which jewels pour; open jars of coins, a conch and a lotus at his feet; his palace on a snowy mountain behind. Colours: golden skin (#f0b45c); royal-purple silk (#7b3fc4) with an emerald sash (#119a5b); a stream of rubies, sapphires and emeralds, shining gold coins, a pink lotus (#f277a8). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

Medallion `/assets/canon/figures/kubera.webp` · 1:1 · 1024x1024

```text
Kubera, a round contented face with a heavy jewelled crown and thick necklaces, a ring of coins inside the beaded rim. Colours: golden skin (#f0b45c); royal-purple silk (#7b3fc4) with an emerald sash (#119a5b); rubies, sapphires and emeralds in the crown. Style: a circular gold medallion with the portrait in vivid enamel, like fine Indian mīnākārī jewellery: glossy, saturated enamel colour on skin, clothes and flowers, held between fine engraved gold outlines, inside a beaded gold rim; gold sunburst rays behind the head; classical Indian temple-sculpture proportions, a dignified expression; outside the circle fully transparent (or pure black). No lettering, watermark or border.
```

### Vishvakarman

**Viśvakarman** · विश्वकर्मन् · plate `vishvakarman.webp` · 4:5 · 1024x1280

```text
Viśvakarman (Vishvakarma), the architect and craftsman of the gods, seated on a low workbench with a swan beside him; a long white beard, a crown, a craftsman's apron over a dhoti; four arms: the upper right hand holds a coiled measuring cord, the upper left a palm-leaf manuscript with blank leaves, the lower right an adze, the lower left a small water pot; behind him, in hairlines, the ground plan of a city and a half-built chariot wheel. Colours: warm golden skin (#e8a860) and a white beard; a saffron dhoti (#f58220) and a royal-blue apron (#2350b8); gleaming copper tools (#c9682f), a white swan, a red and gold chariot wheel. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

Medallion `/assets/canon/figures/vishvakarman.webp` · 1:1 · 1024x1024

```text
Viśvakarman, an old master craftsman with a long beard and a crown, a compass and a coiled measuring cord behind his head. Colours: warm golden skin (#e8a860) and a white beard; a saffron dhoti (#f58220) and a royal-blue apron (#2350b8); a gleaming copper compass. Style: a circular gold medallion with the portrait in vivid enamel, like fine Indian mīnākārī jewellery: glossy, saturated enamel colour on skin, clothes and flowers, held between fine engraved gold outlines, inside a beaded gold rim; gold sunburst rays behind the head; classical Indian temple-sculpture proportions, a dignified expression; outside the circle fully transparent (or pure black). No lettering, watermark or border.
```

### Ashvins

**Aśvins** · अश्विनौ · plate `ashvins.webp` · 4:5 · 1024x1280

```text
The Aśvins (Ashvins), the twin healers who come before dawn: two identical young men standing side by side in a light three-wheeled chariot drawn by two horses; matching crowns and lotus garlands; each of them has two arms, and one carries a jar of medicine while the other holds a whip that drips honey; the morning star above them. Colours: golden skin (#f0b45c); turquoise silk (#22b8c4) on one twin and coral silk (#f2664a) on the other; garlands of blue lotus (#3f6fe0), chestnut horses, golden honey (#f6b91a), a pink edge of dawn (#f277a8). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

Medallion `/assets/canon/figures/ashvins.webp` · 1:1 · 1024x1024 · save a copy as `ashvinau.webp`

```text
The Aśvins, two identical young faces side by side with matching crowns and lotus garlands, a horse's head in profile at each edge, the morning star above. Colours: golden skin (#f0b45c); turquoise silk (#22b8c4) on one twin and coral silk (#f2664a) on the other; garlands of blue lotus, a pink edge of dawn. Style: a circular gold medallion with the portrait in vivid enamel, like fine Indian mīnākārī jewellery: glossy, saturated enamel colour on skin, clothes and flowers, held between fine engraved gold outlines, inside a beaded gold rim; gold sunburst rays behind the head; classical Indian temple-sculpture proportions, a dignified expression; outside the circle fully transparent (or pure black). No lettering, watermark or border.
```

### Ushas

**Uṣas** · उषस् · plate `ushas.webp` · 4:5 · 1024x1280

```text
Uṣas (Ushas), the Vedic goddess of dawn, standing in a light chariot drawn by ruddy horses along the horizon; a young smiling face, a long flowing sari; two arms, both hands drawing back a long veil of night set with stars; the first fine rays spread behind her and small birds wake and fly up. Colours: rose-gold skin (#f0a08a); a flowing sari shading from pink to orange (#f277a8 to #f58220); a veil of deep indigo set with white stars (#3a36a8), ruddy red horses (#c2452d), golden-yellow rays (#ffd23f), small bright birds. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

Medallion `/assets/canon/figures/ushas.webp` · 1:1 · 1024x1024

```text
Uṣas, the Dawn, a young woman unveiling her face, rays of dawn behind her. Colours: rose-gold skin (#f0a08a); a flowing sari shading from pink to orange (#f277a8 to #f58220); a veil of deep indigo with white stars, golden-yellow rays. Style: a circular gold medallion with the portrait in vivid enamel, like fine Indian mīnākārī jewellery: glossy, saturated enamel colour on skin, clothes and flowers, held between fine engraved gold outlines, inside a beaded gold rim; gold sunburst rays behind the head; classical Indian temple-sculpture proportions, a dignified expression; outside the circle fully transparent (or pure black). No lettering, watermark or border.
```

### Kama

**Kāma** · काम · plate `kama.webp` · 4:5 · 1024x1280

```text
Kāma (Kamadeva), the god of love, riding a large parrot; a youthful face, a light crown, a garland of spring flowers, a pleated dhoti; two arms: the left hand holds a bow of sugarcane strung with a line of bees, the right draws an arrow tipped with a flower; four more flower-tipped arrows in a quiver, mango blossom around him. Colours: glowing rose-gold skin (#eba36f); scarlet silk (#e0202f); a bright green parrot with a red beak (#3fae49), flowers in pink, white, blue, yellow and red, golden mango blossom (#f6b91a). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

No medallion: every `kama` entry in the Canon is a concept or an emotion, and those show an icon.

## The nine planets (navagraha)

Sūrya, the first of the nine, is in the first group. Texts and regions differ on these more than on most gods.

### Chandra (Soma)

**Candra, Soma** · चन्द्र, सोम · plate `chandra.webp` · 4:5 · 1024x1280

```text
Candra (Chandra, Soma), the moon god, seated in a light chariot drawn by white horses across the night sky; a young pale face, a slim crown, pearl ornaments, a large thin crescent rising behind his shoulders; two arms, each hand holding a white night-blooming water-lily; dew falling in fine dots. Colours: moon-white skin (#eaf1fb); white silk edged with sky blue (#4aa3e8); a pale gold crescent, silver-white horses, a deep indigo sky close around him (#3a36a8), white lilies with green leaves (#3fae49). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

Medallion `/assets/canon/figures/soma.webp` · 1:1 · 1024x1024

```text
Soma, a moon-faced youth with a crescent on his brow and a cup of pressed juice. Colours: moon-white skin (#eaf1fb); white silk edged with sky blue (#4aa3e8); a pale gold crescent on deep indigo. Style: a circular gold medallion with the portrait in vivid enamel, like fine Indian mīnākārī jewellery: glossy, saturated enamel colour on skin, clothes and flowers, held between fine engraved gold outlines, inside a beaded gold rim; gold sunburst rays behind the head; classical Indian temple-sculpture proportions, a dignified expression; outside the circle fully transparent (or pure black). No lettering, watermark or border.
```

### Mangala (Mars)

**Maṅgala** · मङ्गल · plate `mangala.webp` · 4:5 · 1024x1280

```text
Maṅgala (Mangala), the planet Mars, a young warrior riding a ram; a crown, a red garland, armour over a short dhoti; four arms: the upper right hand holds a spear, the upper left a trident, the lower left a mace, the lower right is open in giving; one bright star above him. Colours: bright red skin (#d93a2b); golden armour over a coral-red dhoti (#f2664a); a garland of red hibiscus (#e0202f), a white ram with a blue halter (#2350b8), a glowing red star (#ee4f1d). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

### Budha (Mercury)

**Budha** · बुध · plate `budha.webp` · 4:5 · 1024x1280

```text
Budha, the planet Mercury, a youthful prince with an intelligent face, seated on a lion; a crown, a flower garland, a silk scarf; four arms: the upper right hand holds a sword, the upper left a round shield, the lower left a mace, the lower right is open in giving; one bright star above him. Colours: fresh green skin (#4fae5a); bright yellow silk (#f6b91a) and an emerald scarf (#119a5b); a tawny golden lion, a garland of yellow flowers, a glowing green star. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

### Brihaspati (Jupiter)

**Bṛhaspati** · बृहस्पति · plate `brihaspati.webp` · 4:5 · 1024x1280

```text
Bṛhaspati (Brihaspati), the planet Jupiter and teacher of the gods, a dignified bearded sage seated cross-legged on a lotus; hair tied in a high knot, a sacred thread, a plain robe; four arms: the upper right hand holds a string of prayer beads, the upper left a staff, the lower left a water pot, the lower right is open in giving; a closed palm-leaf manuscript lies before him, one bright star above. Colours: golden skin (#f0b45c); a turmeric-yellow robe (#f6b91a) edged with orange (#f58220); a bright pink lotus (#f277a8), a glowing yellow star (#ffd23f). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

Medallion `/assets/canon/figures/brihaspati.webp` · 1:1 · 1024x1024

```text
Bṛhaspati, teacher of the gods, a wise broad-browed sage with a full beard and hair in a high knot, one bright star above his head. Colours: golden skin (#f0b45c); a turmeric-yellow robe (#f6b91a) edged with orange (#f58220); a glowing yellow star. Style: a circular gold medallion with the portrait in vivid enamel, like fine Indian mīnākārī jewellery: glossy, saturated enamel colour on skin, clothes and flowers, held between fine engraved gold outlines, inside a beaded gold rim; gold sunburst rays behind the head; classical Indian temple-sculpture proportions, a dignified expression; outside the circle fully transparent (or pure black). No lettering, watermark or border.
```

### Shukra (Venus)

**Śukra** · शुक्र · plate `shukra.webp` · 4:5 · 1024x1280

```text
Śukra (Shukra), the planet Venus and teacher of the asuras, a lean white-bearded sage seated beside a white horse; hair tied in a knot, a sacred thread, a white robe; four arms: the upper right hand holds a staff, the upper left a string of prayer beads, the lower left a water pot, the lower right is open in giving; the evening star shines large above him. Colours: bright fair skin (#f6dcc4) and a white beard; a white robe with a broad sky-blue border (#4aa3e8); a snow-white horse in ruby harness (#b3123b), a brilliant star with pale blue and rose rays. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

Medallion `/assets/canon/figures/shukra.webp` · 1:1 · 1024x1024

```text
Śukra, teacher of the asuras, a lean sharp-eyed sage with a long white beard and hair in a knot, the evening star large behind his head. Colours: bright fair skin (#f6dcc4) and a white beard; a white robe with a broad sky-blue border (#4aa3e8); a brilliant star with pale blue and rose rays. Style: a circular gold medallion with the portrait in vivid enamel, like fine Indian mīnākārī jewellery: glossy, saturated enamel colour on skin, clothes and flowers, held between fine engraved gold outlines, inside a beaded gold rim; gold sunburst rays behind the head; classical Indian temple-sculpture proportions, a dignified expression; outside the circle fully transparent (or pure black). No lettering, watermark or border.
```

### Shani (Saturn)

**Śani** · शनि · plate `shani.webp` · 4:5 · 1024x1280

```text
Śani (Shani), the planet Saturn, a lean dark figure seated on a great crow; a grave, slow, watchful face with lowered eyes, a plain crown, a dark cloth; four arms: the upper right hand holds an arrow, the upper left a bow, the lower left a trident, the lower right is open in giving; a thin ring of dust and small stars around him. Colours: deep sapphire-blue skin (#1f3f9a); a dark violet cloth (#7b3fc4); a glossy blue-black crow with a violet sheen, an amber glow in the ring of dust (#f6b91a). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

### Rahu

**Rāhu** · राहु · plate `rahu.webp` · 4:5 · 1024x1280

```text
Rāhu (Rahu), the demon of eclipses, as a great head and shoulders rising out of a dark cloud, with no body below; round eyes, small fangs, a curled moustache, a crown; two arms: the right hand grasps the disc of the sun, the left the crescent of the moon; the edge of the sun darkened like the start of an eclipse. Colours: smoky blue skin (#4a5f9a); a gold crown set with orange gems (#f58220); a fiery orange sun (#f58220), a silver-white moon, a deep violet cloud (#7b3fc4). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

Medallion `/assets/canon/figures/rahu.webp` · 1:1 · 1024x1024

```text
Rāhu, a fierce crowned head with round eyes and small fangs, the thin bright ring of an eclipsed sun behind it, a dark cloud where the shoulders would be. Colours: smoky blue skin (#4a5f9a); a gold crown set with orange gems (#f58220); a thin burning orange ring of sun, a deep violet cloud. Style: a circular gold medallion with the portrait in vivid enamel, like fine Indian mīnākārī jewellery: glossy, saturated enamel colour on skin, clothes and flowers, held between fine engraved gold outlines, inside a beaded gold rim; gold sunburst rays behind the head; classical Indian temple-sculpture proportions, a dignified expression; outside the circle fully transparent (or pure black). No lettering, watermark or border.
```

### Ketu

**Ketu** · केतु · plate `ketu.webp` · 4:5 · 1024x1280

```text
Ketu, the headless half of the eclipse demon, a human body with five serpent hoods where the head would be, seated on a large vulture; a broad necklace, a smoke-coloured cloth; two arms: the left hand holds a mace, the right is open in giving; the long tail of a comet curves across the stars behind him. Colours: smoky violet skin (#8a5a9f); a red and violet cloth (#c81d2b, #7b3fc4); green and gold serpent hoods (#119a5b), a russet vulture, a comet's tail from blue-white to magenta (#d81b60). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

## Ayyappa and the divine companions

### Ayyappa

**Ayyappaṉ** · अय्यप्पन् · plate `ayyappa.webp` · 4:5 · 1024x1280

```text
Ayyappaṉ (Ayyappa, Shasta) of Sabarimala, a young celibate yogi seated with both knees raised and a cloth band tied around them; a crown, a small bell on a cord at his neck, a calm face; two arms: the right hand makes the teaching gesture with thumb and forefinger joined, the left arm stretches forward over the left knee with the hand hanging down; eighteen narrow steps lead up to him, and a tiger rests at one side. Colours: warm bronze-gold skin (#d9924f); a royal-blue cloth and yoga band (#2350b8); orange lamp flames (#f58220), an orange and black tiger, a garland of marigolds and white jasmine. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

### Garuda

**Garuḍa** · गरुड · plate `garuda.webp` · 4:5 · 1024x1280

```text
Garuḍa (Garuda), king of birds and bearer of Viṣṇu, kneeling on one knee; a strong human body with great spread wings, a noble face with a hooked beak for a nose, a crown, serpents worn as armlets and necklace; two arms, the palms pressed together before the chest; clouds below, every feather drawn in fine hatching. Colours: golden skin (#f0b45c); an emerald silk dhoti (#119a5b); wings in scarlet, emerald and gold (#e0202f), bright green serpents (#3fae49), white clouds edged with rose. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; classical Indian temple-sculpture proportions, modestly draped; exactly the heads, arms and held objects named above and no others, each hand well formed, right and left being the deity's own; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

Medallion `/assets/canon/figures/garuda.webp` · 1:1 · 1024x1024

```text
Garuḍa, a noble face with a hooked beak and a crown, great wings curving up along both sides of the rim, a small serpent as a necklace. Colours: golden skin (#f0b45c); an emerald silk dhoti (#119a5b); wings in scarlet, emerald and gold, a bright green serpent. Style: a circular gold medallion with the portrait in vivid enamel, like fine Indian mīnākārī jewellery: glossy, saturated enamel colour on skin, clothes and flowers, held between fine engraved gold outlines, inside a beaded gold rim; gold sunburst rays behind the head; classical Indian temple-sculpture proportions, a dignified expression; outside the circle fully transparent (or pure black). No lettering, watermark or border.
```

### Nandi

**Nandī** · नन्दी · plate `nandi.webp` · 4:5 · 1024x1280

```text
Nandī (Nandi), the white bull of Śiva, resting with his legs folded on a carved stone plinth, seen from a three-quarter view; a rounded hump, short curved horns, a gentle alert eye, chains of small bells and flower garlands over the back; he looks toward a smooth upright liṅga that stands small in a lamplit temple doorway. Colours: a snow-white hide with soft rose shading; garlands of orange marigold and crimson flowers (#f58220, #c81d2b); gilded horns, warm orange lamplight in the doorway, a plinth of violet-blue stone (#3a36a8). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; exactly the form named above, not turned into a human figure; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

### Shesha

**Śeṣa** · शेष · plate `shesha.webp` · 4:5 · 1024x1280

```text
Śeṣa (Shesha, Ananta), the endless serpent who carries the worlds, coiled in a wide even spiral on a dark ocean; seven cobra hoods rise from one neck and open into a canopy, a small jewel shining on each, the middle hood the tallest; the seat formed by the coils is empty, and the round Earth rests on the hoods as a small engraved globe. Colours: hoods and coils shimmering from emerald to turquoise (#119a5b to #22b8c4); golden-yellow undersides (#f6b91a); a glowing ruby on each hood (#b3123b), the Earth in green and blue, a sapphire ocean (#1273b8). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour on the whole figure, skin, silk, flowers and mount, laid over fine engraved hatching that stays visible; warm light on the figure so the colours glow against the dark; burnished gold (#c9a45c to #f0d68a) on crowns, jewels and outlines; a pure black background (#0b0a08) with a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a centred, balanced composition with black space around it and a soft vignette; museum quality, reverent, timeless; an upright portrait plate with the deity whole and centred, clear margin above the crown; exactly the form named above, not turned into a human figure; a golden halo ring of fine rays behind the head; the lowest fifth quiet and dark. No lettering, watermark or border.
```

Medallion `/assets/canon/figures/shesha.webp` · 1:1 · 1024x1024

```text
Śeṣa, seven cobra hoods opening like a fan from one neck, a small jewel on each, coils filling the lower half of the circle. Colours: hoods and coils shimmering from emerald to turquoise (#119a5b to #22b8c4); golden-yellow undersides (#f6b91a); a glowing ruby on each hood. Style: a circular gold medallion with the portrait in vivid enamel, like fine Indian mīnākārī jewellery: glossy, saturated enamel colour on skin, clothes and flowers, held between fine engraved gold outlines, inside a beaded gold rim; gold sunburst rays behind the head; classical Indian temple-sculpture proportions, a dignified expression; outside the circle fully transparent (or pure black). No lettering, watermark or border.
```
