# Image prompts for symbols and sacred objects: gold accent

Prompts for 74 things often seen in Hindu tradition, from Om, the trident and palm-leaf manuscripts to sages, temples and
sacred animals, as gold engravings with one quiet accent colour. Each has two prompts: **without a background**, to place on anything, and
**with a background**, as a finished picture. They are written fresh and do not describe Viśvarūpa's own images, which have
no stated licence.

They come in two styles, with the same subjects and settings:

| Style | Look | Good for |
| --- | --- | --- |
| [Colourful](visvarupa-symbol-image-prompts.md) | Jewel tones with gold leaf | Library tiles, headings and covers |
| **Gold accent** (this page) | Gold, with one quiet accent colour | Matching [the first set](visvarupa-image-prompts.md) |

For the gods themselves, and for a prompt that redraws a picture of your own, see [the gods](visvarupa-god-image-prompts-gold-accent.md).

Machine-readable copy: [visvarupa-symbol-image-prompts-gold-accent.json](visvarupa-symbol-image-prompts-gold-accent.json), with the same
`assets[]` fields as the first set, plus `name`, `devanagari`, `setting` and a `negative` for
each picture.

All of this is written by a script. To change an entry in both styles at once, edit
[symbols.mjs](../scripts/image-prompts/symbols.mjs) and run `node scripts/image-prompts/build.mjs`. Changes made here by hand are
lost the next time it runs.

## Contents

- [Using the pictures](#using-the-pictures)
- [Before you keep an image](#before-you-keep-an-image)
- [Tool notes](#tool-notes)
- Sacred signs: [Om](#om), [Svastika](#svastika), [Shri Yantra](#shri-yantra), [Shatkona](#shatkona-six-pointed-star), [Dharma wheel](#dharma-wheel), [Shivalinga](#shivalinga), [Shalagrama stone](#shalagrama-stone), [Tilaka marks](#tilaka-marks), [Sacred footprints](#sacred-footprints), [Kirtimukha](#kirtimukha-face-of-glory)
- Weapons and emblems of the gods: [Trident](#trident-trishula), [Sudarshana discus](#sudarshana-discus), [Conch](#conch-shankha), [Mace](#mace-gada), [Vajra](#vajra-thunderbolt), [Bow and arrow](#bow-and-arrow), [Sword](#sword-khadga), [Battle axe](#battle-axe-parashu), [Noose](#noose-pasha), [Elephant goad](#elephant-goad-ankusha), [Vel](#vel-spear-of-murugan), [Damaru](#damaru-hourglass-drum), [Flute](#flute-bansuri), [Vina](#vina), [Peacock feather](#peacock-feather)
- Items of worship and learning: [Palm-leaf manuscript](#palm-leaf-manuscript), [Stylus and inkpot](#stylus-and-inkpot), [Kalasha](#kalasha-full-pot), [Clay lamp](#clay-lamp-diya), [Standing lamp](#standing-lamp-kuttuvilakku), [Arati lamp](#arati-lamp), [Temple bell](#temple-bell-ghanta), [Incense](#incense), [Worship tray](#worship-tray-puja-thali), [Kamandalu](#kamandalu-water-pot), [Rudraksha beads](#rudraksha-beads), [Fire altar](#fire-altar), [Sacrificial ladles](#sacrificial-ladles), [Coconut](#coconut), [Kumkuma and turmeric](#kumkuma-and-turmeric), [Flower garland](#flower-garland), [Mango-leaf festoon](#mango-leaf-festoon-toran), [Sacred sandals](#sacred-sandals-paduka), [Kolam](#kolam-rangoli), [Modaka sweets](#modaka-sweets), [Sacred thread](#sacred-thread)
- Sages, teachers and worshippers: [Rishi](#rishi-sage), [Rishika](#rishika-woman-sage), [Teacher and students](#teacher-and-students), [Yogi](#yogi), [Temple priest](#temple-priest), [Scribe](#scribe), [Classical dancer](#classical-dancer), [Joined hands](#joined-hands-anjali)
- Sacred plants and animals: [Lotus](#lotus), [Banyan tree](#banyan-tree), [Pipal leaf](#pipal-leaf-ashvattha), [Tulasi plant](#tulasi-plant), [Bilva leaves](#bilva-leaves), [Cow and calf](#cow-and-calf), [Temple elephant](#temple-elephant), [Peacock](#peacock), [Swan](#swan-hamsa), [Cobra](#cobra-naga), [Lion](#lion), [Makara](#makara)
- Sky, temples and sacred places: [Sun disc](#sun-disc), [Crescent moon](#crescent-moon), [South Indian temple tower](#south-indian-temple-tower-gopuram), [North Indian temple spire](#north-indian-temple-spire-shikhara), [Hermitage](#hermitage-ashrama), [River steps](#river-steps-ghat), [Mount Kailasa](#mount-kailasa), [Temple chariot](#temple-chariot-ratha)

## Using the pictures

No page shows these by itself; use them where you like. In the library, upload one as an entry's **Thumbnail**, or keep them in
Assets. The file names are only suggestions.

- **Without a background** (1:1): save as PNG or WebP. JPEG can't hold a transparent background.
- **With a background** (3:2): for a library tile, change "a landscape 3:2 plate" to "an upright 4:5 plate" in the Style sentence.
- **Another setting**: replace the Setting sentence. The rest of the prompt can stay.

## Before you keep an image

Check that no lettering has crept in, that hands have five fingers, and that countable details are right: three prongs on the
trident, eight spokes on the wheel, five wicks on the standing lamp. Customs differ between regions, so change a subject sentence to match
your own.

## Tool notes

The notes in [the first set](visvarupa-image-prompts.md#tool-notes) apply here too. In addition:

- **Transparent background**: not every tool or model can make one. If yours can't, the prompt asks for flat mid-grey, which
  suits both light and dark subjects. Remove it afterwards with any background remover, for example *Tools → Remove Background* in
  Preview on a Mac. Midjourney usually needs this step.
- **Exclusions**: each entry in the JSON has its own `negative`, and its `midjourney` line already holds the matching `--no` list.
- **One consistent set**: make one picture first until you like it, then attach it as the style reference for all the others.

## Sacred signs

### Om

**Oṃ** · ॐ

Image tools often draw this sign wrongly. Type ॐ large in a clear font, take a screenshot and attach it with the prompt. The JSON gives this entry its own exclusion lists, because the shared ones forbid letters.

Without a background · `om-gold.webp` · 1:1 · 1024x1024

```text
The sacred sign Oṃ in its Devanāgarī form, ॐ: a shape like a rounded figure 3, a curved tail sweeping out to the right from its middle, and above them a small crescent lying open upward with a single dot over it; one solid, balanced sign with the swelling and tapering strokes of a reed pen. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: sindoor orange (#dd7f3a) on the dot. No other lettering, watermark or border.
```

With a background · `om-gold-scene.webp` · 3:2 · 1536x1024

```text
The sacred sign Oṃ in its Devanāgarī form, ॐ: a shape like a rounded figure 3, a curved tail sweeping out to the right from its middle, and above them a small crescent lying open upward with a single dot over it; one solid, balanced sign with the swelling and tapering strokes of a reed pen. Setting: the sign rests on an open lotus seen from above, rings of sound spread outward from it like ripples on water, and the first light of dawn rises behind. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: sindoor orange (#dd7f3a) on the dot. No other lettering, watermark or border.
```

### Svastika

**Svastika** · स्वस्तिक

Some image tools refuse this sign because of its misuse in the last century. The level position, the four dots and the red kumkuma mark it as the Hindu one, but think about who will see it without that context.

Without a background · `svastika-gold.webp` · 1:1 · 1024x1024

```text
The Hindu svastika, the sign of good fortune drawn at doorways and on account books: an equal-armed cross standing level and upright, not tilted, each arm bent to the right at a right angle, with one round dot in each of the four quarters; painted by hand with a fingertip, the strokes slightly rounded. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: kumkuma crimson (#c4534a) in the strokes. No lettering, watermark or border.
```

With a background · `svastika-gold-scene.webp` · 3:2 · 1536x1024

```text
The Hindu svastika, the sign of good fortune drawn at doorways and on account books: an equal-armed cross standing level and upright, not tilted, each arm bent to the right at a right angle, with one round dot in each of the four quarters; painted by hand with a fingertip, the strokes slightly rounded. Setting: painted on the clean wall beside a carved wooden house door at a festival, with a string of mango leaves above and a small oil lamp on the step. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: kumkuma crimson (#c4534a) in the strokes. No lettering, watermark or border.
```

### Shri Yantra

**Śrīyantra** · श्रीयन्त्र

Image tools rarely get the triangles exactly right. When the geometry matters, attach a correct diagram and ask the tool to keep its lines.

Without a background · `shri-yantra-gold.webp` · 1:1 · 1024x1024

```text
The Śrīyantra seen straight on: nine interlocking triangles, four pointing up and five pointing down, around a single central dot; around them a ring of eight lotus petals, a ring of sixteen lotus petals, three thin circles, and a square enclosure with a gate in the middle of each side; perfectly symmetrical, precise line work. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: kumkuma crimson (#c4534a) in the central triangle. No lettering, watermark or border.
```

With a background · `shri-yantra-gold-scene.webp` · 3:2 · 1536x1024

```text
The Śrīyantra seen straight on: nine interlocking triangles, four pointing up and five pointing down, around a single central dot; around them a ring of eight lotus petals, a ring of sixteen lotus petals, three thin circles, and a square enclosure with a gate in the middle of each side; perfectly symmetrical, precise line work. Setting: engraved on a copper plate that stands on a small altar, with red hibiscus flowers, two oil lamps and a thread of incense smoke. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: kumkuma crimson (#c4534a) in the central triangle. No lettering, watermark or border.
```

### Shatkona (six-pointed star)

**Ṣaṭkoṇa** · षट्कोण

Without a background · `shatkona-gold.webp` · 1:1 · 1024x1024

```text
The ṣaṭkoṇa, a six-pointed star made of two interlaced equal triangles, one pointing up for Śiva and one pointing down for Śakti, with a small dot at the centre and a ring of lotus petals around it; perfectly symmetrical. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: muted lapis blue (#5b82b8) in the downward triangle. No lettering, watermark or border.
```

With a background · `shatkona-gold-scene.webp` · 3:2 · 1536x1024

```text
The ṣaṭkoṇa, a six-pointed star made of two interlaced equal triangles, one pointing up for Śiva and one pointing down for Śakti, with a small dot at the centre and a ring of lotus petals around it; perfectly symmetrical. Setting: drawn in coloured powder on a dark stone temple floor, with a small lamp at each of the six points. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: muted lapis blue (#5b82b8) in the downward triangle. No lettering, watermark or border.
```

### Dharma wheel

**Dharmacakra** · धर्मचक्र

Without a background · `dharma-wheel-gold.webp` · 1:1 · 1024x1024

```text
The wheel of dharma seen straight on: a carved stone wheel with eight lotus-shaped spokes, a flower at the hub, and a rim of small beads and leaf scrolls. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: amber (#d9962f) in the hub flower. No lettering, watermark or border.
```

With a background · `dharma-wheel-gold-scene.webp` · 3:2 · 1536x1024

```text
The wheel of dharma seen straight on: a carved stone wheel with eight lotus-shaped spokes, a flower at the hub, and a rim of small beads and leaf scrolls. Setting: set into the side of a stone temple built like a chariot, in low morning sun, with carved bands above and below. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: amber (#d9962f) in the hub flower. No lettering, watermark or border.
```

### Shivalinga

**Śivaliṅga** · शिवलिङ्ग

Without a background · `shivalinga-gold.webp` · 1:1 · 1024x1024

```text
A śivaliṅga: a smooth, upright, round-topped shaft of polished dark stone set in a round pedestal with a channel on one side; three level lines of white ash with a red dot in the middle, a three-part bilva leaf on top, a flower garland around the base. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: leaf green (#7fa65a) in the bilva leaf. No lettering, watermark or border.
```

With a background · `shivalinga-gold-scene.webp` · 3:2 · 1536x1024

```text
A śivaliṅga: a smooth, upright, round-topped shaft of polished dark stone set in a round pedestal with a channel on one side; three level lines of white ash with a red dot in the middle, a three-part bilva leaf on top, a flower garland around the base. Setting: in the small dark inner room of a temple, a copper pot hangs above and lets water fall drop by drop, with rows of oil lamps along the walls. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: leaf green (#7fa65a) in the bilva leaf. No lettering, watermark or border.
```

### Shalagrama stone

**Śālagrāma** · शालग्राम

Without a background · `shalagrama-gold.webp` · 1:1 · 1024x1024

```text
A śālagrāma, the sacred stone of Viṣṇu: a smooth, round, glossy black river stone with a natural opening in which the ribbed spiral of a fossil shell can be seen. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: amber (#d9962f) in the fossil spiral. No lettering, watermark or border.
```

With a background · `shalagrama-gold-scene.webp` · 3:2 · 1536x1024

```text
A śālagrāma, the sacred stone of Viṣṇu: a smooth, round, glossy black river stone with a natural opening in which the ribbed spiral of a fossil shell can be seen. Setting: on a small round seat of silver with fresh tulasī leaves, beside a clear mountain river among pebbles. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: amber (#d9962f) in the fossil spiral. No lettering, watermark or border.
```

### Tilaka marks

**Tilaka** · तिलक

Without a background · `tilaka-gold.webp` · 1:1 · 1024x1024

```text
Two traditional forehead marks side by side, shown as painted marks only, without a face: on the left three level lines of white ash with a red dot in the middle, on the right a tall white mark like a narrow letter U with one upright red line inside it. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: kumkuma crimson (#c4534a) in the dot and the upright line. No lettering, watermark or border.
```

With a background · `tilaka-gold-scene.webp` · 3:2 · 1536x1024

```text
Two traditional forehead marks side by side, shown as painted marks only, without a face: on the left three level lines of white ash with a red dot in the middle, on the right a tall white mark like a narrow letter U with one upright red line inside it. Setting: painted on two smooth river stones, with three small brass bowls of white ash, sandalwood paste and red kumkuma in front. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: kumkuma crimson (#c4534a) in the dot and the upright line. No lettering, watermark or border.
```

### Sacred footprints

**Pādacihna** · पादचिह्न

Without a background · `sacred-footprints-gold.webp` · 1:1 · 1024x1024

```text
A pair of small sacred footprints seen from above, side by side, each sole marked with a tiny lotus, a conch and a discus, the toes shown as round dots. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: kumkuma crimson (#c4534a) in the footprints. No lettering, watermark or border.
```

With a background · `sacred-footprints-gold-scene.webp` · 3:2 · 1536x1024

```text
A pair of small sacred footprints seen from above, side by side, each sole marked with a tiny lotus, a conch and a discus, the toes shown as round dots. Setting: painted on the threshold of a house on the night of Dīpāvalī, a trail of the same footprints leading in between two rows of clay lamps. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: kumkuma crimson (#c4534a) in the footprints. No lettering, watermark or border.
```

### Kirtimukha (face of glory)

**Kīrtimukha** · कीर्तिमुख

Without a background · `kirtimukha-gold.webp` · 1:1 · 1024x1024

```text
A kīrtimukha, the guardian face above temple doors: a lion-like face with bulging round eyes, curling horns and brows, a broad nose, an open mouth with no lower jaw, and strings of pearls and leaf scrolls streaming out from both sides of the mouth. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: amber (#d9962f) in the eyes. No lettering, watermark or border.
```

With a background · `kirtimukha-gold-scene.webp` · 3:2 · 1536x1024

```text
A kīrtimukha, the guardian face above temple doors: a lion-like face with bulging round eyes, curling horns and brows, a broad nose, an open mouth with no lower jaw, and strings of pearls and leaf scrolls streaming out from both sides of the mouth. Setting: at the top of a carved stone temple arch, with a line of hanging bells below it and lamplight rising from the doorway. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: amber (#d9962f) in the eyes. No lettering, watermark or border.
```

## Weapons and emblems of the gods

### Trident (trishula)

**Triśūla** · त्रिशूल

Without a background · `trident-gold.webp` · 1:1 · 1024x1024

```text
A trident standing upright: three pointed, leaf-shaped prongs, the middle one tallest and the outer two curving outward, a jewelled collar below them, a long straight shaft, and a small hourglass drum tied to the shaft with a cord and a strip of cloth. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: kumkuma crimson (#c4534a) in the strip of cloth. No lettering, watermark or border.
```

With a background · `trident-gold-scene.webp` · 3:2 · 1536x1024

```text
A trident standing upright: three pointed, leaf-shaped prongs, the middle one tallest and the outer two curving outward, a jewelled collar below them, a long straight shaft, and a small hourglass drum tied to the shaft with a cord and a strip of cloth. Setting: planted in snow on a mountain ledge at night, a thin crescent moon directly above it and the peaks of Kailāsa behind. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: kumkuma crimson (#c4534a) in the strip of cloth. No lettering, watermark or border.
```

### Sudarshana discus

**Sudarśanacakra** · सुदर्शनचक्र

Without a background · `sudarshana-discus-gold.webp` · 1:1 · 1024x1024

```text
The Sudarśana discus of Viṣṇu seen straight on: a flat metal ring with a finely toothed rim, eight curved spokes around a jewelled hub, and small tongues of flame all around the edge. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: amber (#d9962f) in the flames. No lettering, watermark or border.
```

With a background · `sudarshana-discus-gold-scene.webp` · 3:2 · 1536x1024

```text
The Sudarśana discus of Viṣṇu seen straight on: a flat metal ring with a finely toothed rim, eight curved spokes around a jewelled hub, and small tongues of flame all around the edge. Setting: spinning through a dark storm sky, with curved lines of light trailing behind it and clouds parting on both sides. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: amber (#d9962f) in the flames. No lettering, watermark or border.
```

### Conch (shankha)

**Śaṅkha** · शङ्ख

Without a background · `conch-gold.webp` · 1:1 · 1024x1024

```text
A sacred conch shell lying at a slight angle: a white spiral shell with fine ridges, a smooth pink opening, a gold cap on the pointed end and a gold band with small jewels along the lip. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: lotus pink (#d58a9d) in the opening of the shell. No lettering, watermark or border.
```

With a background · `conch-gold-scene.webp` · 3:2 · 1536x1024

```text
A sacred conch shell lying at a slight angle: a white spiral shell with fine ridges, a smooth pink opening, a gold cap on the pointed end and a gold band with small jewels along the lip. Setting: on wet sand at the edge of the ocean at sunrise, a thin sheet of foam sliding around it. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: lotus pink (#d58a9d) in the opening of the shell. No lettering, watermark or border.
```

### Mace (gada)

**Gadā** · गदा

Without a background · `mace-gold.webp` · 1:1 · 1024x1024

```text
A ceremonial mace standing upright: a heavy round head with deep ribs and a small spire on top, a collar of lotus petals, a straight shaft with engraved bands and a rounded grip. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: muted lapis blue (#5b82b8) in the enamel bands. No lettering, watermark or border.
```

With a background · `mace-gold-scene.webp` · 3:2 · 1536x1024

```text
A ceremonial mace standing upright: a heavy round head with deep ribs and a small spire on top, a collar of lotus petals, a straight shaft with engraved bands and a rounded grip. Setting: on a stone plinth in front of a carved temple pillar, an oil lamp burning on each side. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: muted lapis blue (#5b82b8) in the enamel bands. No lettering, watermark or border.
```

### Vajra (thunderbolt)

**Vajra** · वज्र

Without a background · `vajra-gold.webp` · 1:1 · 1024x1024

```text
A vajra, the thunderbolt of Indra: a short metal sceptre with a round grip in the middle and, at each end, four curved prongs that close like a bud around a central spike, lotus petals at the base of the prongs. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: muted lapis blue (#5b82b8) along the prongs. No lettering, watermark or border.
```

With a background · `vajra-gold-scene.webp` · 3:2 · 1536x1024

```text
A vajra, the thunderbolt of Indra: a short metal sceptre with a round grip in the middle and, at each end, four curved prongs that close like a bud around a central spike, lotus petals at the base of the prongs. Setting: floating upright in a break between storm clouds, one fine fork of lightning running down on each side and rain in thin lines. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: muted lapis blue (#5b82b8) along the prongs. No lettering, watermark or border.
```

### Bow and arrow

**Dhanus** · धनुस्

Without a background · `bow-and-arrow-gold.webp` · 1:1 · 1024x1024

```text
A great recurved bow, strung, with one arrow laid across it: long curved limbs bound with engraved gold bands, small bells at the tips, a wrapped grip, an arrow with a leaf-shaped head and neat feathers. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: forest green (#61a072) on the grip and feathers. No lettering, watermark or border.
```

With a background · `bow-and-arrow-gold-scene.webp` · 3:2 · 1536x1024

```text
A great recurved bow, strung, with one arrow laid across it: long curved limbs bound with engraved gold bands, small bells at the tips, a wrapped grip, an arrow with a leaf-shaped head and neat feathers. Setting: leaning against a stone slab in a forest clearing, a quiver full of arrows beside it and sunbeams falling through the trees. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: forest green (#61a072) on the grip and feathers. No lettering, watermark or border.
```

### Sword (khadga)

**Khaḍga** · खड्ग

Without a background · `sword-gold.webp` · 1:1 · 1024x1024

```text
A khaḍga, the old Indian temple sword, standing upright: a broad blade that widens toward a curved tip, a line of flame scrolls engraved along it, a cup-shaped guard a disc pommel with a short spike, and a silk tassel hanging from the hilt. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: kumkuma crimson (#c4534a) in the tassel. No lettering, watermark or border.
```

With a background · `sword-gold-scene.webp` · 3:2 · 1536x1024

```text
A khaḍga, the old Indian temple sword, standing upright: a broad blade that widens toward a curved tip, a line of flame scrolls engraved along it, a cup-shaped guard a disc pommel with a short spike, and a silk tassel hanging from the hilt. Setting: set upright in a low carved stand on folded silk, before a small altar on the day weapons are honoured, with hibiscus flowers and a row of lamps. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: kumkuma crimson (#c4534a) in the tassel. No lettering, watermark or border.
```

### Battle axe (parashu)

**Paraśu** · परशु

Without a background · `battle-axe-gold.webp` · 1:1 · 1024x1024

```text
A paraśu, the battle axe of Śiva and Paraśurāma: a wide crescent-shaped blade with an engraved sun on its face, a small point behind it, a long wooden handle wrapped with cord at the grip. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: rust (#b8663a) along the edge of the blade. No lettering, watermark or border.
```

With a background · `battle-axe-gold-scene.webp` · 3:2 · 1536x1024

```text
A paraśu, the battle axe of Śiva and Paraśurāma: a wide crescent-shaped blade with an engraved sun on its face, a small point behind it, a long wooden handle wrapped with cord at the grip. Setting: resting against an old tree stump beside a rocky seashore, the tide drawing back in long lines. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: rust (#b8663a) along the edge of the blade. No lettering, watermark or border.
```

### Noose (pasha)

**Pāśa** · पाश

Without a background · `noose-gold.webp` · 1:1 · 1024x1024

```text
A pāśa, the noose that binds and draws near: a thick twisted silk cord coiled in three even loops, ending in one open loop with a jewelled slide and a tasselled end. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: sea green (#5fa08c) in the cord. No lettering, watermark or border.
```

With a background · `noose-gold-scene.webp` · 3:2 · 1536x1024

```text
A pāśa, the noose that binds and draws near: a thick twisted silk cord coiled in three even loops, ending in one open loop with a jewelled slide and a tasselled end. Setting: laid on a lotus throne beside a folded silk cloth, in front of a dark temple niche. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: sea green (#5fa08c) in the cord. No lettering, watermark or border.
```

### Elephant goad (ankusha)

**Aṅkuśa** · अङ्कुश

Without a background · `elephant-goad-gold.webp` · 1:1 · 1024x1024

```text
An aṅkuśa, the goad that guides an elephant: a short ornamented staff with a straight spear point at the top and one curved hook beside it, a small lion's head where the hook begins, rings along the handle. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: sindoor orange (#dd7f3a) in the enamel rings. No lettering, watermark or border.
```

With a background · `elephant-goad-gold-scene.webp` · 3:2 · 1536x1024

```text
An aṅkuśa, the goad that guides an elephant: a short ornamented staff with a straight spear point at the top and one curved hook beside it, a small lion's head where the hook begins, rings along the handle. Setting: hanging on a red-painted temple wall beside a painted elephant's forehead cloth and a garland. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: sindoor orange (#dd7f3a) in the enamel rings. No lettering, watermark or border.
```

### Vel (spear of Murugan)

**Śakti, Vēl** · शक्ति

Without a background · `vel-gold.webp` · 1:1 · 1024x1024

```text
The vēl, the spear of Murugan, standing upright: a large leaf-shaped blade, broad below and narrowing to a fine point, with a red dot and three lines of ash on it, a jewelled collar, a slender shaft, a flower garland around the neck of the blade. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: peacock blue-green (#3f9c97) in the garland. No lettering, watermark or border.
```

With a background · `vel-gold-scene.webp` · 3:2 · 1536x1024

```text
The vēl, the spear of Murugan, standing upright: a large leaf-shaped blade, broad below and narrowing to a fine point, with a red dot and three lines of ash on it, a jewelled collar, a slender shaft, a flower garland around the neck of the blade. Setting: on top of a rocky hill shrine at sunrise, a peacock resting beside it and long steps leading up. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: peacock blue-green (#3f9c97) in the garland. No lettering, watermark or border.
```

### Damaru (hourglass drum)

**Ḍamaru** · डमरु

Without a background · `damaru-gold.webp` · 1:1 · 1024x1024

```text
A ḍamaru, the small hourglass drum of Śiva: two carved wooden cups with painted bands, joined at a narrow waist, tight skins on both ends, crossed cords, and two knotted strings with beads flying outward as if it had just been turned. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: rust (#b8663a) in the painted bands. No lettering, watermark or border.
```

With a background · `damaru-gold-scene.webp` · 3:2 · 1536x1024

```text
A ḍamaru, the small hourglass drum of Śiva: two carved wooden cups with painted bands, joined at a narrow waist, tight skins on both ends, crossed cords, and two knotted strings with beads flying outward as if it had just been turned. Setting: on a tiger skin in a mountain cave, sound shown as fine rings spreading from both ends. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: rust (#b8663a) in the painted bands. No lettering, watermark or border.
```

### Flute (bansuri)

**Veṇu** · वेणु

Without a background · `flute-gold.webp` · 1:1 · 1024x1024

```text
The bamboo flute of Kṛṣṇa lying at a slant: a slender flute with six finger holes and one mouth hole, bound with coloured thread, a peacock feather and a small tassel tied to one end. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: peacock blue-green (#3f9c97) in the feather. No lettering, watermark or border.
```

With a background · `flute-gold-scene.webp` · 3:2 · 1536x1024

```text
The bamboo flute of Kṛṣṇa lying at a slant: a slender flute with six finger holes and one mouth hole, bound with coloured thread, a peacock feather and a small tassel tied to one end. Setting: on a flat stone under a flowering kadamba tree beside the Yamunā on a full-moon night, a few petals fallen around it. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: peacock blue-green (#3f9c97) in the feather. No lettering, watermark or border.
```

### Vina

**Vīṇā** · वीणा

Without a background · `vina-gold.webp` · 1:1 · 1024x1024

```text
A sarasvatī vīṇā lying at a slant: a large round wooden body with a carved rosette, a long fretted neck that ends in a carved lion's head, a second small gourd under the neck, and fine strings running the whole length. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: pearl-silver (#c5cdd8) on the strings. No lettering, watermark or border.
```

With a background · `vina-gold-scene.webp` · 3:2 · 1536x1024

```text
A sarasvatī vīṇā lying at a slant: a large round wooden body with a carved rosette, a long fretted neck that ends in a carved lion's head, a second small gourd under the neck, and fine strings running the whole length. Setting: on a low carved stand by a river window at dawn, a swan on the water outside and an open palm-leaf manuscript beside it. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: pearl-silver (#c5cdd8) on the strings. No lettering, watermark or border.
```

### Peacock feather

**Mayūrapiccha** · मयूरपिच्छ

Without a background · `peacock-feather-gold.webp` · 1:1 · 1024x1024

```text
A single peacock feather in a gentle curve: a long pale quill, fine loose barbs along both sides, and one large eye at the top with its heart-shaped centre and rings. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: peacock blue-green (#3f9c97) in the eye of the feather. No lettering, watermark or border.
```

With a background · `peacock-feather-gold-scene.webp` · 3:2 · 1536x1024

```text
A single peacock feather in a gentle curve: a long pale quill, fine loose barbs along both sides, and one large eye at the top with its heart-shaped centre and rings. Setting: resting across the edge of a brass bowl of butter on a cowherd's veranda, monsoon clouds over green hills beyond. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: peacock blue-green (#3f9c97) in the eye of the feather. No lettering, watermark or border.
```

## Items of worship and learning

### Palm-leaf manuscript

**Tālapatra** · तालपत्र

Without a background · `palm-leaf-manuscript-gold.webp` · 1:1 · 1024x1024

```text
A palm-leaf manuscript, half opened: a stack of long narrow dried palm leaves threaded on a cord through one hole, the top leaves fanned out, two painted wooden covers, and rows of fine engraved strokes that suggest writing without forming any letters; an iron stylus lies beside it. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: kumkuma crimson (#c4534a) in the cord. No lettering, watermark or border.
```

With a background · `palm-leaf-manuscript-gold-scene.webp` · 3:2 · 1536x1024

```text
A palm-leaf manuscript, half opened: a stack of long narrow dried palm leaves threaded on a cord through one hole, the top leaves fanned out, two painted wooden covers, and rows of fine engraved strokes that suggest writing without forming any letters; an iron stylus lies beside it. Setting: on a low wooden reading stand in a hermitage at night, a small oil lamp beside it and shelves of tied manuscript bundles in the shadows. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: kumkuma crimson (#c4534a) in the cord. No lettering, watermark or border.
```

### Stylus and inkpot

**Lekhanī** · लेखनी

Without a background · `stylus-and-inkpot-gold.webp` · 1:1 · 1024x1024

```text
A scribe's tools together: a slender iron stylus with a decorated handle, a cut reed pen, a small round brass inkpot with enamel bands and a hinged lid, and one blank palm leaf. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: muted lapis blue (#5b82b8) in the enamel. No lettering, watermark or border.
```

With a background · `stylus-and-inkpot-gold-scene.webp` · 3:2 · 1536x1024

```text
A scribe's tools together: a slender iron stylus with a decorated handle, a cut reed pen, a small round brass inkpot with enamel bands and a hinged lid, and one blank palm leaf. Setting: on a scribe's low sloping desk by an open window in the morning, a pile of blank palm leaves and a folded cloth beside them. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: muted lapis blue (#5b82b8) in the enamel. No lettering, watermark or border.
```

### Kalasha (full pot)

**Pūrṇakalaśa** · पूर्णकलश

Without a background · `kalasha-gold.webp` · 1:1 · 1024x1024

```text
A pūrṇakalaśa, the full pot of plenty: a round metal pot with a narrow neck, a ring of fresh mango leaves standing around its mouth, a coconut tied with a silk ribbon resting on top, a cotton thread wound around the body in a criss-cross net, and a small red mark on the front. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: leaf green (#7fa65a) in the mango leaves. No lettering, watermark or border.
```

With a background · `kalasha-gold-scene.webp` · 3:2 · 1536x1024

```text
A pūrṇakalaśa, the full pot of plenty: a round metal pot with a narrow neck, a ring of fresh mango leaves standing around its mouth, a coconut tied with a silk ribbon resting on top, a cotton thread wound around the body in a criss-cross net, and a small red mark on the front. Setting: on a heap of rice grains over a floor pattern of coloured powder, at the entrance of a decorated wedding pavilion. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: leaf green (#7fa65a) in the mango leaves. No lettering, watermark or border.
```

### Clay lamp (diya)

**Dīpa** · दीप

Without a background · `clay-lamp-gold.webp` · 1:1 · 1024x1024

```text
A small clay oil lamp seen slightly from above: a shallow round bowl pinched into a lip on one side, a cotton wick lying in the oil, one steady, leaf-shaped flame, and a simple painted pattern around the rim. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: amber (#d9962f) in the flame. No lettering, watermark or border.
```

With a background · `clay-lamp-gold-scene.webp` · 3:2 · 1536x1024

```text
A small clay oil lamp seen slightly from above: a shallow round bowl pinched into a lip on one side, a cotton wick lying in the oil, one steady, leaf-shaped flame, and a simple painted pattern around the rim. Setting: one of many lamps along the edge of a dark river at dusk, their reflections standing in the water. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: amber (#d9962f) in the flame. No lettering, watermark or border.
```

### Standing lamp (kuttuvilakku)

**Dīpastambha** · दीपस्तम्भ

Without a background · `standing-lamp-gold.webp` · 1:1 · 1024x1024

```text
A tall South Indian brass standing lamp: a broad stepped base, a slender ringed column, a round oil dish with five wicks alight, and a small swan at the top; a string of jasmine wound around the column. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: amber (#d9962f) in the five flames. No lettering, watermark or border.
```

With a background · `standing-lamp-gold-scene.webp` · 3:2 · 1536x1024

```text
A tall South Indian brass standing lamp: a broad stepped base, a slender ringed column, a round oil dish with five wicks alight, and a small swan at the top; a string of jasmine wound around the column. Setting: in front of the closed carved doors of a shrine at evening worship, a kōlam drawn on the floor around its base. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: amber (#d9962f) in the five flames. No lettering, watermark or border.
```

### Arati lamp

**Ārātrika** · आरात्रिक

Without a background · `arati-lamp-gold.webp` · 1:1 · 1024x1024

```text
A brass āratī lamp with a cobra-shaped handle: tiers of small wick cups rising in a pyramid, every wick alight, the flames leaning slightly as if the lamp were being moved in a circle. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: amber (#d9962f) in the flames. No lettering, watermark or border.
```

With a background · `arati-lamp-gold-scene.webp` · 3:2 · 1536x1024

```text
A brass āratī lamp with a cobra-shaped handle: tiers of small wick cups rising in a pyramid, every wick alight, the flames leaning slightly as if the lamp were being moved in a circle. Setting: being waved in front of a flower-covered shrine, its path left as one glowing ring in the air, incense smoke curling behind; no person shown. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: amber (#d9962f) in the flames. No lettering, watermark or border.
```

### Temple bell (ghanta)

**Ghaṇṭā** · घण्टा

Without a background · `temple-bell-gold.webp` · 1:1 · 1024x1024

```text
A hand bell used in worship: a wide-mouthed brass bell with engraved bands, a handle topped by a small kneeling Garuḍa with spread wings, the clapper just visible below the rim. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: sea green (#5fa08c) in Garuḍa's wings. No lettering, watermark or border.
```

With a background · `temple-bell-gold-scene.webp` · 3:2 · 1536x1024

```text
A hand bell used in worship: a wide-mouthed brass bell with engraved bands, a handle topped by a small kneeling Garuḍa with spread wings, the clapper just visible below the rim. Setting: under a row of large hanging bells in a stone temple hall, morning light falling between the pillars. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: sea green (#5fa08c) in Garuḍa's wings. No lettering, watermark or border.
```

### Incense

**Dhūpa** · धूप

Without a background · `incense-gold.webp` · 1:1 · 1024x1024

```text
A small brass incense burner shaped like a lotus, three thin incense sticks standing in it with glowing tips, and one ribbon of smoke rising in slow, even curls. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: dawn rose (#d9896c) on the glowing tips. No lettering, watermark or border.
```

With a background · `incense-gold-scene.webp` · 3:2 · 1536x1024

```text
A small brass incense burner shaped like a lotus, three thin incense sticks standing in it with glowing tips, and one ribbon of smoke rising in slow, even curls. Setting: on the step of a small household shrine at dawn, a window with a carved lattice behind it. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: dawn rose (#d9896c) on the glowing tips. No lettering, watermark or border.
```

### Worship tray (puja thali)

**Pūjāsthālī** · पूजास्थाली

Without a background · `worship-tray-gold.webp` · 1:1 · 1024x1024

```text
A round metal worship tray seen from above at a slight angle, neatly arranged: a small lit lamp, a heap of red kumkuma, a heap of yellow turmeric, white rice grains, a small bell, betel leaves, a banana and fresh flowers. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: kumkuma crimson (#c4534a) in the heap of kumkuma. No lettering, watermark or border.
```

With a background · `worship-tray-gold-scene.webp` · 3:2 · 1536x1024

```text
A round metal worship tray seen from above at a slight angle, neatly arranged: a small lit lamp, a heap of red kumkuma, a heap of yellow turmeric, white rice grains, a small bell, betel leaves, a banana and fresh flowers. Setting: on a low wooden stool covered with silk in front of a household shrine on a festival morning. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: kumkuma crimson (#c4534a) in the heap of kumkuma. No lettering, watermark or border.
```

### Kamandalu (water pot)

**Kamaṇḍalu** · कमण्डलु

Without a background · `kamandalu-gold.webp` · 1:1 · 1024x1024

```text
A kamaṇḍalu, the water pot of ascetics: a rounded pot with a short curved spout, a flat lid with a small knob and a high arched handle, engraved with a band of lotuses. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: ochre saffron (#d4a54b) in the lotus frieze. No lettering, watermark or border.
```

With a background · `kamandalu-gold-scene.webp` · 3:2 · 1536x1024

```text
A kamaṇḍalu, the water pot of ascetics: a rounded pot with a short curved spout, a flat lid with a small knob and a high arched handle, engraved with a band of lotuses. Setting: beside a folded deerskin and a wooden staff on a river bank, the first sun on the water. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: ochre saffron (#d4a54b) in the lotus frieze. No lettering, watermark or border.
```

### Rudraksha beads

**Rudrākṣamālā** · रुद्राक्षमाला

Without a background · `rudraksha-beads-gold.webp` · 1:1 · 1024x1024

```text
A string of rudrākṣa prayer beads laid in a loose, open loop: round beads with deep natural grooves, small gold caps between them, one larger bead at the join and a silk tassel. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: rust (#b8663a) in the tassel. No lettering, watermark or border.
```

With a background · `rudraksha-beads-gold-scene.webp` · 3:2 · 1536x1024

```text
A string of rudrākṣa prayer beads laid in a loose, open loop: round beads with deep natural grooves, small gold caps between them, one larger bead at the join and a silk tassel. Setting: on a folded saffron cloth beside a small heap of white ash and three bilva leaves, a stone step wet with dew. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: rust (#b8663a) in the tassel. No lettering, watermark or border.
```

### Fire altar

**Yajñakuṇḍa** · यज्ञकुण्ड

Without a background · `fire-altar-gold.webp` · 1:1 · 1024x1024

```text
A square fire altar of stepped bricks, wider at the top than at the bottom, with neatly stacked wood inside and tall, clear flames rising to a single point, painted patterns on the steps. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: amber (#d9962f) in the flames. No lettering, watermark or border.
```

With a background · `fire-altar-gold-scene.webp` · 3:2 · 1536x1024

```text
A square fire altar of stepped bricks, wider at the top than at the bottom, with neatly stacked wood inside and tall, clear flames rising to a single point, painted patterns on the steps. Setting: in an open thatched pavilion in a forest at dawn, pots of ghee, wooden ladles and bundles of kuśa grass set around it, smoke rising straight up. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: amber (#d9962f) in the flames. No lettering, watermark or border.
```

### Sacrificial ladles

**Sruk, Sruva** · स्रुक्, स्रुव

Without a background · `sacrificial-ladles-gold.webp` · 1:1 · 1024x1024

```text
Two wooden ladles of the Vedic fire rite, crossed: a long sruk with a beak-shaped bowl and a short sruva with a small round bowl, plain polished wood with carved handles, a thread of golden ghee falling from the lip of one. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: amber (#d9962f) in the ghee. No lettering, watermark or border.
```

With a background · `sacrificial-ladles-gold-scene.webp` · 3:2 · 1536x1024

```text
Two wooden ladles of the Vedic fire rite, crossed: a long sruk with a beak-shaped bowl and a short sruva with a small round bowl, plain polished wood with carved handles, a thread of golden ghee falling from the lip of one. Setting: above the flames of a brick altar, a bundle of kuśa grass and a clay pot at the edge; no hands shown. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: amber (#d9962f) in the ghee. No lettering, watermark or border.
```

### Coconut

**Nārikela** · नारिकेल

Without a background · `coconut-gold.webp` · 1:1 · 1024x1024

```text
A coconut offered in worship: one whole husked coconut with a tuft of fibre on top and a red mark, and beside it another broken cleanly into two white halves. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: kumkuma crimson (#c4534a) in the red mark. No lettering, watermark or border.
```

With a background · `coconut-gold-scene.webp` · 3:2 · 1536x1024

```text
A coconut offered in worship: one whole husked coconut with a tuft of fibre on top and a red mark, and beside it another broken cleanly into two white halves. Setting: on a banana leaf on temple steps, with flowers, a lit lump of camphor and a small bell. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: kumkuma crimson (#c4534a) in the red mark. No lettering, watermark or border.
```

### Kumkuma and turmeric

**Haridrākuṅkuma** · हरिद्राकुङ्कुम

Without a background · `kumkuma-and-turmeric-gold.webp` · 1:1 · 1024x1024

```text
A pair of small footed metal cups joined by one handle, one heaped with red kumkuma powder and the other with yellow turmeric powder, a few grains spilled at the foot. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: kumkuma crimson (#c4534a) in the kumkuma. No lettering, watermark or border.
```

With a background · `kumkuma-and-turmeric-gold-scene.webp` · 3:2 · 1536x1024

```text
A pair of small footed metal cups joined by one handle, one heaped with red kumkuma powder and the other with yellow turmeric powder, a few grains spilled at the foot. Setting: on a carved wooden chest beside glass bangles, jasmine and a folded silk sari. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: kumkuma crimson (#c4534a) in the kumkuma. No lettering, watermark or border.
```

### Flower garland

**Mālā** · माला

Without a background · `flower-garland-gold.webp` · 1:1 · 1024x1024

```text
A thick temple flower garland in a wide U shape: tightly strung marigolds, white jasmine, red roses and green leaves in even bands, with a round pendant of flowers at the lowest point. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: ochre saffron (#d4a54b) in the marigolds. No lettering, watermark or border.
```

With a background · `flower-garland-gold-scene.webp` · 3:2 · 1536x1024

```text
A thick temple flower garland in a wide U shape: tightly strung marigolds, white jasmine, red roses and green leaves in even bands, with a round pendant of flowers at the lowest point. Setting: hanging across the carved stone doorway of a temple, lamps glowing in the dark inside. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: ochre saffron (#d4a54b) in the marigolds. No lettering, watermark or border.
```

### Mango-leaf festoon (toran)

**Toraṇa** · तोरण

Without a background · `mango-leaf-festoon-gold.webp` · 1:1 · 1024x1024

```text
A door festoon of fresh mango leaves hung side by side on a cord, a marigold flower between each pair of leaves, small tassels at both ends, curving slightly in the middle. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: leaf green (#7fa65a) in the leaves. No lettering, watermark or border.
```

With a background · `mango-leaf-festoon-gold-scene.webp` · 3:2 · 1536x1024

```text
A door festoon of fresh mango leaves hung side by side on a cord, a marigold flower between each pair of leaves, small tassels at both ends, curving slightly in the middle. Setting: over the painted wooden door of a village house on New Year's morning, a floor pattern in front of the step. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: leaf green (#7fa65a) in the leaves. No lettering, watermark or border.
```

### Sacred sandals (paduka)

**Pādukā** · पादुका

Without a background · `wooden-sandals-gold.webp` · 1:1 · 1024x1024

```text
A pair of sacred sandals side by side, seen from slightly above: carved wooden soles shaped like long feet, one upright toe knob on each topped by a small lotus bud, engraved vine borders. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: forest green (#61a072) in the vine borders. No lettering, watermark or border.
```

With a background · `wooden-sandals-gold-scene.webp` · 3:2 · 1536x1024

```text
A pair of sacred sandals side by side, seen from slightly above: carved wooden soles shaped like long feet, one upright toe knob on each topped by a small lotus bud, engraved vine borders. Setting: on a cushion on an empty royal throne under a white parasol, as Bharata placed the sandals of Rāma. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: forest green (#61a072) in the vine borders. No lettering, watermark or border.
```

### Kolam (rangoli)

**Raṅgavallī** · रङ्गवल्ली

Without a background · `kolam-gold.webp` · 1:1 · 1024x1024

```text
A kōlam seen from directly above: one continuous looping line of white rice flour woven around an even grid of dots into an eight-petalled lotus, filled with coloured powder, perfectly symmetrical. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: lotus pink (#d58a9d) in the petals. No lettering, watermark or border.
```

With a background · `kolam-gold-scene.webp` · 3:2 · 1536x1024

```text
A kōlam seen from directly above: one continuous looping line of white rice flour woven around an even grid of dots into an eight-petalled lotus, filled with coloured powder, perfectly symmetrical. Setting: on the swept, damp ground in front of a village house just before sunrise, a small lamp at its centre and a brass water pot at the side. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: lotus pink (#d58a9d) in the petals. No lettering, watermark or border.
```

### Modaka sweets

**Modaka** · मोदक

Without a background · `modaka-gold.webp` · 1:1 · 1024x1024

```text
A small heap of modakas, the sweets of Gaṇeśa: five plump steamed dumplings with fine pleats gathered to a point on top, on a round metal plate, one of them opened to show the golden filling. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: sindoor orange (#dd7f3a) in the filling. No lettering, watermark or border.
```

With a background · `modaka-gold-scene.webp` · 3:2 · 1536x1024

```text
A small heap of modakas, the sweets of Gaṇeśa: five plump steamed dumplings with fine pleats gathered to a point on top, on a round metal plate, one of them opened to show the golden filling. Setting: before a small Gaṇeśa shrine at festival time, with red hibiscus, blades of dūrvā grass and a curious little mouse. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: sindoor orange (#dd7f3a) in the filling. No lettering, watermark or border.
```

### Sacred thread

**Yajñopavīta** · यज्ञोपवीत

Without a background · `sacred-thread-gold.webp` · 1:1 · 1024x1024

```text
A sacred thread laid in a neat double loop: three fine strands of white cotton joined by one knot, touched with turmeric at the knot. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: turmeric yellow (#dcb13c) on the knot. No lettering, watermark or border.
```

With a background · `sacred-thread-gold-scene.webp` · 3:2 · 1536x1024

```text
A sacred thread laid in a neat double loop: three fine strands of white cotton joined by one knot, touched with turmeric at the knot. Setting: on a banana leaf with a small heap of rice, a ring of kuśa grass and a copper cup of water, ready for a boy's initiation. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: turmeric yellow (#dcb13c) on the knot. No lettering, watermark or border.
```

## Sages, teachers and worshippers

### Rishi (sage)

**Ṛṣi** · ऋषि

Without a background · `rishi-gold.webp` · 1:1 · 1024x1024

```text
An aged ṛṣi seated cross-legged on a deerskin in meditation: a long white beard, matted hair tied in a high knot, three lines of ash on the brow, a sacred thread and strings of rudrākṣa beads, a simple bark-cloth garment, eyes half closed; two arms, one hand resting on the knee with a string of beads, the other open in his lap; a water pot beside him. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow; classical Indian proportions, modestly draped, each hand well formed, exactly the hands and arms named above and no others. Accent: ochre saffron (#d4a54b) in his cloth. No lettering, watermark or border.
```

With a background · `rishi-gold-scene.webp` · 3:2 · 1536x1024

```text
An aged ṛṣi seated cross-legged on a deerskin in meditation: a long white beard, matted hair tied in a high knot, three lines of ash on the brow, a sacred thread and strings of rudrākṣa beads, a simple bark-cloth garment, eyes half closed; two arms, one hand resting on the knee with a string of beads, the other open in his lap; a water pot beside him. Setting: under a great banyan tree outside a small thatched hut at dawn, a fire altar with a thread of smoke, two deer resting nearby and a river beyond. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre; classical Indian proportions, modestly draped, each hand well formed, exactly the hands and arms named above and no others. Accent: ochre saffron (#d4a54b) in his cloth. No lettering, watermark or border.
```

### Rishika (woman sage)

**Ṛṣikā** · ऋषिका

Without a background · `rishika-gold.webp` · 1:1 · 1024x1024

```text
A ṛṣikā, a woman sage of the Vedic age, seated upright with one knee raised: silver-streaked hair in a simple knot with a flower, a plain draped garment covering the shoulders, a few beads, a clear and thoughtful face; two arms, one hand raised as she explains a point, the other holding a palm-leaf manuscript with blank leaves. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow; classical Indian proportions, modestly draped, each hand well formed, exactly the hands and arms named above and no others. Accent: sea green (#5fa08c) in the border of her garment. No lettering, watermark or border.
```

With a background · `rishika-gold-scene.webp` · 3:2 · 1536x1024

```text
A ṛṣikā, a woman sage of the Vedic age, seated upright with one knee raised: silver-streaked hair in a simple knot with a flower, a plain draped garment covering the shoulders, a few beads, a clear and thoughtful face; two arms, one hand raised as she explains a point, the other holding a palm-leaf manuscript with blank leaves. Setting: in an assembly courtyard with tall wooden pillars, a small lamp in front of her and the evening star above the roof. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre; classical Indian proportions, modestly draped, each hand well formed, exactly the hands and arms named above and no others. Accent: sea green (#5fa08c) in the border of her garment. No lettering, watermark or border.
```

### Teacher and students

**Guru, Śiṣya** · गुरु, शिष्य

Without a background · `guru-and-students-gold.webp` · 1:1 · 1024x1024

```text
A bearded teacher seated on a low platform with one hand raised in the teaching gesture, thumb and forefinger joined, and three young students with small tufts of hair seated on the ground before him, palms together, listening; each figure has two arms. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow; classical Indian proportions, modestly draped, each hand well formed, exactly the hands and arms named above and no others. Accent: ochre saffron (#d4a54b) in the teacher's robe. No lettering, watermark or border.
```

With a background · `guru-and-students-gold-scene.webp` · 3:2 · 1536x1024

```text
A bearded teacher seated on a low platform with one hand raised in the teaching gesture, thumb and forefinger joined, and three young students with small tufts of hair seated on the ground before him, palms together, listening; each figure has two arms. Setting: in a forest school under a spreading tree, thatched huts and cows behind, palm-leaf manuscripts on a stand. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre; classical Indian proportions, modestly draped, each hand well formed, exactly the hands and arms named above and no others. Accent: ochre saffron (#d4a54b) in the teacher's robe. No lettering, watermark or border.
```

### Yogi

**Yogin** · योगिन्

Without a background · `yogi-gold.webp` · 1:1 · 1024x1024

```text
A young yogi seated in the lotus posture, back perfectly straight, two arms, the hands resting on the knees with thumb and forefinger joined, eyes closed, hair tied up, a plain cloth around the waist and one string of beads; seven small lotuses in a vertical line along the spine mark the inner centres. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow; classical Indian proportions, modestly draped, each hand well formed, exactly the hands and arms named above and no others. Accent: muted violet (#9183d0) in the lotus at the crown of the head. No lettering, watermark or border.
```

With a background · `yogi-gold-scene.webp` · 3:2 · 1536x1024

```text
A young yogi seated in the lotus posture, back perfectly straight, two arms, the hands resting on the knees with thumb and forefinger joined, eyes closed, hair tied up, a plain cloth around the waist and one string of beads; seven small lotuses in a vertical line along the spine mark the inner centres. Setting: on a flat rock above a still mountain lake at sunrise, his reflection complete in the water. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre; classical Indian proportions, modestly draped, each hand well formed, exactly the hands and arms named above and no others. Accent: muted violet (#9183d0) in the lotus at the crown of the head. No lettering, watermark or border.
```

### Temple priest

**Arcaka** · अर्चक

Without a background · `priest-gold.webp` · 1:1 · 1024x1024

```text
A temple priest standing in profile and offering light: hair in a small knot at the back, a sacred thread, ash marks on the arms and brow, a pleated dhoti with a border; two arms, the right hand raising a lit āratī lamp, the left ringing a small bell. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow; classical Indian proportions, modestly draped, each hand well formed, exactly the hands and arms named above and no others. Accent: amber (#d9962f) in the lamp flames. No lettering, watermark or border.
```

With a background · `priest-gold-scene.webp` · 3:2 · 1536x1024

```text
A temple priest standing in profile and offering light: hair in a small knot at the back, a sacred thread, ash marks on the arms and brow, a pleated dhoti with a border; two arms, the right hand raising a lit āratī lamp, the left ringing a small bell. Setting: before the open doors of a shrine glowing with many lamps, flower garlands around the doorway, incense in the air. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre; classical Indian proportions, modestly draped, each hand well formed, exactly the hands and arms named above and no others. Accent: amber (#d9962f) in the lamp flames. No lettering, watermark or border.
```

### Scribe

**Lipikara** · लिपिकर

Without a background · `scribe-gold.webp` · 1:1 · 1024x1024

```text
A scribe seated on the floor at a low sloping desk, writing on a palm leaf: a neat turban, a trimmed grey beard, a shawl over one shoulder; two arms, the right hand holding an iron stylus, the left steadying the leaf; a stack of finished leaves tied with cord beside him; the leaf shows only fine strokes, no letters. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow; classical Indian proportions, modestly draped, each hand well formed, exactly the hands and arms named above and no others. Accent: kumkuma crimson (#c4534a) in the turban. No lettering, watermark or border.
```

With a background · `scribe-gold-scene.webp` · 3:2 · 1536x1024

```text
A scribe seated on the floor at a low sloping desk, writing on a palm leaf: a neat turban, a trimmed grey beard, a shawl over one shoulder; two arms, the right hand holding an iron stylus, the left steadying the leaf; a stack of finished leaves tied with cord beside him; the leaf shows only fine strokes, no letters. Setting: in a manuscript room lined with shelves of cloth-wrapped bundles, light falling from one high window. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre; classical Indian proportions, modestly draped, each hand well formed, exactly the hands and arms named above and no others. Accent: kumkuma crimson (#c4534a) in the turban. No lettering, watermark or border.
```

### Classical dancer

**Nartakī** · नर्तकी

Without a background · `temple-dancer-gold.webp` · 1:1 · 1024x1024

```text
A classical temple dancer in a still, balanced pose: knees turned out and bent, one foot flat and the other on its toes, a pleated silk costume that opens like a fan, flowers in a long braid, head ornaments and ankle bells; two arms, one hand in the lotus gesture at eye level, the other stretched out to the side. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow; classical Indian proportions, modestly draped, each hand well formed, exactly the hands and arms named above and no others. Accent: lotus pink (#d58a9d) in the silk. No lettering, watermark or border.
```

With a background · `temple-dancer-gold-scene.webp` · 3:2 · 1536x1024

```text
A classical temple dancer in a still, balanced pose: knees turned out and bent, one foot flat and the other on its toes, a pleated silk costume that opens like a fan, flowers in a long braid, head ornaments and ankle bells; two arms, one hand in the lotus gesture at eye level, the other stretched out to the side. Setting: on the stone platform of a pillared temple hall at dusk, carved dancers on the pillars behind and lamps along the edge. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre; classical Indian proportions, modestly draped, each hand well formed, exactly the hands and arms named above and no others. Accent: lotus pink (#d58a9d) in the silk. No lettering, watermark or border.
```

### Joined hands (anjali)

**Añjali** · अञ्जलि

Without a background · `joined-hands-gold.webp` · 1:1 · 1024x1024

```text
A pair of hands held palm to palm in añjali, the gesture of greeting and prayer, seen from the front, the picture of them ending at the wrists behind two rows of bangles, fingers straight and close together, a single flower held between the fingertips; exactly two hands with five fingers each. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: lotus pink (#d58a9d) in the flower. No lettering, watermark or border.
```

With a background · `joined-hands-gold-scene.webp` · 3:2 · 1536x1024

```text
A pair of hands held palm to palm in añjali, the gesture of greeting and prayer, seen from the front, the picture of them ending at the wrists behind two rows of bangles, fingers straight and close together, a single flower held between the fingertips; exactly two hands with five fingers each. Setting: raised toward the rising sun over a wide river, small lamps floating past on leaves. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: lotus pink (#d58a9d) in the flower. No lettering, watermark or border.
```

## Sacred plants and animals

### Lotus

**Padma** · पद्म

Without a background · `lotus-gold.webp` · 1:1 · 1024x1024

```text
One lotus in full bloom seen slightly from above: layered pointed petals opening evenly around a round seed head with fine stamens, a smooth curving stem and one round leaf beneath. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: lotus pink (#d58a9d) at the tips of the petals. No lettering, watermark or border.
```

With a background · `lotus-gold-scene.webp` · 3:2 · 1536x1024

```text
One lotus in full bloom seen slightly from above: layered pointed petals opening evenly around a round seed head with fine stamens, a smooth curving stem and one round leaf beneath. Setting: rising from the still water of a temple tank at sunrise, buds and broad leaves around it and the reflection of a temple tower. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: lotus pink (#d58a9d) at the tips of the petals. No lettering, watermark or border.
```

### Banyan tree

**Nyagrodha** · न्यग्रोध

Without a background · `banyan-tree-gold.webp` · 1:1 · 1024x1024

```text
A great banyan tree, whole, from roots to crown: a broad fluted trunk, wide level branches, many hanging roots that have become new trunks, dense rounded leaves and small red figs; a red and yellow thread wound around the trunk. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: forest green (#61a072) in the leaves. No lettering, watermark or border.
```

With a background · `banyan-tree-gold-scene.webp` · 3:2 · 1536x1024

```text
A great banyan tree, whole, from roots to crown: a broad fluted trunk, wide level branches, many hanging roots that have become new trunks, dense rounded leaves and small red figs; a red and yellow thread wound around the trunk. Setting: beside a village shrine with a round stone platform at its foot, small lamps between the roots, parrots in the branches and evening light. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: forest green (#61a072) in the leaves. No lettering, watermark or border.
```

### Pipal leaf (ashvattha)

**Aśvatthapatra** · अश्वत्थपत्र

Without a background · `pipal-leaf-gold.webp` · 1:1 · 1024x1024

```text
A single leaf of the sacred fig, the aśvattha: a heart-shaped leaf with a very long, thin tip, a slender stalk, and a fine, exact network of veins. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: leaf green (#7fa65a) along the veins. No lettering, watermark or border.
```

With a background · `pipal-leaf-gold-scene.webp` · 3:2 · 1536x1024

```text
A single leaf of the sacred fig, the aśvattha: a heart-shaped leaf with a very long, thin tip, a slender stalk, and a fine, exact network of veins. Setting: floating on dark, calm water at night, one drop of dew on it holding the reflection of the full moon. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: leaf green (#7fa65a) along the veins. No lettering, watermark or border.
```

### Tulasi plant

**Tulasī** · तुलसी

Without a background · `tulasi-gold.webp` · 1:1 · 1024x1024

```text
A holy basil plant, the tulasī, in a square raised masonry planter: a bushy plant with small toothed leaves and slender purple flower spikes, a small niche with a lit lamp in the front of the planter, painted lotus patterns on its sides. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: leaf green (#7fa65a) in the leaves. No lettering, watermark or border.
```

With a background · `tulasi-gold-scene.webp` · 3:2 · 1536x1024

```text
A holy basil plant, the tulasī, in a square raised masonry planter: a bushy plant with small toothed leaves and slender purple flower spikes, a small niche with a lit lamp in the front of the planter, painted lotus patterns on its sides. Setting: in the middle of a tiled house courtyard at dusk, a floor pattern around the base and a string of small lamps along the veranda. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: leaf green (#7fa65a) in the leaves. No lettering, watermark or border.
```

### Bilva leaves

**Bilvapatra** · बिल्वपत्र

Without a background · `bilva-leaves-gold.webp` · 1:1 · 1024x1024

```text
A small sprig of bilva with three leaves, each leaf made of three smooth pointed leaflets on one stalk, and one round greenish-gold fruit. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: leaf green (#7fa65a) in the leaves. No lettering, watermark or border.
```

With a background · `bilva-leaves-gold-scene.webp` · 3:2 · 1536x1024

```text
A small sprig of bilva with three leaves, each leaf made of three smooth pointed leaflets on one stalk, and one round greenish-gold fruit. Setting: resting on wet dark stone beside a copper pot of water, drops shining on the leaves; no hands shown. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: leaf green (#7fa65a) in the leaves. No lettering, watermark or border.
```

### Cow and calf

**Dhenu, Vatsa** · धेनु, वत्स

Without a background · `cow-and-calf-gold.webp` · 1:1 · 1024x1024

```text
A gentle white cow with a rounded hump, long ears and curved horns, turning her head to lick the calf that stands close against her side; a bell on a cord, a flower garland and painted horns. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: ochre saffron (#d4a54b) in the garland. No lettering, watermark or border.
```

With a background · `cow-and-calf-gold-scene.webp` · 3:2 · 1536x1024

```text
A gentle white cow with a rounded hump, long ears and curved horns, turning her head to lick the calf that stands close against her side; a bell on a cord, a flower garland and painted horns. Setting: in a green meadow by a river in the evening, dust turned golden by a herd coming home and cowherd huts behind. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: ochre saffron (#d4a54b) in the garland. No lettering, watermark or border.
```

### Temple elephant

**Gaja** · गज

Without a background · `temple-elephant-gold.webp` · 1:1 · 1024x1024

```text
A festival elephant standing in full dress, seen from the front at a slight angle: a gold forehead shield, a long embroidered cloth over the back, bells on cords, painted ears and trunk, the trunk raised in salute; one animal with four legs, two tusks and no rider. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: kumkuma crimson (#c4534a) in the cloth. No lettering, watermark or border.
```

With a background · `temple-elephant-gold-scene.webp` · 3:2 · 1536x1024

```text
A festival elephant standing in full dress, seen from the front at a slight angle: a gold forehead shield, a long embroidered cloth over the back, bells on cords, painted ears and trunk, the trunk raised in salute; one animal with four legs, two tusks and no rider. Setting: in front of a temple gate at a torchlit festival, silk parasols and peacock-feather fans rising on both sides. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: kumkuma crimson (#c4534a) in the cloth. No lettering, watermark or border.
```

### Peacock

**Mayūra** · मयूर

Without a background · `peacock-gold.webp` · 1:1 · 1024x1024

```text
A peacock seen from the front with its tail fully open in a wide, even fan of eyed feathers, a slender curved neck, a small crest and one foot lifted as if dancing. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: peacock blue-green (#3f9c97) in the eyes of the feathers. No lettering, watermark or border.
```

With a background · `peacock-gold-scene.webp` · 3:2 · 1536x1024

```text
A peacock seen from the front with its tail fully open in a wide, even fan of eyed feathers, a slender curved neck, a small crest and one foot lifted as if dancing. Setting: on a palace garden terrace as the first monsoon clouds gather, a few raindrops falling and flowering trees behind. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: peacock blue-green (#3f9c97) in the eyes of the feathers. No lettering, watermark or border.
```

### Swan (hamsa)

**Haṃsa** · हंस

Without a background · `swan-gold.webp` · 1:1 · 1024x1024

```text
A haṃsa, the sacred swan, gliding in profile: a long curved neck, wings slightly raised, a tail of scrolling feathers in the style of temple carvings, and a string of pearls held in its beak. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: pearl-silver (#c5cdd8) on the feathers. No lettering, watermark or border.
```

With a background · `swan-gold-scene.webp` · 3:2 · 1536x1024

```text
A haṃsa, the sacred swan, gliding in profile: a long curved neck, wings slightly raised, a tail of scrolling feathers in the style of temple carvings, and a string of pearls held in its beak. Setting: on Lake Mānasa among lotuses, snow mountains reflected in the water. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: pearl-silver (#c5cdd8) on the feathers. No lettering, watermark or border.
```

### Cobra (naga)

**Nāga** · नाग

Without a background · `cobra-gold.webp` · 1:1 · 1024x1024

```text
A sacred cobra rising from three even coils with its hood spread, seen from the front: fine regular scales, the spectacle mark on the hood, a small jewel on its head, a calm, watchful look. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: sea green (#5fa08c) in the hood. No lettering, watermark or border.
```

With a background · `cobra-gold-scene.webp` · 3:2 · 1536x1024

```text
A sacred cobra rising from three even coils with its hood spread, seen from the front: fine regular scales, the spectacle mark on the hood, a small jewel on its head, a calm, watchful look. Setting: beside an old carved serpent stone under a tree, with offerings of milk, turmeric and flowers. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: sea green (#5fa08c) in the hood. No lettering, watermark or border.
```

### Lion

**Siṃha** · सिंह

Without a background · `lion-gold.webp` · 1:1 · 1024x1024

```text
A lion seated upright in the manner of temple guardians: a broad chest, one forepaw raised, a mane of tight, even curls, round eyes, an open mouth and a tail that curves up behind. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: amber (#d9962f) in the mane. No lettering, watermark or border.
```

With a background · `lion-gold-scene.webp` · 3:2 · 1536x1024

```text
A lion seated upright in the manner of temple guardians: a broad chest, one forepaw raised, a mane of tight, even curls, round eyes, an open mouth and a tail that curves up behind. Setting: beside the bottom step of a hill temple of the Goddess, red flags flying above and mountains behind. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: amber (#d9962f) in the mane. No lettering, watermark or border.
```

### Makara

**Makara** · मकर

Without a background · `makara-gold.webp` · 1:1 · 1024x1024

```text
A makara, the water creature of temple carvings, in profile: crocodile jaws, a short raised trunk, small round ears, lion-like forelegs, a scaled body and a great tail that breaks into curling leaf scrolls, a string of pearls falling from its mouth. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: sea green (#5fa08c) in the scales. No lettering, watermark or border.
```

With a background · `makara-gold-scene.webp` · 3:2 · 1536x1024

```text
A makara, the water creature of temple carvings, in profile: crocodile jaws, a short raised trunk, small round ears, lion-like forelegs, a scaled body and a great tail that breaks into curling leaf scrolls, a string of pearls falling from its mouth. Setting: rising out of swirling river water below the spout of a carved stone fountain. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: sea green (#5fa08c) in the scales. No lettering, watermark or border.
```

## Sky, temples and sacred places

### Sun disc

**Sūryabimba** · सूर्यबिम्ब

Without a background · `sun-gold.webp` · 1:1 · 1024x1024

```text
A sun disc with a calm human face at its centre: a round face with a small forehead mark and a slight smile, framed by a ring of beads, and straight and wavy rays in turn all around it. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: solar orange (#e38d34) in the rays. No lettering, watermark or border.
```

With a background · `sun-gold-scene.webp` · 3:2 · 1536x1024

```text
A sun disc with a calm human face at its centre: a round face with a small forehead mark and a slight smile, framed by a ring of beads, and straight and wavy rays in turn all around it. Setting: rising over the ocean between two thin bands of cloud, one path of light across the water. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: solar orange (#e38d34) in the rays. No lettering, watermark or border.
```

### Crescent moon

**Candrakalā** · चन्द्रकला

Without a background · `crescent-moon-gold.webp` · 1:1 · 1024x1024

```text
A thin crescent moon lying at a slight tilt with fine engraved shading on its inner curve, one bright star close to its upper tip and a few white night-lilies below it. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: pearl-silver (#c5cdd8) on the crescent. No lettering, watermark or border.
```

With a background · `crescent-moon-gold-scene.webp` · 3:2 · 1536x1024

```text
A thin crescent moon lying at a slight tilt with fine engraved shading on its inner curve, one bright star close to its upper tip and a few white night-lilies below it. Setting: over a dark lake among mountains, the crescent reflected as a broken line of light and the lunar mansions as faint constellations above. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: pearl-silver (#c5cdd8) on the crescent. No lettering, watermark or border.
```

### South Indian temple tower (gopuram)

**Gopura** · गोपुर

Without a background · `gopuram-gold.webp` · 1:1 · 1024x1024

```text
A South Indian temple gate tower, whole and seen from the front: a tall stepped pyramid of many storeys crowded with small carved and painted figures, a barrel-shaped roof with a row of pointed finials, and a high dark doorway at the bottom. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: dawn rose (#d9896c) on the finials and the highest storey. No lettering, watermark or border.
```

With a background · `gopuram-gold-scene.webp` · 3:2 · 1536x1024

```text
A South Indian temple gate tower, whole and seen from the front: a tall stepped pyramid of many storeys crowded with small carved and painted figures, a barrel-shaped roof with a row of pointed finials, and a high dark doorway at the bottom. Setting: reflected in a large stepped temple tank at sunrise, coconut palms on both sides and birds circling. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: dawn rose (#d9896c) on the finials and the highest storey. No lettering, watermark or border.
```

### North Indian temple spire (shikhara)

**Śikhara** · शिखर

Without a background · `shikhara-gold.webp` · 1:1 · 1024x1024

```text
A North Indian stone temple, whole and seen at a slight angle: a tall curving spire built of clustered smaller spires, a ribbed round stone and a pot finial on top, a long triangular flag, a pillared porch and a flight of steps. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: sindoor orange (#dd7f3a) in the flag. No lettering, watermark or border.
```

With a background · `shikhara-gold-scene.webp` · 3:2 · 1536x1024

```text
A North Indian stone temple, whole and seen at a slight angle: a tall curving spire built of clustered smaller spires, a ribbed round stone and a pot finial on top, a long triangular flag, a pillared porch and a flight of steps. Setting: on a high platform among trees in late golden light, distant hills behind. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: sindoor orange (#dd7f3a) in the flag. No lettering, watermark or border.
```

### Hermitage (ashrama)

**Āśrama** · आश्रम

Without a background · `hermitage-gold.webp` · 1:1 · 1024x1024

```text
A small forest hermitage: one round thatched hut with a low door, a square brick fire altar with a thread of smoke, water pots on a stand, bark cloth drying on a branch and a deer lying at the door; no people. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: only the small piece of ground or water it stands on, cut out cleanly like a model, with no sky, distance or halo. Accent: ochre saffron (#d4a54b) in the drying cloth. No lettering, watermark or border.
```

With a background · `hermitage-gold-scene.webp` · 3:2 · 1536x1024

```text
A small forest hermitage: one round thatched hut with a low door, a square brick fire altar with a thread of smoke, water pots on a stand, bark cloth drying on a branch and a deer lying at the door; no people. Setting: in a clearing beside a stream in a deep forest at dawn, flowering trees all around and mist between the trunks. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: ochre saffron (#d4a54b) in the drying cloth. No lettering, watermark or border.
```

### River steps (ghat)

**Ghaṭṭa, Tīrtha** · घट्ट, तीर्थ

Without a background · `river-steps-gold.webp` · 1:1 · 1024x1024

```text
A flight of broad stone river steps going down into the water, with a small domed shrine and a leaning temple at the top, bamboo parasols, one moored wooden boat and a row of lit lamps along the lowest step; no people. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: only the small piece of ground or water it stands on, cut out cleanly like a model, with no sky, distance or halo. Accent: muted lapis blue (#5b82b8) in the water. No lettering, watermark or border.
```

With a background · `river-steps-gold-scene.webp` · 3:2 · 1536x1024

```text
A flight of broad stone river steps going down into the water, with a small domed shrine and a leaning temple at the top, bamboo parasols, one moored wooden boat and a row of lit lamps along the lowest step; no people. Setting: on the Gaṅgā at evening worship, tall old buildings rising behind and hundreds of small floating lamps on the river. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: muted lapis blue (#5b82b8) in the water. No lettering, watermark or border.
```

### Mount Kailasa

**Kailāsa** · कैलास

Without a background · `mount-kailasa-gold.webp` · 1:1 · 1024x1024

```text
Mount Kailāsa: one great snow-covered peak shaped like a rounded pyramid with level bands of rock and a long vertical cleft, standing clear on its own base of dark foothills. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: only the small piece of ground or water it stands on, cut out cleanly like a model, with no sky, distance or halo. Accent: dawn rose (#d9896c) on the summit. No lettering, watermark or border.
```

With a background · `mount-kailasa-gold-scene.webp` · 3:2 · 1536x1024

```text
Mount Kailāsa: one great snow-covered peak shaped like a rounded pyramid with level bands of rock and a long vertical cleft, standing clear on its own base of dark foothills. Setting: above Lake Mānasa at first light, a crescent moon beside the summit and a line of small prayer lamps on the shore. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: dawn rose (#d9896c) on the summit. No lettering, watermark or border.
```

### Temple chariot (ratha)

**Ratha** · रथ

Without a background · `temple-chariot-gold.webp` · 1:1 · 1024x1024

```text
A festival temple chariot, whole and seen at a slight angle: a tall carved wooden base with four large solid wheels, a high tower of cloth in stripes over wooden poles, a round top with a finial and flag, thick pulling ropes coiled in front; no people. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: kumkuma crimson (#c4534a) in the cloth. No lettering, watermark or border.
```

With a background · `temple-chariot-gold-scene.webp` · 3:2 · 1536x1024

```text
A festival temple chariot, whole and seen at a slight angle: a tall carved wooden base with four large solid wheels, a high tower of cloth in stripes over wooden poles, a round top with a finial and flag, thick pulling ropes coiled in front; no people. Setting: in a wide temple street decorated with banana plants and paper streamers on the festival morning, a temple tower at the far end. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a landscape 3:2 plate with the subject as the one clear focus in the centre. Accent: kumkuma crimson (#c4534a) in the cloth. No lettering, watermark or border.
```
