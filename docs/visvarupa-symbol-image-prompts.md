# Image prompts for symbols and sacred objects: colourful

Prompts for 74 things often seen in Hindu tradition, from Om, the trident and palm-leaf manuscripts to sages, temples and
sacred animals, as richly coloured engravings with gold leaf. Each has two prompts: **without a background**, to place on anything, and
**with a background**, as a finished picture. They are written fresh and do not describe Viśvarūpa's own images, which have
no stated licence.

They come in two styles, with the same subjects and settings:

| Style | Look | Good for |
| --- | --- | --- |
| **Colourful** (this page) | Jewel tones with gold leaf | Library tiles, headings and covers |
| [Gold accent](visvarupa-symbol-image-prompts-gold-accent.md) | Gold, with one quiet accent colour | Matching [the first set](visvarupa-image-prompts.md) |

For the gods themselves, and for a prompt that redraws a picture of your own, see [the gods](visvarupa-god-image-prompts.md).

Machine-readable copy: [visvarupa-symbol-image-prompts.json](visvarupa-symbol-image-prompts.json), with the same
`assets[]` fields as the first set (but `colours` in place of `accent`), plus `name`, `devanagari`, `setting` and a `negative` for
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
- **Another setting**: replace the Setting sentence, and the colours after "around it" with it. The rest of the prompt can stay.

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
- **Stronger or softer colour**: add "very bright, festival colours" at the end of the Colours sentence, or change "vivid, saturated
  colour" to "soft, muted colour" in the Style sentence.

## Sacred signs

### Om

**Oṃ** · ॐ

Image tools often draw this sign wrongly. Type ॐ large in a clear font, take a screenshot and attach it with the prompt. The JSON gives this entry its own exclusion lists, because the shared ones forbid letters.

Without a background · `om.webp` · 1:1 · 1024x1024

```text
The sacred sign Oṃ in its Devanāgarī form, ॐ: a shape like a rounded figure 3, a curved tail sweeping out to the right from its middle, and above them a small crescent lying open upward with a single dot over it; one solid, balanced sign with the swelling and tapering strokes of a reed pen. Colours: the sign in burnished gold filled with deep crimson enamel (#c81d2b), the crescent and dot in bright saffron (#f58220). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No other lettering, watermark or border.
```

With a background · `om-scene.webp` · 3:2 · 1536x1024

```text
The sacred sign Oṃ in its Devanāgarī form, ॐ: a shape like a rounded figure 3, a curved tail sweeping out to the right from its middle, and above them a small crescent lying open upward with a single dot over it; one solid, balanced sign with the swelling and tapering strokes of a reed pen. Setting: the sign rests on an open lotus seen from above, rings of sound spread outward from it like ripples on water, and the first light of dawn rises behind. Colours: the sign in burnished gold filled with deep crimson enamel (#c81d2b), the crescent and dot in bright saffron (#f58220); around it, bright pink lotus petals (#f277a8), ripples from turquoise to violet (#22b8c4 to #7b3fc4), an orange dawn. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No other lettering, watermark or border.
```

### Svastika

**Svastika** · स्वस्तिक

Some image tools refuse this sign because of its misuse in the last century. The level position, the four dots and the red kumkuma mark it as the Hindu one, but think about who will see it without that context.

Without a background · `svastika.webp` · 1:1 · 1024x1024

```text
The Hindu svastika, the sign of good fortune drawn at doorways and on account books: an equal-armed cross standing level and upright, not tilted, each arm bent to the right at a right angle, with one round dot in each of the four quarters; painted by hand with a fingertip, the strokes slightly rounded. Colours: bright red kumkuma strokes (#e0202f) edged with turmeric yellow (#f6b91a), the four dots in turmeric yellow. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `svastika-scene.webp` · 3:2 · 1536x1024

```text
The Hindu svastika, the sign of good fortune drawn at doorways and on account books: an equal-armed cross standing level and upright, not tilted, each arm bent to the right at a right angle, with one round dot in each of the four quarters; painted by hand with a fingertip, the strokes slightly rounded. Setting: painted on the clean wall beside a carved wooden house door at a festival, with a string of mango leaves above and a small oil lamp on the step. Colours: bright red kumkuma strokes (#e0202f) edged with turmeric yellow (#f6b91a), the four dots in turmeric yellow; around it, a warm ochre wall (#c98a3c), fresh green mango leaves (#3fae49), a golden lamp flame. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Shri Yantra

**Śrīyantra** · श्रीयन्त्र

Image tools rarely get the triangles exactly right. When the geometry matters, attach a correct diagram and ask the tool to keep its lines.

Without a background · `shri-yantra.webp` · 1:1 · 1024x1024

```text
The Śrīyantra seen straight on: nine interlocking triangles, four pointing up and five pointing down, around a single central dot; around them a ring of eight lotus petals, a ring of sixteen lotus petals, three thin circles, and a square enclosure with a gate in the middle of each side; perfectly symmetrical, precise line work. Colours: gold lines over triangles of ruby and scarlet (#b3123b, #e0202f), petals in pink and sky blue (#f277a8, #4aa3e8), a deep indigo enclosure (#3a36a8). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `shri-yantra-scene.webp` · 3:2 · 1536x1024

```text
The Śrīyantra seen straight on: nine interlocking triangles, four pointing up and five pointing down, around a single central dot; around them a ring of eight lotus petals, a ring of sixteen lotus petals, three thin circles, and a square enclosure with a gate in the middle of each side; perfectly symmetrical, precise line work. Setting: engraved on a copper plate that stands on a small altar, with red hibiscus flowers, two oil lamps and a thread of incense smoke. Colours: gold lines over triangles of ruby and scarlet (#b3123b, #e0202f), petals in pink and sky blue (#f277a8, #4aa3e8), a deep indigo enclosure (#3a36a8); around it, gleaming copper (#c9682f), bright red hibiscus, warm lamplight. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Shatkona (six-pointed star)

**Ṣaṭkoṇa** · षट्कोण

Without a background · `shatkona.webp` · 1:1 · 1024x1024

```text
The ṣaṭkoṇa, a six-pointed star made of two interlaced equal triangles, one pointing up for Śiva and one pointing down for Śakti, with a small dot at the centre and a ring of lotus petals around it; perfectly symmetrical. Colours: the upward triangle in scarlet (#e0202f), the downward triangle in royal blue (#2350b8), pink petals (#f277a8), gold outlines. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `shatkona-scene.webp` · 3:2 · 1536x1024

```text
The ṣaṭkoṇa, a six-pointed star made of two interlaced equal triangles, one pointing up for Śiva and one pointing down for Śakti, with a small dot at the centre and a ring of lotus petals around it; perfectly symmetrical. Setting: drawn in coloured powder on a dark stone temple floor, with a small lamp at each of the six points. Colours: the upward triangle in scarlet (#e0202f), the downward triangle in royal blue (#2350b8), pink petals (#f277a8), gold outlines; around it, violet-blue stone (#3a36a8), six golden flames. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Dharma wheel

**Dharmacakra** · धर्मचक्र

Without a background · `dharma-wheel.webp` · 1:1 · 1024x1024

```text
The wheel of dharma seen straight on: a carved stone wheel with eight lotus-shaped spokes, a flower at the hub, and a rim of small beads and leaf scrolls. Colours: gold rim and spokes with panels of emerald and crimson enamel (#119a5b, #c81d2b), a bright yellow hub flower (#f6b91a). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `dharma-wheel-scene.webp` · 3:2 · 1536x1024

```text
The wheel of dharma seen straight on: a carved stone wheel with eight lotus-shaped spokes, a flower at the hub, and a rim of small beads and leaf scrolls. Setting: set into the side of a stone temple built like a chariot, in low morning sun, with carved bands above and below. Colours: gold rim and spokes with panels of emerald and crimson enamel (#119a5b, #c81d2b), a bright yellow hub flower (#f6b91a); around it, warm rose-coloured sandstone (#c9785a), a clear turquoise morning sky (#22b8c4). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Shivalinga

**Śivaliṅga** · शिवलिङ्ग

Without a background · `shivalinga.webp` · 1:1 · 1024x1024

```text
A śivaliṅga: a smooth, upright, round-topped shaft of polished dark stone set in a round pedestal with a channel on one side; three level lines of white ash with a red dot in the middle, a three-part bilva leaf on top, a flower garland around the base. Colours: blue-black stone (#1d2f55) with bright highlights, white ash, a red dot, a fresh green leaf (#3fae49), a garland of orange marigold (#f58220). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `shivalinga-scene.webp` · 3:2 · 1536x1024

```text
A śivaliṅga: a smooth, upright, round-topped shaft of polished dark stone set in a round pedestal with a channel on one side; three level lines of white ash with a red dot in the middle, a three-part bilva leaf on top, a flower garland around the base. Setting: in the small dark inner room of a temple, a copper pot hangs above and lets water fall drop by drop, with rows of oil lamps along the walls. Colours: blue-black stone (#1d2f55) with bright highlights, white ash, a red dot, a fresh green leaf (#3fae49), a garland of orange marigold (#f58220); around it, gleaming copper (#c9682f), golden lamplight, violet shadows (#3a36a8). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Shalagrama stone

**Śālagrāma** · शालग्राम

Without a background · `shalagrama.webp` · 1:1 · 1024x1024

```text
A śālagrāma, the sacred stone of Viṣṇu: a smooth, round, glossy black river stone with a natural opening in which the ribbed spiral of a fossil shell can be seen. Colours: glossy blue-black stone (#1d2f55), the fossil spiral gleaming gold and copper. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `shalagrama-scene.webp` · 3:2 · 1536x1024

```text
A śālagrāma, the sacred stone of Viṣṇu: a smooth, round, glossy black river stone with a natural opening in which the ribbed spiral of a fossil shell can be seen. Setting: on a small round seat of silver with fresh tulasī leaves, beside a clear mountain river among pebbles. Colours: glossy blue-black stone (#1d2f55), the fossil spiral gleaming gold and copper; around it, polished silver, fresh green tulasī leaves (#3fae49), turquoise water (#22b8c4). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Tilaka marks

**Tilaka** · तिलक

Without a background · `tilaka.webp` · 1:1 · 1024x1024

```text
Two traditional forehead marks side by side, shown as painted marks only, without a face: on the left three level lines of white ash with a red dot in the middle, on the right a tall white mark like a narrow letter U with one upright red line inside it. Colours: bright white strokes, vivid red kumkuma (#e0202f). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `tilaka-scene.webp` · 3:2 · 1536x1024

```text
Two traditional forehead marks side by side, shown as painted marks only, without a face: on the left three level lines of white ash with a red dot in the middle, on the right a tall white mark like a narrow letter U with one upright red line inside it. Setting: painted on two smooth river stones, with three small brass bowls of white ash, sandalwood paste and red kumkuma in front. Colours: bright white strokes, vivid red kumkuma (#e0202f); around it, dark blue-grey stones, polished brass, golden sandalwood paste (#e8b45c). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Sacred footprints

**Pādacihna** · पादचिह्न

Without a background · `sacred-footprints.webp` · 1:1 · 1024x1024

```text
A pair of small sacred footprints seen from above, side by side, each sole marked with a tiny lotus, a conch and a discus, the toes shown as round dots. Colours: crimson lac dye (#c81d2b) with fine white and gold details. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `sacred-footprints-scene.webp` · 3:2 · 1536x1024

```text
A pair of small sacred footprints seen from above, side by side, each sole marked with a tiny lotus, a conch and a discus, the toes shown as round dots. Setting: painted on the threshold of a house on the night of Dīpāvalī, a trail of the same footprints leading in between two rows of clay lamps. Colours: crimson lac dye (#c81d2b) with fine white and gold details; around it, a rose and turquoise floor pattern (#d81b60, #22b8c4), golden lamp flames, a deep indigo night (#3a36a8). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Kirtimukha (face of glory)

**Kīrtimukha** · कीर्तिमुख

Without a background · `kirtimukha.webp` · 1:1 · 1024x1024

```text
A kīrtimukha, the guardian face above temple doors: a lion-like face with bulging round eyes, curling horns and brows, a broad nose, an open mouth with no lower jaw, and strings of pearls and leaf scrolls streaming out from both sides of the mouth. Colours: an emerald face (#119a5b) with a scarlet mouth (#e0202f), golden eyes and horns, white pearls. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `kirtimukha-scene.webp` · 3:2 · 1536x1024

```text
A kīrtimukha, the guardian face above temple doors: a lion-like face with bulging round eyes, curling horns and brows, a broad nose, an open mouth with no lower jaw, and strings of pearls and leaf scrolls streaming out from both sides of the mouth. Setting: at the top of a carved stone temple arch, with a line of hanging bells below it and lamplight rising from the doorway. Colours: an emerald face (#119a5b) with a scarlet mouth (#e0202f), golden eyes and horns, white pearls; around it, rose-coloured stone (#c9785a), brass bells, warm orange light (#f58220). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

## Weapons and emblems of the gods

### Trident (trishula)

**Triśūla** · त्रिशूल

Without a background · `trident.webp` · 1:1 · 1024x1024

```text
A trident standing upright: three pointed, leaf-shaped prongs, the middle one tallest and the outer two curving outward, a jewelled collar below them, a long straight shaft, and a small hourglass drum tied to the shaft with a cord and a strip of cloth. Colours: gleaming gold prongs with a cool blue edge (#4aa3e8), a scarlet strip of cloth (#e0202f), a russet drum with white skins. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `trident-scene.webp` · 3:2 · 1536x1024

```text
A trident standing upright: three pointed, leaf-shaped prongs, the middle one tallest and the outer two curving outward, a jewelled collar below them, a long straight shaft, and a small hourglass drum tied to the shaft with a cord and a strip of cloth. Setting: planted in snow on a mountain ledge at night, a thin crescent moon directly above it and the peaks of Kailāsa behind. Colours: gleaming gold prongs with a cool blue edge (#4aa3e8), a scarlet strip of cloth (#e0202f), a russet drum with white skins; around it, violet-blue snow and peaks (#3a36a8), a silver-white moon, a turquoise glow at the horizon (#22b8c4). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Sudarshana discus

**Sudarśanacakra** · सुदर्शनचक्र

Without a background · `sudarshana-discus.webp` · 1:1 · 1024x1024

```text
The Sudarśana discus of Viṣṇu seen straight on: a flat metal ring with a finely toothed rim, eight curved spokes around a jewelled hub, and small tongues of flame all around the edge. Colours: bright gold with a ruby hub (#b3123b), flames from red through orange to yellow (#ee4f1d, #f58220, #ffd23f). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `sudarshana-discus-scene.webp` · 3:2 · 1536x1024

```text
The Sudarśana discus of Viṣṇu seen straight on: a flat metal ring with a finely toothed rim, eight curved spokes around a jewelled hub, and small tongues of flame all around the edge. Setting: spinning through a dark storm sky, with curved lines of light trailing behind it and clouds parting on both sides. Colours: bright gold with a ruby hub (#b3123b), flames from red through orange to yellow (#ee4f1d, #f58220, #ffd23f); around it, deep royal-blue and violet clouds (#2350b8, #7b3fc4). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Conch (shankha)

**Śaṅkha** · शङ्ख

Without a background · `conch.webp` · 1:1 · 1024x1024

```text
A sacred conch shell lying at a slight angle: a white spiral shell with fine ridges, a smooth pink opening, a gold cap on the pointed end and a gold band with small jewels along the lip. Colours: pearl-white shell with a bright pink opening (#f277a8), gold mounts with rubies and emeralds. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `conch-scene.webp` · 3:2 · 1536x1024

```text
A sacred conch shell lying at a slight angle: a white spiral shell with fine ridges, a smooth pink opening, a gold cap on the pointed end and a gold band with small jewels along the lip. Setting: on wet sand at the edge of the ocean at sunrise, a thin sheet of foam sliding around it. Colours: pearl-white shell with a bright pink opening (#f277a8), gold mounts with rubies and emeralds; around it, turquoise waves (#22b8c4), a sunrise of orange and rose (#f58220, #d81b60). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Mace (gada)

**Gadā** · गदा

Without a background · `mace.webp` · 1:1 · 1024x1024

```text
A ceremonial mace standing upright: a heavy round head with deep ribs and a small spire on top, a collar of lotus petals, a straight shaft with engraved bands and a rounded grip. Colours: polished gold with panels of ruby and sapphire enamel (#b3123b, #2350b8). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `mace-scene.webp` · 3:2 · 1536x1024

```text
A ceremonial mace standing upright: a heavy round head with deep ribs and a small spire on top, a collar of lotus petals, a straight shaft with engraved bands and a rounded grip. Setting: on a stone plinth in front of a carved temple pillar, an oil lamp burning on each side. Colours: polished gold with panels of ruby and sapphire enamel (#b3123b, #2350b8); around it, warm red stone (#a8452e), golden lamplight, deep teal shadows (#0f6f73). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Vajra (thunderbolt)

**Vajra** · वज्र

Without a background · `vajra.webp` · 1:1 · 1024x1024

```text
A vajra, the thunderbolt of Indra: a short metal sceptre with a round grip in the middle and, at each end, four curved prongs that close like a bud around a central spike, lotus petals at the base of the prongs. Colours: bright gold and silver with a sapphire set in the grip (#2350b8), electric-blue light along the edges (#4aa3e8). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `vajra-scene.webp` · 3:2 · 1536x1024

```text
A vajra, the thunderbolt of Indra: a short metal sceptre with a round grip in the middle and, at each end, four curved prongs that close like a bud around a central spike, lotus petals at the base of the prongs. Setting: floating upright in a break between storm clouds, one fine fork of lightning running down on each side and rain in thin lines. Colours: bright gold and silver with a sapphire set in the grip (#2350b8), electric-blue light along the edges (#4aa3e8); around it, violet and indigo clouds (#7b3fc4, #3a36a8), a narrow band of rainbow. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Bow and arrow

**Dhanus** · धनुस्

Without a background · `bow-and-arrow.webp` · 1:1 · 1024x1024

```text
A great recurved bow, strung, with one arrow laid across it: long curved limbs bound with engraved gold bands, small bells at the tips, a wrapped grip, an arrow with a leaf-shaped head and neat feathers. Colours: limbs in polished red lacquer (#c81d2b) with gold bands, an emerald grip (#119a5b), peacock-blue arrow feathers (#0fa3a3). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `bow-and-arrow-scene.webp` · 3:2 · 1536x1024

```text
A great recurved bow, strung, with one arrow laid across it: long curved limbs bound with engraved gold bands, small bells at the tips, a wrapped grip, an arrow with a leaf-shaped head and neat feathers. Setting: leaning against a stone slab in a forest clearing, a quiver full of arrows beside it and sunbeams falling through the trees. Colours: limbs in polished red lacquer (#c81d2b) with gold bands, an emerald grip (#119a5b), peacock-blue arrow feathers (#0fa3a3); around it, rich green leaves (#3fae49), golden sunbeams, mossy blue-green stone. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Sword (khadga)

**Khaḍga** · खड्ग

Without a background · `sword.webp` · 1:1 · 1024x1024

```text
A khaḍga, the old Indian temple sword, standing upright: a broad blade that widens toward a curved tip, a line of flame scrolls engraved along it, a cup-shaped guard a disc pommel with a short spike, and a silk tassel hanging from the hilt. Colours: bright silver blade with a blue sheen (#9fc4e8), gold hilt with rubies (#b3123b), a crimson tassel (#c81d2b). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `sword-scene.webp` · 3:2 · 1536x1024

```text
A khaḍga, the old Indian temple sword, standing upright: a broad blade that widens toward a curved tip, a line of flame scrolls engraved along it, a cup-shaped guard a disc pommel with a short spike, and a silk tassel hanging from the hilt. Setting: set upright in a low carved stand on folded silk, before a small altar on the day weapons are honoured, with hibiscus flowers and a row of lamps. Colours: bright silver blade with a blue sheen (#9fc4e8), gold hilt with rubies (#b3123b), a crimson tassel (#c81d2b); around it, deep magenta silk (#b0125a), scarlet hibiscus, golden lamplight. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Battle axe (parashu)

**Paraśu** · परशु

Without a background · `battle-axe.webp` · 1:1 · 1024x1024

```text
A paraśu, the battle axe of Śiva and Paraśurāma: a wide crescent-shaped blade with an engraved sun on its face, a small point behind it, a long wooden handle wrapped with cord at the grip. Colours: silver blade with a fiery orange gleam along the edge (#ee4f1d), warm red-brown wood (#8f4526), a saffron cord (#f58220). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `battle-axe-scene.webp` · 3:2 · 1536x1024

```text
A paraśu, the battle axe of Śiva and Paraśurāma: a wide crescent-shaped blade with an engraved sun on its face, a small point behind it, a long wooden handle wrapped with cord at the grip. Setting: resting against an old tree stump beside a rocky seashore, the tide drawing back in long lines. Colours: silver blade with a fiery orange gleam along the edge (#ee4f1d), warm red-brown wood (#8f4526), a saffron cord (#f58220); around it, turquoise sea with white foam (#22b8c4), dark violet rocks (#4a3fb5). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Noose (pasha)

**Pāśa** · पाश

Without a background · `noose.webp` · 1:1 · 1024x1024

```text
A pāśa, the noose that binds and draws near: a thick twisted silk cord coiled in three even loops, ending in one open loop with a jewelled slide and a tasselled end. Colours: cord twisted from scarlet, gold and emerald threads (#e0202f, #119a5b), a sapphire in the slide. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `noose-scene.webp` · 3:2 · 1536x1024

```text
A pāśa, the noose that binds and draws near: a thick twisted silk cord coiled in three even loops, ending in one open loop with a jewelled slide and a tasselled end. Setting: laid on a lotus throne beside a folded silk cloth, in front of a dark temple niche. Colours: cord twisted from scarlet, gold and emerald threads (#e0202f, #119a5b), a sapphire in the slide; around it, bright pink lotus petals (#f277a8), a deep indigo niche (#3a36a8), a warm side light. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Elephant goad (ankusha)

**Aṅkuśa** · अङ्कुश

Without a background · `elephant-goad.webp` · 1:1 · 1024x1024

```text
An aṅkuśa, the goad that guides an elephant: a short ornamented staff with a straight spear point at the top and one curved hook beside it, a small lion's head where the hook begins, rings along the handle. Colours: bright gold with emerald and ruby enamel rings (#119a5b, #b3123b). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `elephant-goad-scene.webp` · 3:2 · 1536x1024

```text
An aṅkuśa, the goad that guides an elephant: a short ornamented staff with a straight spear point at the top and one curved hook beside it, a small lion's head where the hook begins, rings along the handle. Setting: hanging on a red-painted temple wall beside a painted elephant's forehead cloth and a garland. Colours: bright gold with emerald and ruby enamel rings (#119a5b, #b3123b); around it, a deep vermilion-red wall (#c8371f), a peacock-blue cloth (#0fa3a3), orange marigolds. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Vel (spear of Murugan)

**Śakti, Vēl** · शक्ति

Without a background · `vel.webp` · 1:1 · 1024x1024

```text
The vēl, the spear of Murugan, standing upright: a large leaf-shaped blade, broad below and narrowing to a fine point, with a red dot and three lines of ash on it, a jewelled collar, a slender shaft, a flower garland around the neck of the blade. Colours: gleaming gold blade, a scarlet dot (#e0202f), a garland of yellow and red flowers (#f6b91a). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `vel-scene.webp` · 3:2 · 1536x1024

```text
The vēl, the spear of Murugan, standing upright: a large leaf-shaped blade, broad below and narrowing to a fine point, with a red dot and three lines of ash on it, a jewelled collar, a slender shaft, a flower garland around the neck of the blade. Setting: on top of a rocky hill shrine at sunrise, a peacock resting beside it and long steps leading up. Colours: gleaming gold blade, a scarlet dot (#e0202f), a garland of yellow and red flowers (#f6b91a); around it, a peacock in blue and green (#0fa3a3), a rose and orange sunrise (#f277a8, #f58220), green hills. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Damaru (hourglass drum)

**Ḍamaru** · डमरु

Without a background · `damaru.webp` · 1:1 · 1024x1024

```text
A ḍamaru, the small hourglass drum of Śiva: two carved wooden cups with painted bands, joined at a narrow waist, tight skins on both ends, crossed cords, and two knotted strings with beads flying outward as if it had just been turned. Colours: polished red-brown wood (#8f4526) with turquoise and yellow painted bands (#22b8c4, #f6b91a), white skins, scarlet strings (#e0202f). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `damaru-scene.webp` · 3:2 · 1536x1024

```text
A ḍamaru, the small hourglass drum of Śiva: two carved wooden cups with painted bands, joined at a narrow waist, tight skins on both ends, crossed cords, and two knotted strings with beads flying outward as if it had just been turned. Setting: on a tiger skin in a mountain cave, sound shown as fine rings spreading from both ends. Colours: polished red-brown wood (#8f4526) with turquoise and yellow painted bands (#22b8c4, #f6b91a), white skins, scarlet strings (#e0202f); around it, an orange and black tiger skin (#f58220), a cool blue cave mouth (#2f74c9), golden rings. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Flute (bansuri)

**Veṇu** · वेणु

Without a background · `flute.webp` · 1:1 · 1024x1024

```text
The bamboo flute of Kṛṣṇa lying at a slant: a slender flute with six finger holes and one mouth hole, bound with coloured thread, a peacock feather and a small tassel tied to one end. Colours: golden bamboo, crimson and emerald thread (#c81d2b, #119a5b), an iridescent feather in blue, green and violet (#0fa3a3, #7b3fc4). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `flute-scene.webp` · 3:2 · 1536x1024

```text
The bamboo flute of Kṛṣṇa lying at a slant: a slender flute with six finger holes and one mouth hole, bound with coloured thread, a peacock feather and a small tassel tied to one end. Setting: on a flat stone under a flowering kadamba tree beside the Yamunā on a full-moon night, a few petals fallen around it. Colours: golden bamboo, crimson and emerald thread (#c81d2b, #119a5b), an iridescent feather in blue, green and violet (#0fa3a3, #7b3fc4); around it, a deep blue river (#1273b8), golden kadamba blossom, a pale gold moon, emerald leaves. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Vina

**Vīṇā** · वीणा

Without a background · `vina.webp` · 1:1 · 1024x1024

```text
A sarasvatī vīṇā lying at a slant: a large round wooden body with a carved rosette, a long fretted neck that ends in a carved lion's head, a second small gourd under the neck, and fine strings running the whole length. Colours: polished red-brown jackwood (#a8452e) with ivory and gold inlay, an emerald and ruby lion's head (#119a5b, #b3123b). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `vina-scene.webp` · 3:2 · 1536x1024

```text
A sarasvatī vīṇā lying at a slant: a large round wooden body with a carved rosette, a long fretted neck that ends in a carved lion's head, a second small gourd under the neck, and fine strings running the whole length. Setting: on a low carved stand by a river window at dawn, a swan on the water outside and an open palm-leaf manuscript beside it. Colours: polished red-brown jackwood (#a8452e) with ivory and gold inlay, an emerald and ruby lion's head (#119a5b, #b3123b); around it, a turquoise river (#22b8c4), a white swan, a pink and gold dawn (#f277a8). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Peacock feather

**Mayūrapiccha** · मयूरपिच्छ

Without a background · `peacock-feather.webp` · 1:1 · 1024x1024

```text
A single peacock feather in a gentle curve: a long pale quill, fine loose barbs along both sides, and one large eye at the top with its heart-shaped centre and rings. Colours: an eye of deep violet, royal blue, turquoise and bronze gold (#7b3fc4, #2350b8, #22b8c4), barbs shading from emerald to gold (#119a5b). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `peacock-feather-scene.webp` · 3:2 · 1536x1024

```text
A single peacock feather in a gentle curve: a long pale quill, fine loose barbs along both sides, and one large eye at the top with its heart-shaped centre and rings. Setting: resting across the edge of a brass bowl of butter on a cowherd's veranda, monsoon clouds over green hills beyond. Colours: an eye of deep violet, royal blue, turquoise and bronze gold (#7b3fc4, #2350b8, #22b8c4), barbs shading from emerald to gold (#119a5b); around it, polished brass, fresh green hills (#3fae49), violet-grey rain clouds. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

## Items of worship and learning

### Palm-leaf manuscript

**Tālapatra** · तालपत्र

Without a background · `palm-leaf-manuscript.webp` · 1:1 · 1024x1024

```text
A palm-leaf manuscript, half opened: a stack of long narrow dried palm leaves threaded on a cord through one hole, the top leaves fanned out, two painted wooden covers, and rows of fine engraved strokes that suggest writing without forming any letters; an iron stylus lies beside it. Colours: honey-gold leaves (#e0a94a), covers painted in crimson and emerald with small flowers (#c81d2b, #119a5b), a scarlet cord (#e0202f). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `palm-leaf-manuscript-scene.webp` · 3:2 · 1536x1024

```text
A palm-leaf manuscript, half opened: a stack of long narrow dried palm leaves threaded on a cord through one hole, the top leaves fanned out, two painted wooden covers, and rows of fine engraved strokes that suggest writing without forming any letters; an iron stylus lies beside it. Setting: on a low wooden reading stand in a hermitage at night, a small oil lamp beside it and shelves of tied manuscript bundles in the shadows. Colours: honey-gold leaves (#e0a94a), covers painted in crimson and emerald with small flowers (#c81d2b, #119a5b), a scarlet cord (#e0202f); around it, warm golden lamplight, dark red-brown wood (#8f4526), deep blue night through a window (#26358c). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Stylus and inkpot

**Lekhanī** · लेखनी

Without a background · `stylus-and-inkpot.webp` · 1:1 · 1024x1024

```text
A scribe's tools together: a slender iron stylus with a decorated handle, a cut reed pen, a small round brass inkpot with enamel bands and a hinged lid, and one blank palm leaf. Colours: polished brass with turquoise enamel (#22b8c4), a golden reed, blue-black ink, a scarlet thread on the stylus (#e0202f). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `stylus-and-inkpot-scene.webp` · 3:2 · 1536x1024

```text
A scribe's tools together: a slender iron stylus with a decorated handle, a cut reed pen, a small round brass inkpot with enamel bands and a hinged lid, and one blank palm leaf. Setting: on a scribe's low sloping desk by an open window in the morning, a pile of blank palm leaves and a folded cloth beside them. Colours: polished brass with turquoise enamel (#22b8c4), a golden reed, blue-black ink, a scarlet thread on the stylus (#e0202f); around it, red-brown wood (#8f4526), a saffron cloth (#f58220), a green garden outside (#3fae49). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Kalasha (full pot)

**Pūrṇakalaśa** · पूर्णकलश

Without a background · `kalasha.webp` · 1:1 · 1024x1024

```text
A pūrṇakalaśa, the full pot of plenty: a round metal pot with a narrow neck, a ring of fresh mango leaves standing around its mouth, a coconut tied with a silk ribbon resting on top, a cotton thread wound around the body in a criss-cross net, and a small red mark on the front. Colours: gleaming copper and gold (#c9682f), fresh green leaves (#3fae49), a red-brown coconut with a yellow silk ribbon (#f6b91a), scarlet kumkuma (#e0202f). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `kalasha-scene.webp` · 3:2 · 1536x1024

```text
A pūrṇakalaśa, the full pot of plenty: a round metal pot with a narrow neck, a ring of fresh mango leaves standing around its mouth, a coconut tied with a silk ribbon resting on top, a cotton thread wound around the body in a criss-cross net, and a small red mark on the front. Setting: on a heap of rice grains over a floor pattern of coloured powder, at the entrance of a decorated wedding pavilion. Colours: gleaming copper and gold (#c9682f), fresh green leaves (#3fae49), a red-brown coconut with a yellow silk ribbon (#f6b91a), scarlet kumkuma (#e0202f); around it, a floor pattern in pink, turquoise and yellow (#d81b60, #22b8c4), garlands of orange marigold. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Clay lamp (diya)

**Dīpa** · दीप

Without a background · `clay-lamp.webp` · 1:1 · 1024x1024

```text
A small clay oil lamp seen slightly from above: a shallow round bowl pinched into a lip on one side, a cotton wick lying in the oil, one steady, leaf-shaped flame, and a simple painted pattern around the rim. Colours: terracotta red (#c4512e) with white and yellow painted dots, a flame from orange to bright yellow (#f58220, #ffd23f), a blue heart in the flame. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `clay-lamp-scene.webp` · 3:2 · 1536x1024

```text
A small clay oil lamp seen slightly from above: a shallow round bowl pinched into a lip on one side, a cotton wick lying in the oil, one steady, leaf-shaped flame, and a simple painted pattern around the rim. Setting: one of many lamps along the edge of a dark river at dusk, their reflections standing in the water. Colours: terracotta red (#c4512e) with white and yellow painted dots, a flame from orange to bright yellow (#f58220, #ffd23f), a blue heart in the flame; around it, a deep indigo evening (#3a36a8), golden reflections, a band of magenta sky (#b0125a). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Standing lamp (kuttuvilakku)

**Dīpastambha** · दीपस्तम्भ

Without a background · `standing-lamp.webp` · 1:1 · 1024x1024

```text
A tall South Indian brass standing lamp: a broad stepped base, a slender ringed column, a round oil dish with five wicks alight, and a small swan at the top; a string of jasmine wound around the column. Colours: bright polished brass, five golden-orange flames (#f58220), white jasmine with green leaves, a red kumkuma dot (#e0202f). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `standing-lamp-scene.webp` · 3:2 · 1536x1024

```text
A tall South Indian brass standing lamp: a broad stepped base, a slender ringed column, a round oil dish with five wicks alight, and a small swan at the top; a string of jasmine wound around the column. Setting: in front of the closed carved doors of a shrine at evening worship, a kōlam drawn on the floor around its base. Colours: bright polished brass, five golden-orange flames (#f58220), white jasmine with green leaves, a red kumkuma dot (#e0202f); around it, doors of deep green and gold (#0f6b4a), a white kōlam on a dark red floor (#8f2a22). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Arati lamp

**Ārātrika** · आरात्रिक

Without a background · `arati-lamp.webp` · 1:1 · 1024x1024

```text
A brass āratī lamp with a cobra-shaped handle: tiers of small wick cups rising in a pyramid, every wick alight, the flames leaning slightly as if the lamp were being moved in a circle. Colours: polished brass, flames from orange to yellow (#f58220, #ffd23f), a scarlet cloth around the handle (#e0202f). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `arati-lamp-scene.webp` · 3:2 · 1536x1024

```text
A brass āratī lamp with a cobra-shaped handle: tiers of small wick cups rising in a pyramid, every wick alight, the flames leaning slightly as if the lamp were being moved in a circle. Setting: being waved in front of a flower-covered shrine, its path left as one glowing ring in the air, incense smoke curling behind; no person shown. Colours: polished brass, flames from orange to yellow (#f58220, #ffd23f), a scarlet cloth around the handle (#e0202f); around it, garlands of pink, orange and white flowers (#d81b60), deep violet shadows (#4a2a8a). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Temple bell (ghanta)

**Ghaṇṭā** · घण्टा

Without a background · `temple-bell.webp` · 1:1 · 1024x1024

```text
A hand bell used in worship: a wide-mouthed brass bell with engraved bands, a handle topped by a small kneeling Garuḍa with spread wings, the clapper just visible below the rim. Colours: bright gold and brass with crimson and turquoise enamel bands (#c81d2b, #22b8c4), Garuḍa with emerald wings (#119a5b). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `temple-bell-scene.webp` · 3:2 · 1536x1024

```text
A hand bell used in worship: a wide-mouthed brass bell with engraved bands, a handle topped by a small kneeling Garuḍa with spread wings, the clapper just visible below the rim. Setting: under a row of large hanging bells in a stone temple hall, morning light falling between the pillars. Colours: bright gold and brass with crimson and turquoise enamel bands (#c81d2b, #22b8c4), Garuḍa with emerald wings (#119a5b); around it, rose-coloured stone pillars (#c9785a), golden shafts of light, blue shadows. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Incense

**Dhūpa** · धूप

Without a background · `incense.webp` · 1:1 · 1024x1024

```text
A small brass incense burner shaped like a lotus, three thin incense sticks standing in it with glowing tips, and one ribbon of smoke rising in slow, even curls. Colours: polished brass with pink enamel petals (#f277a8), orange embers (#ee4f1d), pale blue-violet smoke. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `incense-scene.webp` · 3:2 · 1536x1024

```text
A small brass incense burner shaped like a lotus, three thin incense sticks standing in it with glowing tips, and one ribbon of smoke rising in slow, even curls. Setting: on the step of a small household shrine at dawn, a window with a carved lattice behind it. Colours: polished brass with pink enamel petals (#f277a8), orange embers (#ee4f1d), pale blue-violet smoke; around it, a peacock-blue wall (#0f8f93), bars of golden sunlight, a few red flowers. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Worship tray (puja thali)

**Pūjāsthālī** · पूजास्थाली

Without a background · `worship-tray.webp` · 1:1 · 1024x1024

```text
A round metal worship tray seen from above at a slight angle, neatly arranged: a small lit lamp, a heap of red kumkuma, a heap of yellow turmeric, white rice grains, a small bell, betel leaves, a banana and fresh flowers. Colours: gleaming silver and gold, scarlet kumkuma (#e0202f), bright yellow turmeric (#f6b91a), green betel leaves (#3fae49), pink and orange flowers (#d81b60, #f58220). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `worship-tray-scene.webp` · 3:2 · 1536x1024

```text
A round metal worship tray seen from above at a slight angle, neatly arranged: a small lit lamp, a heap of red kumkuma, a heap of yellow turmeric, white rice grains, a small bell, betel leaves, a banana and fresh flowers. Setting: on a low wooden stool covered with silk in front of a household shrine on a festival morning. Colours: gleaming silver and gold, scarlet kumkuma (#e0202f), bright yellow turmeric (#f6b91a), green betel leaves (#3fae49), pink and orange flowers (#d81b60, #f58220); around it, royal-blue silk with a gold border (#2350b8), warm morning light, a hint of the shrine's painted doors. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Kamandalu (water pot)

**Kamaṇḍalu** · कमण्डलु

Without a background · `kamandalu.webp` · 1:1 · 1024x1024

```text
A kamaṇḍalu, the water pot of ascetics: a rounded pot with a short curved spout, a flat lid with a small knob and a high arched handle, engraved with a band of lotuses. Colours: warm copper (#c9682f) with gold bands and a turquoise lotus frieze (#22b8c4). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `kamandalu-scene.webp` · 3:2 · 1536x1024

```text
A kamaṇḍalu, the water pot of ascetics: a rounded pot with a short curved spout, a flat lid with a small knob and a high arched handle, engraved with a band of lotuses. Setting: beside a folded deerskin and a wooden staff on a river bank, the first sun on the water. Colours: warm copper (#c9682f) with gold bands and a turquoise lotus frieze (#22b8c4); around it, a golden sunrise over a deep blue river (#1273b8), green reeds, a saffron cloth hung to dry (#f58220). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Rudraksha beads

**Rudrākṣamālā** · रुद्राक्षमाला

Without a background · `rudraksha-beads.webp` · 1:1 · 1024x1024

```text
A string of rudrākṣa prayer beads laid in a loose, open loop: round beads with deep natural grooves, small gold caps between them, one larger bead at the join and a silk tassel. Colours: rich red-brown beads (#8f3b22), gold caps, a scarlet tassel (#e0202f). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `rudraksha-beads-scene.webp` · 3:2 · 1536x1024

```text
A string of rudrākṣa prayer beads laid in a loose, open loop: round beads with deep natural grooves, small gold caps between them, one larger bead at the join and a silk tassel. Setting: on a folded saffron cloth beside a small heap of white ash and three bilva leaves, a stone step wet with dew. Colours: rich red-brown beads (#8f3b22), gold caps, a scarlet tassel (#e0202f); around it, bright saffron cloth (#f58220), fresh green leaves (#3fae49), blue-grey stone. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Fire altar

**Yajñakuṇḍa** · यज्ञकुण्ड

Without a background · `fire-altar.webp` · 1:1 · 1024x1024

```text
A square fire altar of stepped bricks, wider at the top than at the bottom, with neatly stacked wood inside and tall, clear flames rising to a single point, painted patterns on the steps. Colours: brick red (#b5482a) with white and yellow patterns, flames from red through orange to yellow (#ee4f1d, #f58220, #ffd23f). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `fire-altar-scene.webp` · 3:2 · 1536x1024

```text
A square fire altar of stepped bricks, wider at the top than at the bottom, with neatly stacked wood inside and tall, clear flames rising to a single point, painted patterns on the steps. Setting: in an open thatched pavilion in a forest at dawn, pots of ghee, wooden ladles and bundles of kuśa grass set around it, smoke rising straight up. Colours: brick red (#b5482a) with white and yellow patterns, flames from red through orange to yellow (#ee4f1d, #f58220, #ffd23f); around it, deep green forest (#1f6b4f), a violet and pink dawn (#7b3fc4, #f277a8), polished copper pots. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Sacrificial ladles

**Sruk, Sruva** · स्रुक्, स्रुव

Without a background · `sacrificial-ladles.webp` · 1:1 · 1024x1024

```text
Two wooden ladles of the Vedic fire rite, crossed: a long sruk with a beak-shaped bowl and a short sruva with a small round bowl, plain polished wood with carved handles, a thread of golden ghee falling from the lip of one. Colours: warm red-brown wood (#a8452e), shining golden ghee (#f6b91a), a scarlet thread around the handles (#e0202f). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `sacrificial-ladles-scene.webp` · 3:2 · 1536x1024

```text
Two wooden ladles of the Vedic fire rite, crossed: a long sruk with a beak-shaped bowl and a short sruva with a small round bowl, plain polished wood with carved handles, a thread of golden ghee falling from the lip of one. Setting: above the flames of a brick altar, a bundle of kuśa grass and a clay pot at the edge; no hands shown. Colours: warm red-brown wood (#a8452e), shining golden ghee (#f6b91a), a scarlet thread around the handles (#e0202f); around it, bright orange flames (#f58220), fresh green grass (#3fae49), deep blue smoke. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Coconut

**Nārikela** · नारिकेल

Without a background · `coconut.webp` · 1:1 · 1024x1024

```text
A coconut offered in worship: one whole husked coconut with a tuft of fibre on top and a red mark, and beside it another broken cleanly into two white halves. Colours: warm brown shell (#8f4526), bright white flesh, a scarlet mark (#e0202f). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `coconut-scene.webp` · 3:2 · 1536x1024

```text
A coconut offered in worship: one whole husked coconut with a tuft of fibre on top and a red mark, and beside it another broken cleanly into two white halves. Setting: on a banana leaf on temple steps, with flowers, a lit lump of camphor and a small bell. Colours: warm brown shell (#8f4526), bright white flesh, a scarlet mark (#e0202f); around it, a glossy emerald banana leaf (#119a5b), orange marigolds and pink lotus buds, a blue-white camphor flame. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Kumkuma and turmeric

**Haridrākuṅkuma** · हरिद्राकुङ्कुम

Without a background · `kumkuma-and-turmeric.webp` · 1:1 · 1024x1024

```text
A pair of small footed metal cups joined by one handle, one heaped with red kumkuma powder and the other with yellow turmeric powder, a few grains spilled at the foot. Colours: polished silver and gold, vivid scarlet powder (#e0202f), brilliant yellow powder (#f6b91a). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `kumkuma-and-turmeric-scene.webp` · 3:2 · 1536x1024

```text
A pair of small footed metal cups joined by one handle, one heaped with red kumkuma powder and the other with yellow turmeric powder, a few grains spilled at the foot. Setting: on a carved wooden chest beside glass bangles, jasmine and a folded silk sari. Colours: polished silver and gold, vivid scarlet powder (#e0202f), brilliant yellow powder (#f6b91a); around it, a peacock-blue and magenta sari (#0fa3a3, #b0125a), green bangles, white jasmine. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Flower garland

**Mālā** · माला

Without a background · `flower-garland.webp` · 1:1 · 1024x1024

```text
A thick temple flower garland in a wide U shape: tightly strung marigolds, white jasmine, red roses and green leaves in even bands, with a round pendant of flowers at the lowest point. Colours: orange and yellow marigolds (#f58220, #ffd23f), white jasmine, crimson roses (#c81d2b), fresh green leaves (#3fae49). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `flower-garland-scene.webp` · 3:2 · 1536x1024

```text
A thick temple flower garland in a wide U shape: tightly strung marigolds, white jasmine, red roses and green leaves in even bands, with a round pendant of flowers at the lowest point. Setting: hanging across the carved stone doorway of a temple, lamps glowing in the dark inside. Colours: orange and yellow marigolds (#f58220, #ffd23f), white jasmine, crimson roses (#c81d2b), fresh green leaves (#3fae49); around it, blue-grey carved stone, a warm golden glow from inside. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Mango-leaf festoon (toran)

**Toraṇa** · तोरण

Without a background · `mango-leaf-festoon.webp` · 1:1 · 1024x1024

```text
A door festoon of fresh mango leaves hung side by side on a cord, a marigold flower between each pair of leaves, small tassels at both ends, curving slightly in the middle. Colours: glossy green leaves (#3fae49), orange and yellow marigolds (#f58220, #f6b91a), a scarlet cord (#e0202f). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `mango-leaf-festoon-scene.webp` · 3:2 · 1536x1024

```text
A door festoon of fresh mango leaves hung side by side on a cord, a marigold flower between each pair of leaves, small tassels at both ends, curving slightly in the middle. Setting: over the painted wooden door of a village house on New Year's morning, a floor pattern in front of the step. Colours: glossy green leaves (#3fae49), orange and yellow marigolds (#f58220, #f6b91a), a scarlet cord (#e0202f); around it, a door in turquoise and red (#22b8c4, #c81d2b), a sunlit white wall, a bright powder pattern. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Sacred sandals (paduka)

**Pādukā** · पादुका

Without a background · `wooden-sandals.webp` · 1:1 · 1024x1024

```text
A pair of sacred sandals side by side, seen from slightly above: carved wooden soles shaped like long feet, one upright toe knob on each topped by a small lotus bud, engraved vine borders. Colours: red-brown sandalwood (#a8452e) inlaid with gold, ruby lotus knobs (#b3123b). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `wooden-sandals-scene.webp` · 3:2 · 1536x1024

```text
A pair of sacred sandals side by side, seen from slightly above: carved wooden soles shaped like long feet, one upright toe knob on each topped by a small lotus bud, engraved vine borders. Setting: on a cushion on an empty royal throne under a white parasol, as Bharata placed the sandals of Rāma. Colours: red-brown sandalwood (#a8452e) inlaid with gold, ruby lotus knobs (#b3123b); around it, an emerald velvet cushion (#119a5b), a golden throne, a deep crimson hall (#7a1626). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Kolam (rangoli)

**Raṅgavallī** · रङ्गवल्ली

Without a background · `kolam.webp` · 1:1 · 1024x1024

```text
A kōlam seen from directly above: one continuous looping line of white rice flour woven around an even grid of dots into an eight-petalled lotus, filled with coloured powder, perfectly symmetrical. Colours: bright white lines, petals in magenta, saffron, turquoise and leaf green (#d81b60, #f58220, #22b8c4, #3fae49), yellow dots. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `kolam-scene.webp` · 3:2 · 1536x1024

```text
A kōlam seen from directly above: one continuous looping line of white rice flour woven around an even grid of dots into an eight-petalled lotus, filled with coloured powder, perfectly symmetrical. Setting: on the swept, damp ground in front of a village house just before sunrise, a small lamp at its centre and a brass water pot at the side. Colours: bright white lines, petals in magenta, saffron, turquoise and leaf green (#d81b60, #f58220, #22b8c4, #3fae49), yellow dots; around it, dark red-brown earth (#6b2f1d), a pale violet dawn, one golden flame. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Modaka sweets

**Modaka** · मोदक

Without a background · `modaka.webp` · 1:1 · 1024x1024

```text
A small heap of modakas, the sweets of Gaṇeśa: five plump steamed dumplings with fine pleats gathered to a point on top, on a round metal plate, one of them opened to show the golden filling. Colours: creamy white dumplings, golden filling (#f0a63a), a polished silver plate, saffron threads on top (#f58220). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `modaka-scene.webp` · 3:2 · 1536x1024

```text
A small heap of modakas, the sweets of Gaṇeśa: five plump steamed dumplings with fine pleats gathered to a point on top, on a round metal plate, one of them opened to show the golden filling. Setting: before a small Gaṇeśa shrine at festival time, with red hibiscus, blades of dūrvā grass and a curious little mouse. Colours: creamy white dumplings, golden filling (#f0a63a), a polished silver plate, saffron threads on top (#f58220); around it, scarlet hibiscus (#e0202f), fresh green grass (#3fae49), a warm coral-pink glow (#f0876a). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Sacred thread

**Yajñopavīta** · यज्ञोपवीत

Without a background · `sacred-thread.webp` · 1:1 · 1024x1024

```text
A sacred thread laid in a neat double loop: three fine strands of white cotton joined by one knot, touched with turmeric at the knot. Colours: bright white cotton with a yellow knot (#f6b91a). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `sacred-thread-scene.webp` · 3:2 · 1536x1024

```text
A sacred thread laid in a neat double loop: three fine strands of white cotton joined by one knot, touched with turmeric at the knot. Setting: on a banana leaf with a small heap of rice, a ring of kuśa grass and a copper cup of water, ready for a boy's initiation. Colours: bright white cotton with a yellow knot (#f6b91a); around it, a glossy emerald leaf (#119a5b), gleaming copper (#c9682f), pink flower petals (#f277a8). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

## Sages, teachers and worshippers

### Rishi (sage)

**Ṛṣi** · ऋषि

Without a background · `rishi.webp` · 1:1 · 1024x1024

```text
An aged ṛṣi seated cross-legged on a deerskin in meditation: a long white beard, matted hair tied in a high knot, three lines of ash on the brow, a sacred thread and strings of rudrākṣa beads, a simple bark-cloth garment, eyes half closed; two arms, one hand resting on the knee with a string of beads, the other open in his lap; a water pot beside him. Colours: warm brown skin (#b5703f), a bright white beard, saffron cloth (#f58220), red-brown beads, a copper water pot (#c9682f). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow; classical Indian proportions, modestly draped, each hand well formed, exactly the hands and arms named above and no others. No lettering, watermark or border.
```

With a background · `rishi-scene.webp` · 3:2 · 1536x1024

```text
An aged ṛṣi seated cross-legged on a deerskin in meditation: a long white beard, matted hair tied in a high knot, three lines of ash on the brow, a sacred thread and strings of rudrākṣa beads, a simple bark-cloth garment, eyes half closed; two arms, one hand resting on the knee with a string of beads, the other open in his lap; a water pot beside him. Setting: under a great banyan tree outside a small thatched hut at dawn, a fire altar with a thread of smoke, two deer resting nearby and a river beyond. Colours: warm brown skin (#b5703f), a bright white beard, saffron cloth (#f58220), red-brown beads, a copper water pot (#c9682f); around it, rich green leaves (#3fae49), golden sunbeams, a turquoise river (#22b8c4), a rose-coloured sky (#f277a8). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless; classical Indian proportions, modestly draped, each hand well formed, exactly the hands and arms named above and no others. No lettering, watermark or border.
```

### Rishika (woman sage)

**Ṛṣikā** · ऋषिका

Without a background · `rishika.webp` · 1:1 · 1024x1024

```text
A ṛṣikā, a woman sage of the Vedic age, seated upright with one knee raised: silver-streaked hair in a simple knot with a flower, a plain draped garment covering the shoulders, a few beads, a clear and thoughtful face; two arms, one hand raised as she explains a point, the other holding a palm-leaf manuscript with blank leaves. Colours: warm brown skin (#b5703f), a garment of deep teal with a saffron border (#0f8f93, #f58220), a red flower in the hair. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow; classical Indian proportions, modestly draped, each hand well formed, exactly the hands and arms named above and no others. No lettering, watermark or border.
```

With a background · `rishika-scene.webp` · 3:2 · 1536x1024

```text
A ṛṣikā, a woman sage of the Vedic age, seated upright with one knee raised: silver-streaked hair in a simple knot with a flower, a plain draped garment covering the shoulders, a few beads, a clear and thoughtful face; two arms, one hand raised as she explains a point, the other holding a palm-leaf manuscript with blank leaves. Setting: in an assembly courtyard with tall wooden pillars, a small lamp in front of her and the evening star above the roof. Colours: warm brown skin (#b5703f), a garment of deep teal with a saffron border (#0f8f93, #f58220), a red flower in the hair; around it, carved red-brown pillars (#8f4526), golden lamplight, a violet evening sky (#5a3fa0). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless; classical Indian proportions, modestly draped, each hand well formed, exactly the hands and arms named above and no others. No lettering, watermark or border.
```

### Teacher and students

**Guru, Śiṣya** · गुरु, शिष्य

Without a background · `guru-and-students.webp` · 1:1 · 1024x1024

```text
A bearded teacher seated on a low platform with one hand raised in the teaching gesture, thumb and forefinger joined, and three young students with small tufts of hair seated on the ground before him, palms together, listening; each figure has two arms. Colours: warm brown skin (#b5703f), the teacher in saffron (#f58220), the students in white and yellow (#f6b91a). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow; classical Indian proportions, modestly draped, each hand well formed, exactly the hands and arms named above and no others. No lettering, watermark or border.
```

With a background · `guru-and-students-scene.webp` · 3:2 · 1536x1024

```text
A bearded teacher seated on a low platform with one hand raised in the teaching gesture, thumb and forefinger joined, and three young students with small tufts of hair seated on the ground before him, palms together, listening; each figure has two arms. Setting: in a forest school under a spreading tree, thatched huts and cows behind, palm-leaf manuscripts on a stand. Colours: warm brown skin (#b5703f), the teacher in saffron (#f58220), the students in white and yellow (#f6b91a); around it, bright green leaves (#3fae49), golden thatch, soft blue hills (#4a8fc9), red earth. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless; classical Indian proportions, modestly draped, each hand well formed, exactly the hands and arms named above and no others. No lettering, watermark or border.
```

### Yogi

**Yogin** · योगिन्

Without a background · `yogi.webp` · 1:1 · 1024x1024

```text
A young yogi seated in the lotus posture, back perfectly straight, two arms, the hands resting on the knees with thumb and forefinger joined, eyes closed, hair tied up, a plain cloth around the waist and one string of beads; seven small lotuses in a vertical line along the spine mark the inner centres. Colours: golden-brown skin (#c98a55), a saffron cloth (#f58220), the seven lotuses from red at the base through orange, yellow, green, blue and indigo to violet at the crown. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow; classical Indian proportions, modestly draped, each hand well formed, exactly the hands and arms named above and no others. No lettering, watermark or border.
```

With a background · `yogi-scene.webp` · 3:2 · 1536x1024

```text
A young yogi seated in the lotus posture, back perfectly straight, two arms, the hands resting on the knees with thumb and forefinger joined, eyes closed, hair tied up, a plain cloth around the waist and one string of beads; seven small lotuses in a vertical line along the spine mark the inner centres. Setting: on a flat rock above a still mountain lake at sunrise, his reflection complete in the water. Colours: golden-brown skin (#c98a55), a saffron cloth (#f58220), the seven lotuses from red at the base through orange, yellow, green, blue and indigo to violet at the crown; around it, a turquoise lake (#22b8c4), snow peaks tinted pink and gold (#f277a8), a clear blue sky. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless; classical Indian proportions, modestly draped, each hand well formed, exactly the hands and arms named above and no others. No lettering, watermark or border.
```

### Temple priest

**Arcaka** · अर्चक

Without a background · `priest.webp` · 1:1 · 1024x1024

```text
A temple priest standing in profile and offering light: hair in a small knot at the back, a sacred thread, ash marks on the arms and brow, a pleated dhoti with a border; two arms, the right hand raising a lit āratī lamp, the left ringing a small bell. Colours: warm brown skin (#a8683c), a white dhoti with a crimson and gold border (#c81d2b), golden-orange flames (#f58220). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow; classical Indian proportions, modestly draped, each hand well formed, exactly the hands and arms named above and no others. No lettering, watermark or border.
```

With a background · `priest-scene.webp` · 3:2 · 1536x1024

```text
A temple priest standing in profile and offering light: hair in a small knot at the back, a sacred thread, ash marks on the arms and brow, a pleated dhoti with a border; two arms, the right hand raising a lit āratī lamp, the left ringing a small bell. Setting: before the open doors of a shrine glowing with many lamps, flower garlands around the doorway, incense in the air. Colours: warm brown skin (#a8683c), a white dhoti with a crimson and gold border (#c81d2b), golden-orange flames (#f58220); around it, garlands of pink and yellow flowers (#d81b60, #f6b91a), dark violet stone (#3d2f7a), a golden glow. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless; classical Indian proportions, modestly draped, each hand well formed, exactly the hands and arms named above and no others. No lettering, watermark or border.
```

### Scribe

**Lipikara** · लिपिकर

Without a background · `scribe.webp` · 1:1 · 1024x1024

```text
A scribe seated on the floor at a low sloping desk, writing on a palm leaf: a neat turban, a trimmed grey beard, a shawl over one shoulder; two arms, the right hand holding an iron stylus, the left steadying the leaf; a stack of finished leaves tied with cord beside him; the leaf shows only fine strokes, no letters. Colours: warm brown skin (#b5703f), a crimson turban (#c81d2b), an emerald shawl (#119a5b), honey-gold leaves (#e0a94a). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow; classical Indian proportions, modestly draped, each hand well formed, exactly the hands and arms named above and no others. No lettering, watermark or border.
```

With a background · `scribe-scene.webp` · 3:2 · 1536x1024

```text
A scribe seated on the floor at a low sloping desk, writing on a palm leaf: a neat turban, a trimmed grey beard, a shawl over one shoulder; two arms, the right hand holding an iron stylus, the left steadying the leaf; a stack of finished leaves tied with cord beside him; the leaf shows only fine strokes, no letters. Setting: in a manuscript room lined with shelves of cloth-wrapped bundles, light falling from one high window. Colours: warm brown skin (#b5703f), a crimson turban (#c81d2b), an emerald shawl (#119a5b), honey-gold leaves (#e0a94a); around it, bundles wrapped in red, yellow and blue cloth, dark wood (#6b3a1f), a golden shaft of light. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless; classical Indian proportions, modestly draped, each hand well formed, exactly the hands and arms named above and no others. No lettering, watermark or border.
```

### Classical dancer

**Nartakī** · नर्तकी

Without a background · `temple-dancer.webp` · 1:1 · 1024x1024

```text
A classical temple dancer in a still, balanced pose: knees turned out and bent, one foot flat and the other on its toes, a pleated silk costume that opens like a fan, flowers in a long braid, head ornaments and ankle bells; two arms, one hand in the lotus gesture at eye level, the other stretched out to the side. Colours: warm brown skin (#b5703f), a silk costume in magenta and emerald with gold borders (#b0125a, #119a5b), white jasmine, red-tinted palms (#e0202f). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow; classical Indian proportions, modestly draped, each hand well formed, exactly the hands and arms named above and no others. No lettering, watermark or border.
```

With a background · `temple-dancer-scene.webp` · 3:2 · 1536x1024

```text
A classical temple dancer in a still, balanced pose: knees turned out and bent, one foot flat and the other on its toes, a pleated silk costume that opens like a fan, flowers in a long braid, head ornaments and ankle bells; two arms, one hand in the lotus gesture at eye level, the other stretched out to the side. Setting: on the stone platform of a pillared temple hall at dusk, carved dancers on the pillars behind and lamps along the edge. Colours: warm brown skin (#b5703f), a silk costume in magenta and emerald with gold borders (#b0125a, #119a5b), white jasmine, red-tinted palms (#e0202f); around it, rose-coloured stone (#c9785a), golden lamps, a deep blue evening (#26358c). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless; classical Indian proportions, modestly draped, each hand well formed, exactly the hands and arms named above and no others. No lettering, watermark or border.
```

### Joined hands (anjali)

**Añjali** · अञ्जलि

Without a background · `joined-hands.webp` · 1:1 · 1024x1024

```text
A pair of hands held palm to palm in añjali, the gesture of greeting and prayer, seen from the front, the picture of them ending at the wrists behind two rows of bangles, fingers straight and close together, a single flower held between the fingertips; exactly two hands with five fingers each. Colours: warm brown skin (#b5703f), red and green glass bangles with gold (#c81d2b, #119a5b), a bright pink lotus bud (#f277a8). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `joined-hands-scene.webp` · 3:2 · 1536x1024

```text
A pair of hands held palm to palm in añjali, the gesture of greeting and prayer, seen from the front, the picture of them ending at the wrists behind two rows of bangles, fingers straight and close together, a single flower held between the fingertips; exactly two hands with five fingers each. Setting: raised toward the rising sun over a wide river, small lamps floating past on leaves. Colours: warm brown skin (#b5703f), red and green glass bangles with gold (#c81d2b, #119a5b), a bright pink lotus bud (#f277a8); around it, an orange sun (#f58220), a river from gold to deep blue (#1273b8), a violet sky (#7b3fc4). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

## Sacred plants and animals

### Lotus

**Padma** · पद्म

Without a background · `lotus.webp` · 1:1 · 1024x1024

```text
One lotus in full bloom seen slightly from above: layered pointed petals opening evenly around a round seed head with fine stamens, a smooth curving stem and one round leaf beneath. Colours: bright pink petals shading to white at the base (#f0468c), a golden-yellow centre (#ffd23f), an emerald leaf (#119a5b). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `lotus-scene.webp` · 3:2 · 1536x1024

```text
One lotus in full bloom seen slightly from above: layered pointed petals opening evenly around a round seed head with fine stamens, a smooth curving stem and one round leaf beneath. Setting: rising from the still water of a temple tank at sunrise, buds and broad leaves around it and the reflection of a temple tower. Colours: bright pink petals shading to white at the base (#f0468c), a golden-yellow centre (#ffd23f), an emerald leaf (#119a5b); around it, turquoise and deep blue water (#22b8c4, #1273b8), an orange and rose sunrise, drops of dew. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Banyan tree

**Nyagrodha** · न्यग्रोध

Without a background · `banyan-tree.webp` · 1:1 · 1024x1024

```text
A great banyan tree, whole, from roots to crown: a broad fluted trunk, wide level branches, many hanging roots that have become new trunks, dense rounded leaves and small red figs; a red and yellow thread wound around the trunk. Colours: rich green leaves in many shades (#3fae49, #119a5b), red-brown bark (#8f4526), scarlet figs (#e0202f). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `banyan-tree-scene.webp` · 3:2 · 1536x1024

```text
A great banyan tree, whole, from roots to crown: a broad fluted trunk, wide level branches, many hanging roots that have become new trunks, dense rounded leaves and small red figs; a red and yellow thread wound around the trunk. Setting: beside a village shrine with a round stone platform at its foot, small lamps between the roots, parrots in the branches and evening light. Colours: rich green leaves in many shades (#3fae49, #119a5b), red-brown bark (#8f4526), scarlet figs (#e0202f); around it, golden evening light, a coral sky (#f2664a), a small shrine painted white and red. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Pipal leaf (ashvattha)

**Aśvatthapatra** · अश्वत्थपत्र

Without a background · `pipal-leaf.webp` · 1:1 · 1024x1024

```text
A single leaf of the sacred fig, the aśvattha: a heart-shaped leaf with a very long, thin tip, a slender stalk, and a fine, exact network of veins. Colours: glowing emerald shading to golden green at the edge (#119a5b, #a8c83a), veins in fine gold. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `pipal-leaf-scene.webp` · 3:2 · 1536x1024

```text
A single leaf of the sacred fig, the aśvattha: a heart-shaped leaf with a very long, thin tip, a slender stalk, and a fine, exact network of veins. Setting: floating on dark, calm water at night, one drop of dew on it holding the reflection of the full moon. Colours: glowing emerald shading to golden green at the edge (#119a5b, #a8c83a), veins in fine gold; around it, deep indigo water (#3a36a8), a silver-white moon, faint turquoise ripples. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Tulasi plant

**Tulasī** · तुलसी

Without a background · `tulasi.webp` · 1:1 · 1024x1024

```text
A holy basil plant, the tulasī, in a square raised masonry planter: a bushy plant with small toothed leaves and slender purple flower spikes, a small niche with a lit lamp in the front of the planter, painted lotus patterns on its sides. Colours: fresh green leaves (#3fae49), violet flower spikes (#7b3fc4), a planter painted turquoise, white and red (#22b8c4, #c81d2b), a golden flame. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `tulasi-scene.webp` · 3:2 · 1536x1024

```text
A holy basil plant, the tulasī, in a square raised masonry planter: a bushy plant with small toothed leaves and slender purple flower spikes, a small niche with a lit lamp in the front of the planter, painted lotus patterns on its sides. Setting: in the middle of a tiled house courtyard at dusk, a floor pattern around the base and a string of small lamps along the veranda. Colours: fresh green leaves (#3fae49), violet flower spikes (#7b3fc4), a planter painted turquoise, white and red (#22b8c4, #c81d2b), a golden flame; around it, red roof tiles (#b5482a), a deep blue dusk (#26358c), warm yellow lamps. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Bilva leaves

**Bilvapatra** · बिल्वपत्र

Without a background · `bilva-leaves.webp` · 1:1 · 1024x1024

```text
A small sprig of bilva with three leaves, each leaf made of three smooth pointed leaflets on one stalk, and one round greenish-gold fruit. Colours: bright fresh green (#3fae49) with paler veins, a golden-green fruit (#c9b83a). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `bilva-leaves-scene.webp` · 3:2 · 1536x1024

```text
A small sprig of bilva with three leaves, each leaf made of three smooth pointed leaflets on one stalk, and one round greenish-gold fruit. Setting: resting on wet dark stone beside a copper pot of water, drops shining on the leaves; no hands shown. Colours: bright fresh green (#3fae49) with paler veins, a golden-green fruit (#c9b83a); around it, blue-black wet stone (#1d2f55), gleaming copper (#c9682f), a line of white ash. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Cow and calf

**Dhenu, Vatsa** · धेनु, वत्स

Without a background · `cow-and-calf.webp` · 1:1 · 1024x1024

```text
A gentle white cow with a rounded hump, long ears and curved horns, turning her head to lick the calf that stands close against her side; a bell on a cord, a flower garland and painted horns. Colours: a snow-white cow, a russet calf (#a8522e), horns painted red and blue (#c81d2b, #2350b8), a garland of marigolds (#f58220). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `cow-and-calf-scene.webp` · 3:2 · 1536x1024

```text
A gentle white cow with a rounded hump, long ears and curved horns, turning her head to lick the calf that stands close against her side; a bell on a cord, a flower garland and painted horns. Setting: in a green meadow by a river in the evening, dust turned golden by a herd coming home and cowherd huts behind. Colours: a snow-white cow, a russet calf (#a8522e), horns painted red and blue (#c81d2b, #2350b8), a garland of marigolds (#f58220); around it, bright green grass (#3fae49), golden dust, a rose and violet sky (#f277a8, #7b3fc4). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Temple elephant

**Gaja** · गज

Without a background · `temple-elephant.webp` · 1:1 · 1024x1024

```text
A festival elephant standing in full dress, seen from the front at a slight angle: a gold forehead shield, a long embroidered cloth over the back, bells on cords, painted ears and trunk, the trunk raised in salute; one animal with four legs, two tusks and no rider. Colours: slate-grey skin with pink and white painted flowers (#f277a8), a bright gold forehead shield, a crimson and royal-blue cloth (#c81d2b, #2350b8). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `temple-elephant-scene.webp` · 3:2 · 1536x1024

```text
A festival elephant standing in full dress, seen from the front at a slight angle: a gold forehead shield, a long embroidered cloth over the back, bells on cords, painted ears and trunk, the trunk raised in salute; one animal with four legs, two tusks and no rider. Setting: in front of a temple gate at a torchlit festival, silk parasols and peacock-feather fans rising on both sides. Colours: slate-grey skin with pink and white painted flowers (#f277a8), a bright gold forehead shield, a crimson and royal-blue cloth (#c81d2b, #2350b8); around it, parasols in magenta, yellow and green (#d81b60, #f6b91a, #119a5b), orange torchlight, a deep blue night. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Peacock

**Mayūra** · मयूर

Without a background · `peacock.webp` · 1:1 · 1024x1024

```text
A peacock seen from the front with its tail fully open in a wide, even fan of eyed feathers, a slender curved neck, a small crest and one foot lifted as if dancing. Colours: a sapphire neck and breast (#2350b8), a tail of emerald, turquoise, violet and bronze gold (#119a5b, #22b8c4, #7b3fc4). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `peacock-scene.webp` · 3:2 · 1536x1024

```text
A peacock seen from the front with its tail fully open in a wide, even fan of eyed feathers, a slender curved neck, a small crest and one foot lifted as if dancing. Setting: on a palace garden terrace as the first monsoon clouds gather, a few raindrops falling and flowering trees behind. Colours: a sapphire neck and breast (#2350b8), a tail of emerald, turquoise, violet and bronze gold (#119a5b, #22b8c4, #7b3fc4); around it, violet rain clouds (#5a3fa0), pink and white blossom (#f277a8), wet golden stone. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Swan (hamsa)

**Haṃsa** · हंस

Without a background · `swan.webp` · 1:1 · 1024x1024

```text
A haṃsa, the sacred swan, gliding in profile: a long curved neck, wings slightly raised, a tail of scrolling feathers in the style of temple carvings, and a string of pearls held in its beak. Colours: pure white feathers with soft blue and rose shading, a coral-orange beak (#f2664a), shining pearls. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `swan-scene.webp` · 3:2 · 1536x1024

```text
A haṃsa, the sacred swan, gliding in profile: a long curved neck, wings slightly raised, a tail of scrolling feathers in the style of temple carvings, and a string of pearls held in its beak. Setting: on Lake Mānasa among lotuses, snow mountains reflected in the water. Colours: pure white feathers with soft blue and rose shading, a coral-orange beak (#f2664a), shining pearls; around it, turquoise water (#22b8c4), bright pink lotuses (#f0468c), peaks in violet and gold (#7b3fc4). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Cobra (naga)

**Nāga** · नाग

Without a background · `cobra.webp` · 1:1 · 1024x1024

```text
A sacred cobra rising from three even coils with its hood spread, seen from the front: fine regular scales, the spectacle mark on the hood, a small jewel on its head, a calm, watchful look. Colours: emerald and gold scales (#119a5b), a hood with a turquoise mark (#22b8c4), a glowing ruby (#b3123b). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `cobra-scene.webp` · 3:2 · 1536x1024

```text
A sacred cobra rising from three even coils with its hood spread, seen from the front: fine regular scales, the spectacle mark on the hood, a small jewel on its head, a calm, watchful look. Setting: beside an old carved serpent stone under a tree, with offerings of milk, turmeric and flowers. Colours: emerald and gold scales (#119a5b), a hood with a turquoise mark (#22b8c4), a glowing ruby (#b3123b); around it, a stone rubbed with yellow turmeric and red kumkuma (#f6b91a, #e0202f), white flowers, deep green shade. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Lion

**Siṃha** · सिंह

Without a background · `lion.webp` · 1:1 · 1024x1024

```text
A lion seated upright in the manner of temple guardians: a broad chest, one forepaw raised, a mane of tight, even curls, round eyes, an open mouth and a tail that curves up behind. Colours: tawny gold fur (#e0a03a) with a flame-orange mane (#f58220), a crimson tongue, a jewelled collar in ruby and emerald. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `lion-scene.webp` · 3:2 · 1536x1024

```text
A lion seated upright in the manner of temple guardians: a broad chest, one forepaw raised, a mane of tight, even curls, round eyes, an open mouth and a tail that curves up behind. Setting: beside the bottom step of a hill temple of the Goddess, red flags flying above and mountains behind. Colours: tawny gold fur (#e0a03a) with a flame-orange mane (#f58220), a crimson tongue, a jewelled collar in ruby and emerald; around it, scarlet flags (#e0202f), blue-green hills (#0f8f93), warm late sun. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Makara

**Makara** · मकर

Without a background · `makara.webp` · 1:1 · 1024x1024

```text
A makara, the water creature of temple carvings, in profile: crocodile jaws, a short raised trunk, small round ears, lion-like forelegs, a scaled body and a great tail that breaks into curling leaf scrolls, a string of pearls falling from its mouth. Colours: emerald and turquoise scales (#119a5b, #22b8c4), a coral mouth (#f2664a), gold scrolls, white pearls. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `makara-scene.webp` · 3:2 · 1536x1024

```text
A makara, the water creature of temple carvings, in profile: crocodile jaws, a short raised trunk, small round ears, lion-like forelegs, a scaled body and a great tail that breaks into curling leaf scrolls, a string of pearls falling from its mouth. Setting: rising out of swirling river water below the spout of a carved stone fountain. Colours: emerald and turquoise scales (#119a5b, #22b8c4), a coral mouth (#f2664a), gold scrolls, white pearls; around it, deep blue water with white foam (#1273b8), rose-coloured stone (#c9785a), pink lotus petals. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

## Sky, temples and sacred places

### Sun disc

**Sūryabimba** · सूर्यबिम्ब

Without a background · `sun.webp` · 1:1 · 1024x1024

```text
A sun disc with a calm human face at its centre: a round face with a small forehead mark and a slight smile, framed by a ring of beads, and straight and wavy rays in turn all around it. Colours: a golden face, rays from yellow through orange to scarlet (#ffd23f, #f58220, #e0202f), a crimson forehead mark. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `sun-scene.webp` · 3:2 · 1536x1024

```text
A sun disc with a calm human face at its centre: a round face with a small forehead mark and a slight smile, framed by a ring of beads, and straight and wavy rays in turn all around it. Setting: rising over the ocean between two thin bands of cloud, one path of light across the water. Colours: a golden face, rays from yellow through orange to scarlet (#ffd23f, #f58220, #e0202f), a crimson forehead mark; around it, a turquoise and deep blue sea (#22b8c4, #1273b8), rose and violet clouds (#f277a8, #7b3fc4). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Crescent moon

**Candrakalā** · चन्द्रकला

Without a background · `crescent-moon.webp` · 1:1 · 1024x1024

```text
A thin crescent moon lying at a slight tilt with fine engraved shading on its inner curve, one bright star close to its upper tip and a few white night-lilies below it. Colours: a luminous silver-white and pale gold crescent, a pale blue star (#9fd0ff), white lilies with green leaves (#3fae49). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `crescent-moon-scene.webp` · 3:2 · 1536x1024

```text
A thin crescent moon lying at a slight tilt with fine engraved shading on its inner curve, one bright star close to its upper tip and a few white night-lilies below it. Setting: over a dark lake among mountains, the crescent reflected as a broken line of light and the lunar mansions as faint constellations above. Colours: a luminous silver-white and pale gold crescent, a pale blue star (#9fd0ff), white lilies with green leaves (#3fae49); around it, a deep indigo and violet night (#26358c, #7b3fc4), a turquoise shimmer on the water. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### South Indian temple tower (gopuram)

**Gopura** · गोपुर

Without a background · `gopuram.webp` · 1:1 · 1024x1024

```text
A South Indian temple gate tower, whole and seen from the front: a tall stepped pyramid of many storeys crowded with small carved and painted figures, a barrel-shaped roof with a row of pointed finials, and a high dark doorway at the bottom. Colours: painted storeys in turquoise, coral, yellow, green and pink (#22b8c4, #f2664a, #f6b91a, #3fae49), gold finials. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `gopuram-scene.webp` · 3:2 · 1536x1024

```text
A South Indian temple gate tower, whole and seen from the front: a tall stepped pyramid of many storeys crowded with small carved and painted figures, a barrel-shaped roof with a row of pointed finials, and a high dark doorway at the bottom. Setting: reflected in a large stepped temple tank at sunrise, coconut palms on both sides and birds circling. Colours: painted storeys in turquoise, coral, yellow, green and pink (#22b8c4, #f2664a, #f6b91a, #3fae49), gold finials; around it, a rose and orange sky (#f277a8, #f58220), dark green palms, still blue water. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### North Indian temple spire (shikhara)

**Śikhara** · शिखर

Without a background · `shikhara.webp` · 1:1 · 1024x1024

```text
A North Indian stone temple, whole and seen at a slight angle: a tall curving spire built of clustered smaller spires, a ribbed round stone and a pot finial on top, a long triangular flag, a pillared porch and a flight of steps. Colours: warm honey and rose sandstone (#d99a5b, #c9785a), a scarlet flag (#e0202f), a gleaming gold finial. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `shikhara-scene.webp` · 3:2 · 1536x1024

```text
A North Indian stone temple, whole and seen at a slight angle: a tall curving spire built of clustered smaller spires, a ribbed round stone and a pot finial on top, a long triangular flag, a pillared porch and a flight of steps. Setting: on a high platform among trees in late golden light, distant hills behind. Colours: warm honey and rose sandstone (#d99a5b, #c9785a), a scarlet flag (#e0202f), a gleaming gold finial; around it, deep green trees (#1f6b4f), a clear turquoise sky turning gold (#22b8c4), violet hills. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Hermitage (ashrama)

**Āśrama** · आश्रम

Without a background · `hermitage.webp` · 1:1 · 1024x1024

```text
A small forest hermitage: one round thatched hut with a low door, a square brick fire altar with a thread of smoke, water pots on a stand, bark cloth drying on a branch and a deer lying at the door; no people. Colours: golden thatch (#e0a94a), red-brown clay walls with white patterns (#a8452e), a saffron cloth (#f58220), a tawny deer. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: only the small piece of ground or water it stands on, cut out cleanly like a model, with no sky, distance or halo. No lettering, watermark or border.
```

With a background · `hermitage-scene.webp` · 3:2 · 1536x1024

```text
A small forest hermitage: one round thatched hut with a low door, a square brick fire altar with a thread of smoke, water pots on a stand, bark cloth drying on a branch and a deer lying at the door; no people. Setting: in a clearing beside a stream in a deep forest at dawn, flowering trees all around and mist between the trunks. Colours: golden thatch (#e0a94a), red-brown clay walls with white patterns (#a8452e), a saffron cloth (#f58220), a tawny deer; around it, layered greens (#3fae49, #119a5b), pink and white blossom (#f277a8), a turquoise stream (#22b8c4). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### River steps (ghat)

**Ghaṭṭa, Tīrtha** · घट्ट, तीर्थ

Without a background · `river-steps.webp` · 1:1 · 1024x1024

```text
A flight of broad stone river steps going down into the water, with a small domed shrine and a leaning temple at the top, bamboo parasols, one moored wooden boat and a row of lit lamps along the lowest step; no people. Colours: warm red and ochre stone (#c4512e, #d99a3c), a boat painted blue and yellow (#2350b8, #f6b91a), golden flames. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: only the small piece of ground or water it stands on, cut out cleanly like a model, with no sky, distance or halo. No lettering, watermark or border.
```

With a background · `river-steps-scene.webp` · 3:2 · 1536x1024

```text
A flight of broad stone river steps going down into the water, with a small domed shrine and a leaning temple at the top, bamboo parasols, one moored wooden boat and a row of lit lamps along the lowest step; no people. Setting: on the Gaṅgā at evening worship, tall old buildings rising behind and hundreds of small floating lamps on the river. Colours: warm red and ochre stone (#c4512e, #d99a3c), a boat painted blue and yellow (#2350b8, #f6b91a), golden flames; around it, a magenta and violet dusk (#b0125a, #7b3fc4), a deep blue river with golden reflections (#1273b8). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Mount Kailasa

**Kailāsa** · कैलास

Without a background · `mount-kailasa.webp` · 1:1 · 1024x1024

```text
Mount Kailāsa: one great snow-covered peak shaped like a rounded pyramid with level bands of rock and a long vertical cleft, standing clear on its own base of dark foothills. Colours: bright white snow with blue and violet shadows (#4aa3e8, #7b3fc4), a summit lit pink and gold (#f277a8, #ffd23f). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: only the small piece of ground or water it stands on, cut out cleanly like a model, with no sky, distance or halo. No lettering, watermark or border.
```

With a background · `mount-kailasa-scene.webp` · 3:2 · 1536x1024

```text
Mount Kailāsa: one great snow-covered peak shaped like a rounded pyramid with level bands of rock and a long vertical cleft, standing clear on its own base of dark foothills. Setting: above Lake Mānasa at first light, a crescent moon beside the summit and a line of small prayer lamps on the shore. Colours: bright white snow with blue and violet shadows (#4aa3e8, #7b3fc4), a summit lit pink and gold (#f277a8, #ffd23f); around it, a deep turquoise lake (#0fa3a3), an indigo sky (#3a36a8), stars. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```

### Temple chariot (ratha)

**Ratha** · रथ

Without a background · `temple-chariot.webp` · 1:1 · 1024x1024

```text
A festival temple chariot, whole and seen at a slight angle: a tall carved wooden base with four large solid wheels, a high tower of cloth in stripes over wooden poles, a round top with a finial and flag, thick pulling ropes coiled in front; no people. Colours: cloth in red, yellow and green (#e0202f, #f6b91a, #119a5b), red-brown carved wood (#8f4526), gold finial, wheels painted with white and red flowers. Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. No lettering, watermark or border.
```

With a background · `temple-chariot-scene.webp` · 3:2 · 1536x1024

```text
A festival temple chariot, whole and seen at a slight angle: a tall carved wooden base with four large solid wheels, a high tower of cloth in stripes over wooden poles, a round top with a finial and flag, thick pulling ropes coiled in front; no people. Setting: in a wide temple street decorated with banana plants and paper streamers on the festival morning, a temple tower at the far end. Colours: cloth in red, yellow and green (#e0202f, #f6b91a, #119a5b), red-brown carved wood (#8f4526), gold finial, wheels painted with white and red flowers; around it, a clear blue sky (#4aa3e8), green banana leaves, streamers in pink and orange (#d81b60, #f58220). Style: a richly hand-coloured copperplate engraving with gold leaf, in the glowing jewel tones of a South Indian temple painting; vivid, saturated colour laid over fine engraved hatching that stays visible; burnished gold (#c9a45c to #f0d68a) on metal, jewels and outlines; warm light on the subject so its colours glow; the surroundings in deep, rich colours, a little darker and softer than the subject, fading to black (#0b0a08) at the edges; a quiet overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small stars, dotted constellations joined by fine lines); a landscape 3:2 plate with the subject as the one clear focus in the centre; museum quality, reverent, timeless. No lettering, watermark or border.
```
