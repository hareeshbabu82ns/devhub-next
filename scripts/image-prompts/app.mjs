/**
 * The app's own pictures: the logo in three ideas, and one entry for every other place that shows a picture.
 * colours: the colourful style; accent: the gold accent style.
 */

/** Each idea needs an icon, an emblem and a mark. Choose one idea for the whole app. */
export const LOGO_IDEAS = [
  {
    slug: "temple",
    heading: "Temple",
    intro:
      "Today's logo, redrawn. To stay close to it, attach `public/pwa-512x512.png` and begin the prompt with \"Redraw the attached logo.\" The mark is optional here: the one the app has now already fits.",
    shape:
      "a small Indian temple seen straight on, drawn very simply: a broad base step, two pillars on each side of one open doorway, a flat roof slab, and above it a single tall tower with curved sides and a small pointed flag at the top flying to the right",
    around: "an even ring of plain lotus petals stands around the temple like the rays of a rising sun",
    colours:
      "the temple in warm cream and bright gold (#fff6e0, #f6c35a), the doorway glowing crimson (#c81d2b), the flag scarlet (#e0202f), the petals golden yellow (#f6b91a)",
    background: "bright saffron at the top left, through deep orange, to kumkuma red at the bottom right (#f08a1c, #d9560f, #93213a)",
    accent: "sindoor orange (#dd7f3a) on the flag",
  },
  {
    slug: "lotus-book",
    heading: "Lotus book",
    intro: "For an app about texts: a book opening out of a lotus.",
    shape:
      "an open lotus seen from the side, drawn very simply, with five broad petals, and rising from its middle an open book of long palm leaves, its two halves spread evenly to the left and right like wings, the leaves blank",
    around: "one small pointed flame stands above the middle of the book, inside a thin circle",
    colours:
      "the petals in vivid lotus pink with magenta tips (#f277a8, #d81b60), the book in golden cream (#ffe9b0), the flame in bright saffron (#f58220)",
    background: "peacock turquoise at the top, deepening to royal blue at the bottom (#22b8c4, #2350b8)",
    accent: "lotus pink (#d58a9d) on the petal tips",
  },
  {
    slug: "lamp",
    heading: "Lamp",
    intro: "The simplest shape of the three, so the clearest at very small sizes.",
    shape:
      "a small clay oil lamp seen straight on, drawn very simply: a wide, shallow bowl on a low foot, and one tall flame standing in the middle, shaped like a lotus bud",
    around: "an even half-circle of plain lotus petals fans out behind the flame",
    colours:
      "the lamp in glowing terracotta with a gold rim (#d9560f, #f6c35a), the flame from pale yellow to bright saffron (#ffe58a, #f58220), the petals in vivid pink (#f277a8)",
    background: "bright magenta at the top, deepening to violet at the bottom (#d81b60, #5a2a9c)",
    accent: "sindoor orange (#dd7f3a) in the heart of the flame",
  },
];

/**
 * kind: "alone" (transparent), "tile" (a full square), "day" or "night" (a page background).
 * use: what it is for. place: "replaces" a picture the app has, or a "new" place for one.
 */
export const APP_GROUPS = [
  {
    id: "default",
    title: "Default pictures",
    items: [
      {
        slug: "default-thumbnail",
        heading: "Default thumbnail",
        kind: "alone",
        aspect: "1:1",
        size: "1024x1024",
        place: "replaces",
        use: "library entries without a picture of their own (`default-om_256.png`, `default-om_512.png`)",
        subject:
          "the sacred sign Oṃ in its Devanāgarī form, ॐ: a shape like a rounded figure 3, a curved tail sweeping out to the right from its middle, and above them a small crescent lying open upward with a single dot over it; the sign is large and solid, in the middle of an inner and an outer ring of lotus petals",
        colours:
          "the sign in deep crimson enamel with a gold edge (#c81d2b), the inner petals in bright saffron (#f58220), the outer petals in vivid lotus pink (#f277a8), gold dots between them",
        accent: "sindoor orange (#dd7f3a) on the inner petals",
        sign: true,
        note: "Image tools often draw this sign wrongly. Attach `public/default-om_512.png` with the prompt, so the tool can copy the sign from it.",
      },
      {
        slug: "default-avatar",
        heading: "Default profile picture",
        kind: "tile",
        aspect: "1:1",
        size: "1024x1024",
        place: "new",
        use: "people without a photo, who get the Om picture today",
        subject: "one lotus flower in full bloom seen from the side, with a few broad, rounded petals, resting on a single curved ripple of water",
        colours: "petals in vivid lotus pink with white hearts (#f277a8, #ffffff), a golden centre (#f6b91a), the ripple in bright turquoise (#22b8c4)",
        background: "emerald at the top, deepening to peacock blue at the bottom (#119a5b, #14607a)",
        accent: "lotus pink (#d58a9d) on the petal tips",
      },
      {
        slug: "audio-cover",
        heading: "Audio cover",
        kind: "tile",
        aspect: "1:1",
        size: "1024x1024",
        place: "new",
        use: "the phone's lock screen while audio plays; it shows the app icon today",
        subject:
          "a Sarasvatī vīṇā lying at a gentle slant, whole, with its large round bowl, long fretted neck, carved scroll and smaller second gourd, and three wide rings of sound spreading out behind it",
        colours: "honey-brown wood with gold inlay (#c4742c, #f0d68a), a scarlet scroll (#e0202f), the rings in bright gold (#f6c35a)",
        background: "royal blue at the top, deepening to violet at the bottom (#2350b8, #5a2a9c)",
        accent: "kumkuma crimson (#c4534a) on the scroll",
      },
    ],
  },
  {
    id: "page",
    title: "Pages",
    intro: "Each keeps a large part plain and empty: that is where the app puts its text. If a tool fills it in, ask again for that part to be empty.",
    items: [
      {
        slug: "home-day",
        heading: "Home page, light themes",
        kind: "day",
        aspect: "16:9",
        size: "1920x1080",
        place: "new",
        use: "the background of the welcome text on the home page, in the light themes",
        subject:
          "the bank of a sacred river just after sunrise: broad stone steps lead down to still water, a small temple with one curved tower and a flag stands in the middle between two lower shrines and two old trees, a few leaf boats with flowers float in front, and a few small white birds fly low over the trees; no people",
        layout: "home",
        colours:
          "warm rose and golden stone (#e59a6b, #f6c35a), a scarlet flag (#e0202f), fresh green trees (#119a5b), clear turquoise water (#22b8c4) with pink and orange reflections (#f277a8, #f58220)",
        accent: "kumkuma crimson (#c4534a) on the flag",
      },
      {
        slug: "home-night",
        heading: "Home page, dark themes",
        kind: "night",
        aspect: "16:9",
        size: "1920x1080",
        place: "new",
        use: "the same place in the dark themes; attach the day picture, so both show the same temple",
        subject:
          "the bank of a sacred river at night: broad stone steps lead down to still water, a small temple with one curved tower and a flag stands in the middle between two lower shrines and two old trees, its doorway lit from inside, a few leaf boats with small burning lamps float in front, and a thin crescent moon stands high on the left; no people",
        layout: "home",
        colours:
          "stone in deep violet and rose (#5a2a9c, #b0486a), a golden glow from the doorway (#f6b91a), a scarlet flag (#e0202f), emerald trees (#0f7d4a), royal-blue water (#2350b8) with bright orange lamp reflections (#f58220)",
        accent: "sindoor orange (#dd7f3a) in the lamp flames",
      },
      {
        slug: "sign-in",
        heading: "Sign-in page",
        kind: "night",
        aspect: "4:5",
        size: "1024x1280",
        place: "new",
        use: "the panel beside the sign-in form, behind the verse \"lead me from darkness to light\"",
        subject:
          "a long, dark temple corridor seen from inside, straight down the middle: rows of carved stone pillars on both sides, a smooth floor that catches the light, and at the far end a tall open doorway with the rising sun standing in it; no people",
        layout: "signIn",
        colours:
          "the doorway in blazing gold and saffron (#ffd95a, #f58220), pillars nearest the light in rose and crimson (#d8574a, #93213a), those further away in deep violet and blue (#4a2a8c, #26358c), a golden shimmer on the floor near the doorway",
        accent: "sindoor orange (#dd7f3a) in the rising sun",
      },
      {
        slug: "share",
        heading: "Share picture",
        kind: "night",
        aspect: "1.91:1",
        ratio: "191:100",
        size: "1200x630",
        place: "new",
        use: "the preview shown when someone sends a link to the app; the name is set in the app's own font afterwards",
        subject:
          "an open palm-leaf manuscript on a low carved wooden book stand with a burning brass oil lamp beside it, the leaves covered in fine, unreadable lines, and thin threads of light rising from them into an even ring of lotus petals",
        layout: "share",
        colours:
          "golden leaves (#f0d68a), a red-brown stand with a crimson silk cloth (#8f4526, #c81d2b), a bright saffron flame (#f58220), the ring of petals in vivid pink and turquoise (#f277a8, #22b8c4)",
        accent: "sindoor orange (#dd7f3a) in the flame",
      },
    ],
  },
  {
    id: "section",
    title: "Section pictures",
    items: [
      {
        slug: "section-library",
        heading: "Library",
        kind: "small",
        aspect: "1:1",
        size: "1024x1024",
        place: "new",
        use: "the home page card \"Stotras & Scriptures\"",
        subject: "a stack of three palm-leaf manuscripts between wooden covers, each bundle tied with a cord",
        colours: "golden leaves (#f0d68a), covers in bright red, emerald and royal blue (#e0202f, #119a5b, #2350b8), saffron cords (#f58220)",
        accent: "kumkuma crimson (#c4534a) on the cords",
      },
      {
        slug: "section-dictionary",
        heading: "Dictionary",
        kind: "small",
        aspect: "1:1",
        size: "1024x1024",
        place: "new",
        use: "the home page card \"Multilingual Dictionaries\", and the Dictionary shortcut of the installed app",
        subject: "one thick, bound book standing upright and half open, its pages fanned out and blank, with a long silk ribbon hanging from it",
        colours: "a crimson cover with gold corners (#c81d2b), cream pages (#fff1cf), a turquoise ribbon (#22b8c4)",
        accent: "sea green (#5fa08c) on the ribbon",
      },
      {
        slug: "section-scripts",
        heading: "Scripts",
        kind: "small",
        aspect: "1:1",
        size: "1024x1024",
        place: "new",
        use: "the home page card \"Read in Your Script\"",
        subject: "a reed pen and an iron palm-leaf stylus crossed behind a small, round brass inkpot",
        colours: "a bright yellow-gold inkpot (#f6b91a) with peacock-blue ink (#0f8f9c), a green reed pen (#119a5b), a scarlet tassel on the stylus (#e0202f)",
        accent: "sea green (#5fa08c) on the ink",
      },
      {
        slug: "section-search",
        heading: "Search",
        kind: "small",
        aspect: "1:1",
        size: "1024x1024",
        place: "new",
        use: "the home page card \"Search & Bookmarks\"",
        subject: "a round brass magnifying glass with a carved handle, held over a single green pipal leaf that shows larger through the glass",
        colours: "bright gold brass (#f6c35a), a vivid emerald leaf (#119a5b), a crimson handle (#c81d2b)",
        accent: "sea green (#5fa08c) on the leaf",
      },
      {
        slug: "section-today",
        heading: "Today",
        kind: "small",
        aspect: "1:1",
        size: "1024x1024",
        place: "new",
        use: "the Dashboard shortcut of the installed app, where the day's panchangam is",
        subject: "a round sun with short, even rays and a thin crescent moon resting against its lower edge",
        colours: "the sun in bright yellow and saffron (#f6b91a, #f58220), the moon in silvery blue (#a9c8f5) with a royal-blue edge (#2350b8)",
        accent: "sindoor orange (#dd7f3a) on the tips of the rays",
      },
      {
        slug: "section-ask",
        heading: "Ask AI",
        kind: "small",
        aspect: "1:1",
        size: "1024x1024",
        place: "new",
        use: "the Ask AI shortcut of the installed app",
        subject: "one parrot, the speaking bird of old Indian tales, sitting on a brass ring perch, seen from the side, its head tilted as if listening",
        colours: "bright emerald feathers (#119a5b) with turquoise wing tips (#22b8c4), a scarlet beak and neck ring (#e0202f), a gold perch (#f6c35a)",
        accent: "kumkuma crimson (#c4534a) on the beak",
      },
    ],
  },
  {
    id: "state",
    title: "Messages",
    items: [
      {
        slug: "state-not-found",
        heading: "Page not found",
        kind: "alone",
        aspect: "4:3",
        size: "1200x900",
        place: "new",
        use: "the \"Page not found\" page",
        ground: true,
        subject: "a small, empty wooden river boat with one painted band along its side, drifted off on its own, its rope trailing loose in the water, one oar laid across it",
        colours: "a red-orange boat with a bright yellow and blue band (#e4572e, #f6b91a, #2350b8), clear turquoise water (#22b8c4)",
        accent: "kumkuma crimson (#c4534a) on the painted band of the boat",
      },
      {
        slug: "state-error",
        heading: "Something went wrong",
        kind: "alone",
        aspect: "4:3",
        size: "1200x900",
        place: "new",
        use: "the page shown when something fails to load",
        subject: "a brass oil lamp that has just gone out, one thin curl of smoke rising from its wick, and beside it a small oil jug, ready to fill it again",
        colours: "bright gold brass (#f6c35a) with crimson enamel bands (#c81d2b), a glowing orange ember on the wick (#f58220), violet-blue smoke (#7b7fd4), a turquoise jug (#22b8c4)",
        accent: "sindoor orange (#dd7f3a) on the ember of the wick",
      },
      {
        slug: "state-empty",
        heading: "Nothing here yet",
        kind: "alone",
        aspect: "4:3",
        size: "1200x900",
        place: "new",
        use: "empty lists: no bookmarks, no search results",
        subject: "an empty, carved wooden book stand, open in the shape of an X, with a folded silk cloth on it and one fresh lotus beside it, ready for a book",
        colours: "warm red-brown wood (#b5602f), a silk cloth in magenta with a gold border (#d81b60, #f6c35a), a bright pink lotus (#f277a8) with green leaves (#119a5b)",
        accent: "lotus pink (#d58a9d) on the lotus",
      },
    ],
  },
];
