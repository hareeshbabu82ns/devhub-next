# Image prompts for the logo and the app: gold accent

Prompts for the DevHub logo and for every other place in the app that shows a picture, as gold engravings with one quiet accent colour. They
match [the gods](visvarupa-god-image-prompts-gold-accent.md) and [the symbols](visvarupa-symbol-image-prompts-gold-accent.md).

They come in two styles, with the same subjects:

| Style | Look | Good for |
| --- | --- | --- |
| [Colourful](visvarupa-app-image-prompts.md) | Jewel tones with gold leaf | A bright icon that stands out on a phone |
| **Gold accent** (this page) | Gold on black, with one quiet accent colour | Matching the app's black and gold theme and [the Canon](visvarupa-image-prompts.md) |

Machine-readable copy: [visvarupa-app-image-prompts-gold-accent.json](visvarupa-app-image-prompts-gold-accent.json).

All of this is written by a script. To change an entry in both styles at once, edit
[app.mjs](../scripts/image-prompts/app.mjs) and run `node scripts/image-prompts/build.mjs`. Changes made here by hand are
lost the next time it runs.

## Contents

- [What to make](#what-to-make)
- [Handing the pictures over](#handing-the-pictures-over)
- [What each picture becomes](#what-each-picture-becomes)
- [Tool notes](#tool-notes)
- Logo: [Temple](#temple), [Lotus book](#lotus-book), [Lamp](#lamp)
- Default pictures: [Default thumbnail](#default-thumbnail), [Default profile picture](#default-profile-picture), [Audio cover](#audio-cover)
- Pages: [Home page, light themes](#home-page-light-themes), [Home page, dark themes](#home-page-dark-themes), [Sign-in page](#sign-in-page), [Share picture](#share-picture)
- Section pictures: [Library](#library), [Dictionary](#dictionary), [Scripts](#scripts), [Search](#search), [Today](#today), [Ask AI](#ask-ai)
- Messages: [Page not found](#page-not-found), [Something went wrong](#something-went-wrong), [Nothing here yet](#nothing-here-yet)

## What to make

1. **Choose one style** for the whole app, this one or the other.
2. **Choose one idea for the logo**: [temple](#temple), [lotus book](#lotus-book), [lamp](#lamp). Try the icon prompt of each, look at the results very
   small, and keep the one you still recognise.
3. **Make the other two logo files** for that idea, with the icon attached so all three show the same thing.
4. **Make the rest** in any order. Attach a picture you like as the style reference each time.

That is 19 pictures in all, and you can stop at any point: whatever you don't make stays as it is today. The logo alone is a
good first step.

## Handing the pictures over

Save them in `data/app-art/` in this project. That folder is kept out of git, and the pictures stay at full size there. Then say
which are ready, and Claude can put them in place.

- Use the file names given here, so each picture finds its place. PNG at the largest size your tool offers is best.
- Leave them as they came: don't resize, round the corners, or convert them.
- Don't add the name "DevHub" to any picture. Image tools misspell words, and the app sets the name in its own font.

## What each picture becomes

"Replaces" means the app shows a picture there now. "New" means the page needs a small change to show one, made when the picture goes
in.

| Picture | Where it goes | |
| --- | --- | --- |
| Logo icon | Browser tab, home-screen icons for phones and computers, and the middle of all 88 iPhone and iPad launch screens | Replaces |
| Logo mark | The one-colour logo in the side menu, on the sign-in page and on the home page; also the browser tab at its smallest | Replaces |
| Logo emblem | Sign-in and welcome e-mails, which point to a picture that doesn't exist today | Replaces |
| [Default thumbnail](#default-thumbnail) | Library entries without a picture of their own (`default-om_256.png`, `default-om_512.png`) | Replaces |
| [Default profile picture](#default-profile-picture) | People without a photo, who get the Om picture today | New |
| [Audio cover](#audio-cover) | The phone's lock screen while audio plays; it shows the app icon today | New |
| [Home page, light themes](#home-page-light-themes) | The background of the welcome text on the home page, in the light themes | New |
| [Home page, dark themes](#home-page-dark-themes) | The same place in the dark themes; attach the day picture, so both show the same temple | New |
| [Sign-in page](#sign-in-page) | The panel beside the sign-in form, behind the verse "lead me from darkness to light" | New |
| [Share picture](#share-picture) | The preview shown when someone sends a link to the app; the name is set in the app's own font afterwards | New |
| [Library](#library) | The home page card "Stotras & Scriptures" | New |
| [Dictionary](#dictionary) | The home page card "Multilingual Dictionaries", and the Dictionary shortcut of the installed app | New |
| [Scripts](#scripts) | The home page card "Read in Your Script" | New |
| [Search](#search) | The home page card "Search & Bookmarks" | New |
| [Today](#today) | The Dashboard shortcut of the installed app, where the day's panchangam is | New |
| [Ask AI](#ask-ai) | The Ask AI shortcut of the installed app | New |
| [Page not found](#page-not-found) | The "Page not found" page | New |
| [Something went wrong](#something-went-wrong) | The page shown when something fails to load | New |
| [Nothing here yet](#nothing-here-yet) | Empty lists: no bookmarks, no search results | New |

You only make one icon. The other icon sizes, the round and square versions, and the launch screens are all made from it. The slowly
turning mandala stays a drawing made by the app, because image tools can't draw one evenly enough to turn.

## Tool notes

The notes in [the first set](visvarupa-image-prompts.md#tool-notes) apply here too. In addition:

- **Transparent background**: if your tool can't make one, the prompt asks for flat mid-grey. Hand it over like that; it can be
  removed afterwards.
- **Shape**: if your tool doesn't offer the exact shape, take the nearest one that is larger, and leave the cropping for later.
- **Exclusions**: each entry in the JSON has its own `negative`, and its `midjourney` line already holds the matching `--no` list.
  The logo's lists don't exclude logos, unlike those of the other sets.

## Logo

Three ideas, each with an icon, an emblem and a mark. Choose one. The icon keeps to the middle of its square because phones cut the
corners off, some of them to a circle.

### Temple

Today's logo, redrawn. To stay close to it, attach `public/pwa-512x512.png` and begin the prompt with "Redraw the attached logo." The mark is optional here: the one the app has now already fits.

Icon · `logo-temple-icon-gold.png` · 1:1 · 1024x1024

```text
A small Indian temple seen straight on, drawn very simply: a broad base step, two pillars on each side of one open doorway, a flat roof slab, and above it a single tall tower with curved sides and a small pointed flag at the top flying to the right; an even ring of plain lotus petals stands around the temple like the rays of a rising sun. Style: a struck gold seal: bold, simple shapes, clearly recognisable at 48 pixels, in burnished gold (#c9a45c to #e3c584) with sepia shading and only a few broad engraved lines for depth, on obsidian black (#0b0a08) with a faint warm glow behind the subject; a full square picture whose background runs to all four edges, with no rounded corners, no border and no transparency; the subject well inside the middle 60% of the width and height, with only plain background around it. Accent: sindoor orange (#dd7f3a) on the flag. No lettering, watermark or border.
```

Emblem, without a background · `logo-temple-emblem-gold.png` · 1:1 · 1024x1024

```text
A small Indian temple seen straight on, drawn very simply: a broad base step, two pillars on each side of one open doorway, a flat roof slab, and above it a single tall tower with curved sides and a small pointed flag at the top flying to the right; an even ring of plain lotus petals stands around the temple like the rays of a rising sun. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; a thin, dark sepia outer line (#4a3a22), so the picture stands out on cream and on black alike; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: sindoor orange (#dd7f3a) on the flag. No lettering, watermark or border.
```

Mark, in one colour · `logo-temple-mark.png` · 1:1 · 1024x1024 · the same in both styles

```text
A small Indian temple seen straight on, drawn very simply: a broad base step, two pillars on each side of one open doorway, a flat roof slab, and above it a single tall tower with curved sides and a small pointed flag at the top flying to the right. Style: a flat, one-colour pictogram: solid pure black (#000000) on a pure white background (#ffffff), bold, even shapes, every opening a clean white gap; front-on; filling about 90% of a square picture; no grey, no shading, no hatching, no outline around the whole; recognisable at 16 pixels. No lettering, watermark or border.
```

### Lotus book

For an app about texts: a book opening out of a lotus.

Icon · `logo-lotus-book-icon-gold.png` · 1:1 · 1024x1024

```text
An open lotus seen from the side, drawn very simply, with five broad petals, and rising from its middle an open book of long palm leaves, its two halves spread evenly to the left and right like wings, the leaves blank; one small pointed flame stands above the middle of the book, inside a thin circle. Style: a struck gold seal: bold, simple shapes, clearly recognisable at 48 pixels, in burnished gold (#c9a45c to #e3c584) with sepia shading and only a few broad engraved lines for depth, on obsidian black (#0b0a08) with a faint warm glow behind the subject; a full square picture whose background runs to all four edges, with no rounded corners, no border and no transparency; the subject well inside the middle 60% of the width and height, with only plain background around it. Accent: lotus pink (#d58a9d) on the petal tips. No lettering, watermark or border.
```

Emblem, without a background · `logo-lotus-book-emblem-gold.png` · 1:1 · 1024x1024

```text
An open lotus seen from the side, drawn very simply, with five broad petals, and rising from its middle an open book of long palm leaves, its two halves spread evenly to the left and right like wings, the leaves blank; one small pointed flame stands above the middle of the book, inside a thin circle. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; a thin, dark sepia outer line (#4a3a22), so the picture stands out on cream and on black alike; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: lotus pink (#d58a9d) on the petal tips. No lettering, watermark or border.
```

Mark, in one colour · `logo-lotus-book-mark.png` · 1:1 · 1024x1024 · the same in both styles

```text
An open lotus seen from the side, drawn very simply, with five broad petals, and rising from its middle an open book of long palm leaves, its two halves spread evenly to the left and right like wings, the leaves blank. Style: a flat, one-colour pictogram: solid pure black (#000000) on a pure white background (#ffffff), bold, even shapes, every opening a clean white gap; front-on; filling about 90% of a square picture; no grey, no shading, no hatching, no outline around the whole; recognisable at 16 pixels. No lettering, watermark or border.
```

### Lamp

The simplest shape of the three, so the clearest at very small sizes.

Icon · `logo-lamp-icon-gold.png` · 1:1 · 1024x1024

```text
A small clay oil lamp seen straight on, drawn very simply: a wide, shallow bowl on a low foot, and one tall flame standing in the middle, shaped like a lotus bud; an even half-circle of plain lotus petals fans out behind the flame. Style: a struck gold seal: bold, simple shapes, clearly recognisable at 48 pixels, in burnished gold (#c9a45c to #e3c584) with sepia shading and only a few broad engraved lines for depth, on obsidian black (#0b0a08) with a faint warm glow behind the subject; a full square picture whose background runs to all four edges, with no rounded corners, no border and no transparency; the subject well inside the middle 60% of the width and height, with only plain background around it. Accent: sindoor orange (#dd7f3a) in the heart of the flame. No lettering, watermark or border.
```

Emblem, without a background · `logo-lamp-emblem-gold.png` · 1:1 · 1024x1024

```text
A small clay oil lamp seen straight on, drawn very simply: a wide, shallow bowl on a low foot, and one tall flame standing in the middle, shaped like a lotus bud; an even half-circle of plain lotus petals fans out behind the flame. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; a thin, dark sepia outer line (#4a3a22), so the picture stands out on cream and on black alike; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: sindoor orange (#dd7f3a) in the heart of the flame. No lettering, watermark or border.
```

Mark, in one colour · `logo-lamp-mark.png` · 1:1 · 1024x1024 · the same in both styles

```text
A small clay oil lamp seen straight on, drawn very simply: a wide, shallow bowl on a low foot, and one tall flame standing in the middle, shaped like a lotus bud. Style: a flat, one-colour pictogram: solid pure black (#000000) on a pure white background (#ffffff), bold, even shapes, every opening a clean white gap; front-on; filling about 90% of a square picture; no grey, no shading, no hatching, no outline around the whole; recognisable at 16 pixels. No lettering, watermark or border.
```

## Default pictures

### Default thumbnail

`default-thumbnail-gold.png` · 1:1 · 1024x1024 · for library entries without a picture of their own (`default-om_256.png`, `default-om_512.png`)

Image tools often draw this sign wrongly. Attach `public/default-om_512.png` with the prompt, so the tool can copy the sign from it.

```text
The sacred sign Oṃ in its Devanāgarī form, ॐ: a shape like a rounded figure 3, a curved tail sweeping out to the right from its middle, and above them a small crescent lying open upward with a single dot over it; the sign is large and solid, in the middle of an inner and an outer ring of lotus petals. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; a thin, dark sepia outer line (#4a3a22), so the picture stands out on cream and on black alike; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: sindoor orange (#dd7f3a) on the inner petals. No other lettering, watermark or border.
```

### Default profile picture

`default-avatar-gold.png` · 1:1 · 1024x1024 · for people without a photo, who get the Om picture today

```text
One lotus flower in full bloom seen from the side, with a few broad, rounded petals, resting on a single curved ripple of water. Style: a struck gold seal: bold, simple shapes, clearly recognisable at 48 pixels, in burnished gold (#c9a45c to #e3c584) with sepia shading and only a few broad engraved lines for depth, on obsidian black (#0b0a08) with a faint warm glow behind the subject; a full square picture whose background runs to all four edges, with no rounded corners, no border and no transparency; the subject well inside the middle 60% of the width and height, with only plain background around it. Accent: lotus pink (#d58a9d) on the petal tips. No lettering, watermark or border.
```

### Audio cover

`audio-cover-gold.png` · 1:1 · 1024x1024 · for the phone's lock screen while audio plays; it shows the app icon today

```text
A Sarasvatī vīṇā lying at a gentle slant, whole, with its large round bowl, long fretted neck, carved scroll and smaller second gourd, and three wide rings of sound spreading out behind it. Style: a struck gold seal: bold, simple shapes, clearly recognisable at 48 pixels, in burnished gold (#c9a45c to #e3c584) with sepia shading and only a few broad engraved lines for depth, on obsidian black (#0b0a08) with a faint warm glow behind the subject; a full square picture whose background runs to all four edges, with no rounded corners, no border and no transparency; the subject well inside the middle 60% of the width and height, with only plain background around it. Accent: kumkuma crimson (#c4534a) on the scroll. No lettering, watermark or border.
```

## Pages

Each keeps a large part plain and empty: that is where the app puts its text. If a tool fills it in, ask again for that part to be empty.

### Home page, light themes

`home-day-gold.png` · 16:9 · 1920x1080 · for the background of the welcome text on the home page, in the light themes

```text
The bank of a sacred river just after sunrise: broad stone steps lead down to still water, a small temple with one curved tower and a flag stands in the middle between two lower shrines and two old trees, a few leaf boats with flowers float in front, and a few small white birds fly low over the trees; no people. Style: antique copperplate engraving printed in sepia and dark gold ink on pale parchment (#f1ebdf); fine hairline hatching and cross-hatching; linework from deep sepia (#4a3a22) to dark gold (#8e6a24); a very faint overlay of sacred geometry in thin gold hairlines; a calm, symmetrical composition that melts into plain, empty parchment at the top and sides, with no dark areas; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a wide 16:9 picture; the scene fills only the lowest third, with the temple exactly in the middle; the upper two thirds stay plain and almost empty. Accent: kumkuma crimson (#c4534a) on the flag. No lettering, watermark or border.
```

### Home page, dark themes

`home-night-gold.png` · 16:9 · 1920x1080 · for the same place in the dark themes; attach the day picture, so both show the same temple

```text
The bank of a sacred river at night: broad stone steps lead down to still water, a small temple with one curved tower and a flag stands in the middle between two lower shrines and two old trees, its doorway lit from inside, a few leaf boats with small burning lamps float in front, and a thin crescent moon stands high on the left; no people. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a wide 16:9 picture; the scene fills only the lowest third, with the temple exactly in the middle; the upper two thirds stay plain and almost empty. Accent: sindoor orange (#dd7f3a) in the lamp flames. No lettering, watermark or border.
```

### Sign-in page

`sign-in-gold.png` · 4:5 · 1024x1280 · for the panel beside the sign-in form, behind the verse "lead me from darkness to light"

```text
A long, dark temple corridor seen from inside, straight down the middle: rows of carved stone pillars on both sides, a smooth floor that catches the light, and at the far end a tall open doorway with the rising sun standing in it; no people. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); symmetrical, centred, calm composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; an upright 4:5 picture; the main light in the upper middle; the lowest third and the top left corner dark, plain and quiet; nothing important near the sides. Accent: sindoor orange (#dd7f3a) in the rising sun. No lettering, watermark or border.
```

### Share picture

`share-gold.png` · 1.91:1 · 1200x630 · for the preview shown when someone sends a link to the app; the name is set in the app's own font afterwards

```text
An open palm-leaf manuscript on a low carved wooden book stand with a burning brass oil lamp beside it, the leaves covered in fine, unreadable lines, and thin threads of light rising from them into an even ring of lotus petals. Style: antique copperplate engraving and gold-leaf etching on a pure black background (#0b0a08); fine hairline hatching and cross-hatching; burnished gold linework from #c9a45c to #e3c584 with soft warm highlights and deep sepia shadows; an overlay of sacred geometry in thin gold hairlines (concentric circles, meridian arcs, radial rays, small four- and eight-point stars, dotted constellations joined by fine lines); calm, balanced composition with generous black negative space and a soft vignette; museum bookplate / Folio Society frontispiece quality; reverent, scholarly, timeless; a wide 1.91:1 picture; the subject whole and clear in the right half; the left half dark, plain and almost empty; nothing important close to the edges. Accent: sindoor orange (#dd7f3a) in the flame. No lettering, watermark or border.
```

## Section pictures

### Library

`section-library-gold.png` · 1:1 · 1024x1024 · for the home page card "Stotras & Scriptures"

```text
A stack of three palm-leaf manuscripts between wooden covers, each bundle tied with a cord. Style: a vintage gold engraving, burnished gold (#c9a45c to #e3c584) with sepia shading and a few broad hatching lines; bold, simple shapes, clearly recognisable at 48 pixels; a thin, dark sepia outer line (#4a3a22), so the picture stands out on cream and on black alike; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: kumkuma crimson (#c4534a) on the cords. No lettering, watermark or border.
```

### Dictionary

`section-dictionary-gold.png` · 1:1 · 1024x1024 · for the home page card "Multilingual Dictionaries", and the Dictionary shortcut of the installed app

```text
One thick, bound book standing upright and half open, its pages fanned out and blank, with a long silk ribbon hanging from it. Style: a vintage gold engraving, burnished gold (#c9a45c to #e3c584) with sepia shading and a few broad hatching lines; bold, simple shapes, clearly recognisable at 48 pixels; a thin, dark sepia outer line (#4a3a22), so the picture stands out on cream and on black alike; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: sea green (#5fa08c) on the ribbon. No lettering, watermark or border.
```

### Scripts

`section-scripts-gold.png` · 1:1 · 1024x1024 · for the home page card "Read in Your Script"

```text
A reed pen and an iron palm-leaf stylus crossed behind a small, round brass inkpot. Style: a vintage gold engraving, burnished gold (#c9a45c to #e3c584) with sepia shading and a few broad hatching lines; bold, simple shapes, clearly recognisable at 48 pixels; a thin, dark sepia outer line (#4a3a22), so the picture stands out on cream and on black alike; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: sea green (#5fa08c) on the ink. No lettering, watermark or border.
```

### Search

`section-search-gold.png` · 1:1 · 1024x1024 · for the home page card "Search & Bookmarks"

```text
A round brass magnifying glass with a carved handle, held over a single green pipal leaf that shows larger through the glass. Style: a vintage gold engraving, burnished gold (#c9a45c to #e3c584) with sepia shading and a few broad hatching lines; bold, simple shapes, clearly recognisable at 48 pixels; a thin, dark sepia outer line (#4a3a22), so the picture stands out on cream and on black alike; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: sea green (#5fa08c) on the leaf. No lettering, watermark or border.
```

### Today

`section-today-gold.png` · 1:1 · 1024x1024 · for the Dashboard shortcut of the installed app, where the day's panchangam is

```text
A round sun with short, even rays and a thin crescent moon resting against its lower edge. Style: a vintage gold engraving, burnished gold (#c9a45c to #e3c584) with sepia shading and a few broad hatching lines; bold, simple shapes, clearly recognisable at 48 pixels; a thin, dark sepia outer line (#4a3a22), so the picture stands out on cream and on black alike; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: sindoor orange (#dd7f3a) on the tips of the rays. No lettering, watermark or border.
```

### Ask AI

`section-ask-gold.png` · 1:1 · 1024x1024 · for the Ask AI shortcut of the installed app

```text
One parrot, the speaking bird of old Indian tales, sitting on a brass ring perch, seen from the side, its head tilted as if listening. Style: a vintage gold engraving, burnished gold (#c9a45c to #e3c584) with sepia shading and a few broad hatching lines; bold, simple shapes, clearly recognisable at 48 pixels; a thin, dark sepia outer line (#4a3a22), so the picture stands out on cream and on black alike; one single subject on its own, whole, centred and filling about 80% of a square picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: kumkuma crimson (#c4534a) on the beak. No lettering, watermark or border.
```

## Messages

### Page not found

`state-not-found-gold.png` · 4:3 · 1200x900 · for the "Page not found" page

```text
A small, empty wooden river boat with one painted band along its side, drifted off on its own, its rope trailing loose in the water, one oar laid across it. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; a thin, dark sepia outer line (#4a3a22), so the picture stands out on cream and on black alike; one single subject on its own, whole, centred and filling about 80% of a landscape 4:3 picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: only the small piece of ground or water it stands on, cut out cleanly like a model, with no sky, distance or halo. Accent: kumkuma crimson (#c4534a) on the painted band of the boat. No lettering, watermark or border.
```

### Something went wrong

`state-error-gold.png` · 4:3 · 1200x900 · for the page shown when something fails to load

```text
A brass oil lamp that has just gone out, one thin curl of smoke rising from its wick, and beside it a small oil jug, ready to fill it again. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; a thin, dark sepia outer line (#4a3a22), so the picture stands out on cream and on black alike; one single subject on its own, whole, centred and filling about 80% of a landscape 4:3 picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: sindoor orange (#dd7f3a) on the ember of the wick. No lettering, watermark or border.
```

### Nothing here yet

`state-empty-gold.png` · 4:3 · 1200x900 · for empty lists: no bookmarks, no search results

```text
An empty, carved wooden book stand, open in the shape of an X, with a folded silk cloth on it and one fresh lotus beside it, ready for a book. Style: a vintage gold engraving with fine line hatching, burnished gold (#c9a45c to #e3c584) with sepia shading; a thin, dark sepia outer line (#4a3a22), so the picture stands out on cream and on black alike; one single subject on its own, whole, centred and filling about 80% of a landscape 4:3 picture, with clean, crisp edges; a fully transparent background (if that is not possible, one flat mid-grey background that is easy to remove); nothing else in the picture: no ground, scenery, halo or cast shadow. Accent: lotus pink (#d58a9d) on the lotus. No lettering, watermark or border.
```
