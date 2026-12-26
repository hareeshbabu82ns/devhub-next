/**
 * The gods in both sets of image prompts, one entry each. Edit here, then run
 *   node scripts/image-prompts/build.mjs
 *
 *   slug       file name; the Canon's own spelling where it has the god
 *   subject    what the full-figure plate shows; the same in both styles
 *   colours    vivid style: skin, clothes, everything else
 *   accent     gold style: the one coloured detail
 *   medallion  portrait for the god's Canon page: subject, plus the extra
 *              colours it shows in the vivid style. `goldSubject` words it
 *              differently for the gold style; `inFirstSet` means that
 *              docs/visvarupa-image-prompts.* already has the gold one
 *   copies     other Canon entries that need a copy of the medallion
 *   form       not a human figure: leave out the body proportions
 */
export const GROUPS = [
  {
    id: "gods: most worshipped",
    title: "The most widely worshipped",
    gods: [
      {
        slug: "ganesha",
        heading: "Ganesha",
        name: "Gaṇeśa",
        sanskrit: "गणेश",
        subject:
          "Gaṇeśa (Ganesha), the elephant-headed god, seated at ease on a low lotus throne with one leg folded and the other resting down; a round belly with a serpent tied as a belt, one whole tusk and one broken tusk, a small jewelled crown; four arms: the upper right hand holds an elephant goad, the upper left a noose, the lower right his broken-off tusk, the lower left a bowl of round sweets that the tip of his trunk is touching; a small mouse looks up from beside the throne",
        colours: [
          "warm coral-pink skin (#f0876a)",
          "crimson silk (#c81d2b) edged with saffron (#f58220)",
          "a bright pink lotus throne (#f277a8), golden sweets, a red mark on the forehead",
        ],
        accent: "sindoor orange (#dd7f3a) on his forehead mark and the lotus petals",
      },
      {
        slug: "shiva",
        heading: "Shiva",
        name: "Śiva",
        sanskrit: "शिव",
        subject:
          "Śiva (Shiva) as the lord of yogis, seated cross-legged on a tiger skin on a ledge of Mount Kailāsa, eyes half closed; matted hair piled high with a thin crescent moon in it and a small stream of the Gaṅgā falling from it, a third eye upright on a brow marked with three lines of ash, a cobra resting around his neck, strings of rudrākṣa beads; two arms, the hands resting one on the other in his lap; beside him a planted trident with a small hourglass drum tied to its shaft; snow peaks behind",
        colours: [
          "camphor-white skin with a cool blue sheen (#cfe3f7) and a deep blue throat (#2f74c9)",
          "an orange and black tiger skin (#f58220)",
          "a turquoise stream (#22b8c4), a glowing white crescent, violet-blue shadows (#3a36a8) on the snow peaks",
        ],
        accent: "pearl-silver (#c5cdd8) on the crescent moon and the falling stream",
        medallion: {
          subject:
            "Śiva, matted locks with a crescent moon and a small stream of the Gaṅgā, a third eye, a serpent around the neck",
          colours: "russet hair, a glowing white crescent and a turquoise stream",
          inFirstSet: true,
        },
      },
      {
        slug: "vishnu",
        heading: "Vishnu",
        name: "Viṣṇu",
        sanskrit: "विष्णु",
        subject:
          "Viṣṇu (Vishnu) the preserver, standing perfectly straight on an open lotus; a tall cylindrical crown, a jewel and a small curl of hair on the chest, a long flower garland reaching the knees, a pleated silk dhoti; four arms: the upper right hand holds a discus with small flames at its rim, the upper left a conch, the lower right an open lotus, the lower left rests on a standing mace; a small winged Garuḍa kneels at one side of the base",
        colours: [
          "deep sky-blue skin (#2f74c9)",
          "bright yellow silk (#f6b91a) with a crimson sash (#c81d2b)",
          "a garland of pink, white and green flowers, a pink lotus (#f277a8), Garuḍa with emerald wings (#119a5b)",
        ],
        accent: "muted lapis blue (#5b82b8) in the shading of his skin",
        medallion: {
          subject:
            "Viṣṇu, a tall cylindrical crown, a calm young face, the Kaustubha jewel at his throat, a discus rising behind one shoulder and a conch behind the other",
          colours: "a garland of pink and white flowers",
        },
      },
      {
        slug: "brahma",
        heading: "Brahma",
        name: "Brahmā",
        sanskrit: "ब्रह्मा",
        subject:
          "Brahmā (Brahma) the creator, seated on a wide open lotus; four crowned and bearded heads facing the four directions, three of them visible, one from the front and two in profile; four arms: the upper right hand holds a sacrificial ladle, the upper left a palm-leaf manuscript with blank leaves, the lower right a string of prayer beads, the lower left a small water pot; a swan rests beside the lotus",
        colours: [
          "rose-gold skin (#e79a6b) and white beards",
          "scarlet silk (#e0202f)",
          "a bright pink lotus (#f277a8) with emerald leaves (#119a5b), a white swan with an orange beak",
        ],
        accent: "lotus pink (#d58a9d) in the lotus petals",
        medallion: {
          subject:
            "Brahmā the creator, three bearded faces visible, one from the front and two in profile, each with a small crown, a string of prayer beads over the shoulder",
        },
      },
      {
        slug: "lakshmi",
        heading: "Lakshmi",
        name: "Lakṣmī",
        sanskrit: "लक्ष्मी",
        subject:
          "Lakṣmī (Lakshmi), goddess of fortune, seated cross-legged on a full-blown lotus rising from still water; a jewelled crown, long garland, silk sari with a fine border; four arms: both upper hands hold lotus flowers, the lower right hand is raised with the palm out in reassurance, the lower left is open downward with gold coins falling from it into a bowl; two small elephants, one on each side, pour water over her from round pots",
        colours: [
          "glowing golden skin (#f0b45c)",
          "a rose-red silk sari (#d81b60) with an emerald border (#119a5b)",
          "bright pink lotuses (#f277a8), turquoise water (#22b8c4), shining gold coins, white elephants with red cloths",
        ],
        accent: "lotus pink (#d58a9d) in the lotuses",
      },
      {
        slug: "sarasvati",
        heading: "Sarasvati",
        name: "Sarasvatī",
        sanskrit: "सरस्वती",
        subject:
          "Sarasvatī (Saraswati), goddess of learning and speech, seated on a white lotus with a swan at its foot; a slim crown over loose hair, a plain flowing sari; four arms: the two front hands play a long-necked vīṇā laid across her body, the upper right hand holds a string of crystal beads, the upper left a palm-leaf manuscript with blank leaves; a slow river with reeds behind her",
        colours: [
          "fair, moon-bright skin (#f6dcc4)",
          "a white silk sari with a broad peacock-blue and gold border (#0fa3a3)",
          "a vīṇā in polished red lacquer (#c81d2b), a white swan with a coral beak, a turquoise river (#22b8c4), lotus petals flushed with pink",
        ],
        accent: "pearl-silver (#c5cdd8) in her sari and the swan",
        medallion: {
          subject:
            "Sarasvatī, a slim crown over loose hair, a serene downward gaze, the carved neck of a vīṇā crossing in front of her shoulder, a swan's head curving up at the rim",
          colours: "a vīṇā in polished red lacquer, a white swan",
        },
      },
      {
        slug: "parvati",
        heading: "Parvati",
        name: "Pārvatī",
        sanskrit: "पार्वती",
        subject:
          "Pārvatī (Parvati), daughter of the mountain, standing in a gentle three-bend pose on a round lotus base like a Chola bronze; a tall conical crown, a draped silk sari, armlets and a sacred thread; two arms: the right hand raised to chest height and holding one blue water-lily, the left arm hanging loose in a long graceful curve; low snow peaks far behind her",
        colours: [
          "warm golden skin (#e8a860)",
          "an emerald silk sari (#119a5b) with a ruby border (#b3123b)",
          "a bright blue water-lily (#3f6fe0), a pink lotus base (#f277a8), violet shadows on the snow peaks",
        ],
        accent: "muted lapis blue (#5b82b8) in the water-lily",
        medallion: {
          subject:
            "Pārvatī, a tall conical crown, large calm eyes, a blue water-lily held beside her cheek, a line of snow peaks along the lower rim",
          colours: "a bright blue water-lily",
          copies: ["uma"],
        },
      },
      {
        slug: "durga",
        heading: "Durga",
        name: "Durgā",
        sanskrit: "दुर्गा",
        subject:
          "Durgā (Durga), the invincible goddess, seated sideways on a walking lion; a high crown, a third eye, a composed and fearless face, a silk sari with a pleated fan; eight arms spread like an open fan: the four right hands hold a trident, a discus, a sword and an arrow, the four left hands hold a conch, a bow, a round shield and a noose; the lion's mane drawn in long curling lines",
        colours: [
          "radiant golden skin (#efae5a)",
          "a scarlet silk sari (#e0202f) with a broad gold border",
          "a tawny lion with a flame-orange mane (#f58220), a royal-blue shield (#2350b8), rubies in the crown",
        ],
        accent: "kumkuma crimson (#c4534a) in her sari",
        medallion: {
          slug: "devi",
          subject:
            "the Goddess, a crowned face of fierce calm, a trident and a sword behind her, a lion's mane suggested at the rim",
          colours: "a flame-orange lion's mane along the rim",
          inFirstSet: true,
        },
      },
      {
        slug: "krishna",
        heading: "Krishna",
        name: "Kṛṣṇa",
        sanskrit: "कृष्ण",
        subject:
          "Kṛṣṇa (Krishna) the young cowherd, standing with ankles crossed under a flowering kadamba tree; a peacock feather in his tied-up hair, a garland of forest flowers, a pleated dhoti; two arms, both hands holding a bamboo flute to his lips; a cow and her calf stand close beside him and listen",
        colours: [
          "deep blue skin (#2560c0)",
          "bright yellow silk (#f6b91a) with a crimson sash (#c81d2b)",
          "an iridescent peacock feather in blue, green and violet (#0fa3a3, #7b3fc4), a garland of many-coloured flowers, golden kadamba blossom among emerald leaves (#119a5b), a white cow",
        ],
        accent: "peacock blue-green (#3f9c97) in the peacock feather",
        medallion: {
          subject:
            "Kṛṣṇa, youthful, a peacock feather in his crown, a flute at his lips, earrings of makara shape",
          colours: "an iridescent peacock feather in blue, green and violet",
          inFirstSet: true,
        },
      },
      {
        slug: "rama",
        heading: "Rama",
        name: "Rāma",
        sanskrit: "राम",
        subject:
          "Rāma (Rama), prince of Ayodhyā, standing upright on a lotus base; a tall crown, a quiver behind the shoulder, a long pleated dhoti and a narrow scarf; two arms: the left hand holds a great bow as tall as he is, the right hand holds a single arrow pointing down; a level gaze and a slight smile",
        colours: [
          "dusky blue skin (#3b8fc5)",
          "a saffron-yellow silk dhoti (#f6a81a) and an emerald scarf (#119a5b)",
          "a bow banded in red and gold, a pink lotus base (#f277a8)",
        ],
        accent: "forest green (#61a072) in his scarf and dhoti",
        medallion: {
          subject:
            "Rāma, a prince with a tall crown and a bow, gentle smile, lotus-petal eyes",
          colours: "a bow banded in red and gold",
          inFirstSet: true,
        },
      },
      {
        slug: "hanuman",
        heading: "Hanuman",
        name: "Hanumān",
        sanskrit: "हनुमान्",
        subject:
          "Hanumān (Hanuman), the monkey hero, kneeling on one knee; a monkey's face with a crown and round earrings, a powerful body in a short pleated dhoti, a sacred thread; two arms, the palms pressed together before his heart; his mace lies on the ground beside him and his long tail curves up behind him into a wide ring; far behind, one small mountain covered in herbs",
        colours: [
          "bright sindoor-orange skin (#f2641c)",
          "a crimson dhoti (#c81d2b) with an emerald border (#119a5b)",
          "a fresh green mountain of herbs (#3fae49), a polished golden mace",
        ],
        accent: "sindoor orange (#dd7f3a) on his face and arms",
        medallion: {
          slug: "hanumat",
          subject:
            "Hanumān, a monkey-faced hero with a mace on his shoulder, a crown, devoted expression",
          inFirstSet: true,
        },
      },
      {
        slug: "karttikeya",
        heading: "Karttikeya (Murugan, Skanda)",
        name: "Kārttikeya",
        sanskrit: "कार्त्तिकेय",
        subject:
          "Kārttikeya (Murugan, Skanda), the youthful commander of the gods, one-faced, standing before his peacock, whose opened tail makes a wide halo behind him; a jewelled crown, a broad necklace, a short pleated dhoti; two arms: the right hand holds upright a tall spear with a leaf-shaped blade, the left hand rests on the hip; a cobra lies under the peacock's foot, and a small pennant showing a rooster is planted at one side",
        colours: [
          "glowing copper-gold skin (#e8955a)",
          "a scarlet silk dhoti (#e0202f) with a violet sash (#7b3fc4)",
          "a peacock's tail in full blue, green and violet (#0fa3a3, #3a36a8), a bright red pennant",
        ],
        accent: "peacock blue-green (#3f9c97) in the peacock's tail",
        medallion: {
          subject:
            "Kārttikeya, a youthful warrior with a jewelled crown, the leaf-shaped blade of a tall spear rising beside his head, peacock feathers fanned along the rim",
          colours: "peacock feathers in blue, green and violet",
          copies: ["skanda"],
        },
      },
      {
        slug: "surya",
        heading: "Surya",
        name: "Sūrya",
        sanskrit: "सूर्य",
        subject:
          "Sūrya (Surya), the sun god, standing upright and facing the front in a chariot drawn by seven horses, their heads fanned out in a row below him; a broad rayed disc behind his head, a tall crown, a belted tunic and high boots; two arms raised to shoulder height, each hand holding a full-blown lotus; his small charioteer Aruṇa sits in front with the reins, and a single great wheel shows at the centre",
        colours: [
          "glowing copper-red skin (#e8703a)",
          "a crimson and gold tunic (#c81d2b)",
          "a blazing sun disc running from orange to yellow (#f58220 to #ffd23f), pink lotuses (#f277a8), white horses in red harness",
        ],
        accent: "solar orange (#e38d34) in the sun disc",
        medallion: {
          subject:
            "Sūrya, a tall crown before a broad rayed sun disc, a lotus in full bloom at each shoulder, seven small horse heads along the lower rim",
          colours: "a blazing orange and yellow sun disc, pink lotuses",
        },
      },
    ],
  },
  {
    id: "gods: avataras",
    title: "Avatāras of Viṣṇu",
    intro: "Rāma and Kṛṣṇa are in the group above. Lists of the ten differ: some give Buddha as the ninth, others Balarāma, so both are here.",
    gods: [
      {
        slug: "matsya",
        heading: "Matsya",
        name: "Matsya",
        sanskrit: "मत्स्य",
        subject:
          "Matsya, the fish avatāra of Viṣṇu: a crowned human upper body rising from the body and tail of a great fish with finely engraved scales, curving up through the waves of a flood; four arms: the upper right hand holds a discus, the upper left a conch, the lower right is raised with the palm out in reassurance, the lower left holds a mace; behind him a small boat carries King Manu and seven sages across the water",
        colours: [
          "deep sky-blue skin (#2f74c9)",
          "fish scales shimmering from turquoise to emerald (#22b8c4 to #119a5b) with a yellow silk sash (#f6b91a)",
          "deep blue waves with white crests (#1273b8), a small boat painted red and saffron",
        ],
        accent: "ocean blue (#4a7fa5) in the waves",
      },
      {
        slug: "kurma",
        heading: "Kurma",
        name: "Kūrma",
        sanskrit: "कूर्म",
        subject:
          "Kūrma (Kurma), the tortoise avatāra of Viṣṇu: a crowned human upper body rising from the shell of an immense tortoise that rests on a calm ocean; four arms: the upper right hand holds a discus, the upper left a conch, the lower right is raised with the palm out in reassurance, the lower left holds a mace; directly behind him Mount Mandara stands like a churning post with the serpent Vāsuki wound around it as a rope",
        colours: [
          "deep sky-blue skin (#2f74c9)",
          "a yellow silk sash (#f6b91a) above a jade-green shell (#2fa37a)",
          "a turquoise sea (#22b8c4), a violet mountain (#7b3fc4), the serpent Vāsuki in emerald and gold",
        ],
        accent: "sea green (#5fa08c) in the ocean ripples",
        note: "No medallion: the Canon's `veda:person/kurma` is a seer of the same name, not the avatāra.",
      },
      {
        slug: "varaha",
        heading: "Varaha",
        name: "Varāha",
        sanskrit: "वराह",
        subject:
          "Varāha (Varaha), the boar avatāra of Viṣṇu: a boar's head with a crown and curved tusks on a powerful human body, striding up out of the ocean with his left foot raised on the coil of a serpent; four arms: the upper right hand holds a discus, the upper left a conch, the lower right rests on his hip, and his lower left arm carries the small goddess Earth, who sits on his bent elbow with her palms together",
        colours: [
          "storm-blue skin (#2a5fb0) and white tusks",
          "bright yellow silk (#f6b91a) with a crimson sash (#c81d2b)",
          "the goddess Earth in a fresh green sari (#3fae49), turquoise waves (#22b8c4)",
        ],
        accent: "leaf green (#7fa65a) in the sari of the goddess Earth",
        medallion: {
          subject:
            "Varāha, a noble boar's head in profile with a tall crown and one curved tusk, on which the small round Earth rests, waves along the lower rim",
          colours: "the round Earth in green and blue, turquoise waves",
        },
      },
      {
        slug: "nrisimha",
        heading: "Nrisimha (Narasimha)",
        name: "Nṛsiṃha",
        sanskrit: "नृसिंह",
        subject:
          "Nṛsiṃha (Narasimha), the man-lion avatāra of Viṣṇu, calm in yoga: a lion's head with a heavy mane and wide steady eyes on a human body, seated with both knees raised and the shins crossed, a cloth band tied around his knees and back; four arms: the upper right hand holds a discus, the upper left a conch, the two lower arms stretch forward and rest on his knees; behind him a tall stone pillar split down the middle",
        colours: [
          "a golden-tawny lion's face with a flame-orange mane (#f58220)",
          "bright yellow silk (#f6b91a) and a crimson yoga band (#c81d2b)",
          "glowing amber eyes, a pillar of deep red stone (#b3123b)",
        ],
        accent: "amber (#d9962f) in the mane",
        medallion: {
          subject:
            "Nṛsiṃha, a lion's face seen from the front with a tall crown, a heavy mane in long curling lines, wide steady eyes, a flower garland on human shoulders",
          colours: "glowing amber eyes, a garland of pink and white flowers",
        },
      },
      {
        slug: "vamana",
        heading: "Vamana",
        name: "Vāmana",
        sanskrit: "वामन",
        subject:
          "Vāmana (Vamana), the dwarf avatāra of Viṣṇu: a very short, boyish brahmin student standing with a gentle smile; a shaved head with a tuft of hair, a sacred thread, a deerskin over one shoulder, a plain cotton dhoti; two arms: the right hand carries a small water pot, the left holds up a palm-leaf parasol; behind him three widening arcs of stars, like three strides across the sky",
        colours: [
          "soft blue skin (#5b9be0)",
          "a saffron cotton dhoti (#f58220)",
          "a fresh green parasol (#3fae49), three arcs in bright blue, violet and rose (#4aa3e8, #7b3fc4, #d81b60)",
        ],
        accent: "muted lapis blue (#5b82b8) in the three arcs",
        medallion: {
          subject:
            "Vāmana, a boyish brahmin student with a tuft of hair and a sacred thread, a palm-leaf parasol opening behind his head like a halo",
          colours: "a fresh green parasol",
        },
      },
      {
        slug: "parashurama",
        heading: "Parashurama",
        name: "Paraśurāma",
        sanskrit: "परशुराम",
        subject:
          "Paraśurāma (Parashurama), the warrior-sage avatāra of Viṣṇu, standing on a rocky shore; a full beard, matted hair tied up in a knot, bark cloth, a sacred thread, a quiver on his back; two arms: the right hand holds a long-handled battle axe resting on his shoulder, the left holds a strung bow; the sea draws back in fine lines before him",
        colours: [
          "sun-warmed skin (#d99a66) and copper-brown hair",
          "russet bark cloth (#b5541c) with a saffron sash (#f58220)",
          "a fiery red gleam on the axe blade (#ee4f1d), a turquoise sea with white foam (#22b8c4)",
        ],
        accent: "rust (#b8663a) on the edge of the axe blade",
        medallion: {
          subject:
            "Paraśurāma, a stern bearded sage with matted hair tied in a knot, the broad blade of a battle axe over his shoulder",
          colours: "a fiery red gleam on the axe blade",
        },
      },
      {
        slug: "balarama",
        heading: "Balarama",
        name: "Balarāma",
        sanskrit: "बलराम",
        subject:
          "Balarāma (Balarama), the strong elder brother of Kṛṣṇa, standing broad-shouldered; a crown, a single earring in one ear only, a garland of forest flowers; seven serpent hoods rise behind his head like a canopy; two arms: the right hand holds a heavy wooden pestle used as a club, the left holds a curved plough upright; ears of ripe grain at his feet",
        colours: [
          "bright fair skin (#f2cfa8)",
          "royal-blue silk (#2350b8)",
          "white serpent hoods shaded with rose, a garland of many-coloured flowers, ripe golden grain (#f6b91a)",
        ],
        accent: "muted lapis blue (#5b82b8) in his dhoti",
        medallion: {
          subject:
            "Balarāma, a broad strong face with a crown and one earring, the curved blade of a plough beside his shoulder, serpent hoods arched behind the crown",
          colours: "white serpent hoods shaded with rose",
        },
      },
      {
        slug: "buddha",
        heading: "Buddha",
        name: "Buddha",
        sanskrit: "बुद्ध",
        subject:
          "the Buddha, seated cross-legged on a lotus under the bodhi tree with its heart-shaped leaves; hair in small tight curls with a rounded crown to the head, long earlobes, a plain monastic robe in fine parallel folds, eyes lowered; two arms: the right hand reaches down over the knee and touches the earth, the left rests open in his lap",
        colours: [
          "golden skin (#edb65e)",
          "a bright saffron-orange robe (#f58220)",
          "fresh green bodhi leaves (#3fae49), a pink lotus (#f277a8)",
        ],
        accent: "ochre saffron (#d4a54b) in the robe",
      },
      {
        slug: "kalki",
        heading: "Kalki",
        name: "Kalki",
        sanskrit: "कल्कि",
        subject:
          "Kalki, the avatāra of Viṣṇu still to come: a crowned rider on a galloping white horse seen from the side; armour of fine scales, a long scarf flying behind; two arms: the right hand raises a long straight sword that burns like a comet, the left holds the reins; dark storm clouds below, stars scattering behind",
        colours: [
          "clear blue skin (#3f7fd0)",
          "golden armour and a flying crimson scarf (#c81d2b)",
          "a snow-white horse in ruby and emerald harness, a white-gold blaze along the sword, violet storm clouds (#7b3fc4)",
        ],
        accent: "pearl-silver (#c5cdd8) on the horse and the sword",
      },
    ],
  },
  {
    id: "gods: forms of Vishnu",
    title: "Other forms of Viṣṇu",
    gods: [
      {
        slug: "venkateshvara",
        heading: "Venkateshvara (Balaji)",
        name: "Veṅkaṭeśvara",
        sanskrit: "वेङ्कटेश्वर",
        subject:
          "Veṅkaṭeśvara (Venkateswara, Balaji) of Tirumala, a temple image standing straight and facing the front; a very tall jewelled crown, a broad upright mark on the brow that partly covers the eyes, many layers of necklaces, thick flower garlands from the shoulders to the feet, a small figure of Lakṣmī on the chest; four arms: the upper right hand holds a discus, the upper left a conch, the lower right hand is open and points down to his feet, the lower left rests at the thigh; two hanging oil lamps, one on each side",
        colours: [
          "glossy blue-black skin (#1d2f55)",
          "bright yellow silk (#f6b91a) with a crimson sash (#c81d2b)",
          "thick garlands of pink lotus, orange marigold and green tulasī (#f277a8, #f58220, #3fae49), a white and red brow mark, rubies and emeralds in the crown, warm yellow lamps",
        ],
        accent: "leaf green (#7fa65a) in the tulasī garlands",
      },
      {
        slug: "jagannatha",
        heading: "Jagannatha (Jagannath)",
        name: "Jagannātha",
        sanskrit: "जगन्नाथ",
        subject:
          "Jagannātha (Jagannath) of Puri, exactly as the painted wooden temple image: a squat, block-like dark body with no legs, two short stump arms stretched straight forward from the level of the face with no hands, very large perfectly round eyes with ringed pupils, a wide curved smile, no neck and no ears; a tall leaf-shaped headdress and a thick flower garland; he stands on a carved wooden platform under a pleated canopy",
        colours: [
          "a glossy black face and body",
          "cloth in bright red and yellow (#e0202f, #f6b91a)",
          "white eyes ringed in red, a vivid red smile (#e0202f), a garland of orange marigolds and green leaves, a canopy in red, yellow and green",
        ],
        accent: "kumkuma crimson (#c4534a) on the smile and the canopy",
        form: true,
      },
      {
        slug: "vitthala",
        heading: "Vitthala (Vithoba)",
        name: "Viṭṭhala",
        sanskrit: "विठ्ठल",
        subject:
          "Viṭṭhala (Vithoba, Panduranga) of Paṇḍharpur, standing perfectly straight with feet together on a single brick; a tall conical crown, fish-shaped earrings, a broad garland of tulasī leaves; two arms bent outward with both hands on the hips, the left hand holding a conch and the right a lotus stalk; a patient, waiting face; a sandy river bank with small temple spires low behind him",
        colours: [
          "deep blue-black skin (#20365f)",
          "bright yellow silk (#f6b91a) with a red border (#e0202f)",
          "a fresh green tulasī garland (#3fae49), a terracotta-red brick (#c4512e), a blue river (#1273b8)",
        ],
        accent: "leaf green (#7fa65a) in the tulasī garland",
      },
      {
        slug: "anantashayana",
        heading: "Anantashayana (Padmanabha)",
        name: "Anantaśayana",
        sanskrit: "अनन्तशयन",
        subject:
          "Viṣṇu asleep on the cosmic ocean (Anantaśayana, Padmanabha), lying across the lower half of the plate on the thick coils of the serpent Śeṣa, whose seven hoods arch over his crowned head; two arms, one pillowing his head and the other resting along his side; Lakṣmī sits at his feet; from his navel a long lotus stem rises straight up the centre, and in its open flower near the top sits a small four-faced Brahmā",
        colours: [
          "deep sky-blue skin (#2f74c9)",
          "bright yellow silk (#f6b91a)",
          "the serpent in emerald and turquoise (#119a5b, #22b8c4), Lakṣmī in a rose-red sari (#d81b60), a bright pink lotus (#f277a8), Brahmā in scarlet, a sapphire ocean (#1273b8)",
        ],
        accent: "ocean blue (#4a7fa5) in the water",
      },
      {
        slug: "hayagriva",
        heading: "Hayagriva",
        name: "Hayagrīva",
        sanskrit: "हयग्रीव",
        subject:
          "Hayagrīva (Hayagriva), the horse-headed form of Viṣṇu and lord of knowledge, seated cross-legged on a white lotus; a gentle white horse's head with a crown and combed mane on a human body; four arms: the upper right hand holds a discus, the upper left a conch, the lower right makes the teaching gesture with thumb and forefinger joined and a string of beads hanging from it, the lower left holds a palm-leaf manuscript with blank leaves; a full moon behind his head",
        colours: [
          "a snow-white horse's head and luminous pale skin (#f3f1ea)",
          "bright yellow silk (#f6b91a) with a crimson sash (#c81d2b)",
          "a white lotus flushed with pink (#f277a8), a pale gold moon in a ring of deep indigo (#3a36a8)",
        ],
        accent: "pearl-silver (#c5cdd8) on the horse's head and the moon",
        note: "No medallion: the Canon's `mbh:person/hayagriva` is filed as a human, so check which Hayagrīva it means first.",
      },
      {
        slug: "dhanvantari",
        heading: "Dhanvantari",
        name: "Dhanvantari",
        sanskrit: "धन्वन्तरि",
        subject:
          "Dhanvantari, the physician of the gods, standing on a lotus as he rises from the churned ocean of milk; a crown, a kindly face, a long garland, a pleated dhoti; four arms: the upper right hand holds a discus, the upper left a conch, the lower right a sprig of healing herbs, the lower left a round covered pot of nectar held at the waist; medicinal plants along the shore on both sides",
        colours: [
          "luminous blue skin (#3f8fd6)",
          "bright yellow silk (#f6b91a) with a crimson sash (#c81d2b)",
          "vivid green herbs (#3fae49), a golden pot, a turquoise sea (#22b8c4), a pink lotus (#f277a8)",
        ],
        accent: "leaf green (#7fa65a) in the herbs",
      },
      {
        slug: "dattatreya",
        heading: "Dattatreya",
        name: "Dattātreya",
        sanskrit: "दत्तात्रेय",
        subject:
          "Dattātreya (Dattatreya), the wandering teacher in whom Brahmā, Viṣṇu and Śiva are one, standing under a cluster-fig tree; three heads side by side on one body, matted hair, a wanderer's simple cloth, strings of beads; six arms: the right hands hold a trident, a discus and a string of prayer beads, the left hands hold an hourglass drum, a conch and a water pot; a cow stands behind him and four dogs sit at his feet",
        colours: [
          "three faces tinted rose, blue and white on a warm golden body (#e8a860)",
          "a saffron-orange cloth (#f58220)",
          "fresh green fig leaves (#3fae49) with red figs, a white cow, four dogs in white, tawny, russet and black",
        ],
        accent: "ochre saffron (#d4a54b) in his cloth",
        medallion: {
          subject:
            "Dattātreya, three young serene faces side by side with matted hair, one from the front and two in profile, strings of rudrākṣa beads",
        },
      },
    ],
  },
  {
    id: "gods: forms of Shiva",
    title: "Forms of Śiva",
    gods: [
      {
        slug: "nataraja",
        heading: "Nataraja",
        name: "Naṭarāja",
        sanskrit: "नटराज",
        subject:
          "Naṭarāja (Nataraja), Śiva as lord of the dance, inside a full ring of small flames; matted locks flying out level on both sides, a crescent moon in the hair; four arms: the upper right hand holds a small hourglass drum, the upper left a flame, the lower right is raised with the palm out in reassurance, the lower left crosses the body and points to the lifted foot; he balances on the right leg, on the back of a small crouching dwarf, with the left leg raised and swung across",
        colours: [
          "bright blue skin (#4a90d9)",
          "an orange and black tiger skin (#f58220)",
          "a ring of flames running from red through orange to yellow (#ee4f1d, #f58220, #ffd23f), a dusky violet dwarf (#7b3fc4), a white crescent",
        ],
        accent: "amber (#d9962f) in the ring of flames",
      },
      {
        slug: "dakshinamurti",
        heading: "Dakshinamurti",
        name: "Dakṣiṇāmūrti",
        sanskrit: "दक्षिणामूर्ति",
        subject:
          "Dakṣiṇāmūrti (Dakshinamurti), Śiva as the silent teacher facing south, seated on a rock under a great banyan tree; the left leg is folded across the right thigh, the right foot rests on a small dwarf; loose matted locks, a third eye, a still young face; four arms: the upper right hand holds a string of beads, the upper left a flame, the lower right makes the teaching gesture with thumb and forefinger joined, the lower left holds a palm-leaf manuscript with blank leaves; four aged sages sit at his feet, listening",
        colours: [
          "moon-white skin (#e6eefb) with a blue throat (#2f74c9)",
          "an orange and black tiger skin (#f58220)",
          "rich green banyan leaves with red figs (#3fae49, #e0202f), sages in saffron robes (#f58220)",
        ],
        accent: "forest green (#61a072) in the banyan leaves",
      },
      {
        slug: "ardhanarishvara",
        heading: "Ardhanarishvara",
        name: "Ardhanārīśvara",
        sanskrit: "अर्धनारीश्वर",
        subject:
          "Ardhanārīśvara (Ardhanarishvara), Śiva and Pārvatī as one standing figure divided by a fine vertical line; the figure's right half is Śiva with matted hair, half a crescent moon, a serpent and a tiger-skin cloth, the left half is Pārvatī with a jewelled crown, a long earring and a draped silk sari; four arms: the two right hands hold a trident and give reassurance with the palm out, the two left hands hold a water-lily and rest on the hip; the bull Nandī stands behind",
        colours: [
          "camphor-white skin on Śiva's half and golden skin (#f0b45c) on Pārvatī's",
          "an orange tiger skin (#f58220) on his half and a rose-red silk sari (#d81b60) on hers",
          "a bright blue water-lily (#3f6fe0), the white bull in marigold garlands",
        ],
        accent: "lotus pink (#d58a9d) on Pārvatī's half only",
      },
      {
        slug: "harihara",
        heading: "Harihara",
        name: "Harihara",
        sanskrit: "हरिहर",
        subject:
          "Harihara, Viṣṇu and Śiva as one standing figure divided by a fine vertical line; the figure's right half is Śiva with matted hair, half a crescent moon and a tiger-skin cloth, the left half is Viṣṇu with half of a tall cylindrical crown, a flower garland and pleated silk; four arms: the upper right hand holds a trident, the lower right is raised with the palm out in reassurance, the upper left holds a conch, the lower left rests on a mace; a small bull and a small winged Garuḍa sit at either side of the base",
        colours: [
          "camphor-white skin on Śiva's half and deep sky-blue (#2f74c9) on Viṣṇu's",
          "an orange tiger skin (#f58220) on Śiva's half and bright yellow silk (#f6b91a) on Viṣṇu's",
          "a garland of pink and white flowers, a white bull, Garuḍa with emerald wings (#119a5b)",
        ],
        accent: "muted lapis blue (#5b82b8) on Viṣṇu's half only",
      },
      {
        slug: "bhairava",
        heading: "Bhairava",
        name: "Bhairava",
        sanskrit: "भैरव",
        subject:
          "Bhairava, the fierce guardian form of Śiva, standing with his dog beside him; hair rising like flames, a third eye, round staring eyes, small fangs, a garland of small skulls, a serpent as a sacred thread, a tiger skin at the waist; four arms: the upper right hand holds a trident, the upper left a noose, the lower right an hourglass drum, the lower left a bowl; an old city's river steps and lamps low behind him",
        colours: [
          "midnight-blue skin (#26358c)",
          "an orange and black tiger skin (#f58220)",
          "flame-red hair (#ee4f1d), white skulls, a black dog with a red collar, warm yellow lamps along the river (#ffd23f)",
        ],
        accent: "deep indigo (#55649e) in the night sky around him",
        note: "No medallion: the Canon's `trika:concept/bhairava` is a concept, and concepts show an icon.",
      },
      {
        slug: "virabhadra",
        heading: "Virabhadra",
        name: "Vīrabhadra",
        sanskrit: "वीरभद्र",
        subject:
          "Vīrabhadra (Virabhadra), the warrior born from Śiva's anger, standing in wooden sandals with feet apart; a curled moustache, wide eyes, a third eye, a crown of flame-like hair, a long garland of small skulls; four arms: the two right hands hold a sword and an arrow, the two left hands a bow and a round shield; small at his side stands Dakṣa with a ram's head and folded hands",
        colours: [
          "deep violet-blue skin (#4a3fb5)",
          "scarlet cloth (#e0202f)",
          "flame-orange hair (#f58220), white skulls, a red and gold shield, Dakṣa in green (#119a5b)",
        ],
        accent: "coral red (#cf6552) in the flame-like hair",
      },
    ],
  },
  {
    id: "gods: the Goddess",
    title: "The Goddess in her many forms",
    intro: "Lakṣmī, Sarasvatī, Pārvatī and Durgā are in the first group.",
    gods: [
      {
        slug: "kali",
        heading: "Kali",
        name: "Kālī",
        sanskrit: "काली",
        subject:
          "Kālī (Kali), the dark goddess, standing on Śiva, who lies calm and unharmed with closed eyes; long unbound hair falling like a dark river, a third eye, the tongue out, a garland of small skulls, a dark draped cloth; four arms: the upper right hand is raised with the palm out in reassurance, the lower right is open in giving, the upper left holds a curved sword, the lower left a demon's mask-like head, without gore; a cremation-ground fire burns low behind her",
        colours: [
          "midnight-blue skin (#22307a)",
          "a dark crimson cloth (#b3123b)",
          "a scarlet tongue (#e0202f), bright red hibiscus, white skulls, Śiva in luminous white, an orange fire (#f58220)",
        ],
        accent: "kumkuma crimson (#c4534a) on the tongue and the hibiscus flowers in her hair",
        medallion: {
          subject:
            "Kālī, a midnight-blue face with three wide eyes and the tongue out, long unbound hair spreading to the rim, a hibiscus flower at the ear, a small crescent moon on the brow",
          goldSubject:
            "Kālī, a dark face in dense cross-hatching with three wide eyes and the tongue out, long unbound hair spreading to the rim, a hibiscus flower at the ear, a small crescent moon on the brow",
          colours: "a scarlet tongue, a bright red hibiscus, a white crescent",
        },
      },
      {
        slug: "lalita",
        heading: "Lalita (Tripurasundari)",
        name: "Lalitā Tripurasundarī",
        sanskrit: "ललिता त्रिपुरसुन्दरी",
        subject:
          "Lalitā Tripurasundarī (Lalita), the queen of the worlds, seated on a throne with one foot on a small lotus footstool; a high crown with a crescent moon, a third eye, a silk sari; four arms: the upper right hand holds an elephant goad, the upper left a noose, the lower right five arrows tipped with flowers, the lower left a bow of sugarcane; behind her the Śrīcakra in fine gold hairlines, nine interlocking triangles inside rings of lotus petals and a square with four gates",
        colours: [
          "skin rosy as sunrise (#f08a6c)",
          "a scarlet silk sari (#e0202f) with a gold border",
          "a fresh green sugarcane bow (#3fae49), flowers in pink, white, blue, yellow and red, the Śrīcakra in gold over petals of ruby and indigo (#b3123b, #3a36a8)",
        ],
        accent: "dawn rose (#d9896c) in her sari",
      },
      {
        slug: "annapurna",
        heading: "Annapurna",
        name: "Annapūrṇā",
        sanskrit: "अन्नपूर्णा",
        subject:
          "Annapūrṇā (Annapurna), the goddess who feeds the world, seated on a jewelled throne; a crown, a motherly face, a silk sari; two arms: the left hand holds a round jewelled pot full of cooked rice, the right a long serving ladle held out over its rim; before her, smaller, Śiva stands as a wandering beggar with matted hair and holds out his bowl; sheaves of grain on both sides",
        colours: [
          "warm rose-gold skin (#eba36f)",
          "a ruby silk sari (#b3123b) with an emerald border (#119a5b)",
          "white rice, golden grain (#f6b91a), Śiva in pale blue-white with an orange tiger skin",
        ],
        accent: "ochre saffron (#d4a54b) in the rice and the grain",
      },
      {
        slug: "gayatri",
        heading: "Gayatri",
        name: "Gāyatrī",
        sanskrit: "गायत्री",
        subject:
          "Gāyatrī (Gayatri), the mother of the Vedas, seated cross-legged on a red lotus; five crowned faces side by side, the middle one facing the front; ten arms spread in an even fan: the uppermost pair hold two lotuses, the next pairs a discus and a conch, a goad and a whip, a mace and a white bowl, and the lowest right hand is raised in reassurance while the lowest left is open in giving; a swan rests below, and the first light of sunrise stands behind her",
        colours: [
          "five faces in pearl white, coral red, gold, sapphire blue and moon white",
          "a scarlet and gold silk sari (#e0202f)",
          "a bright red lotus (#c81d2b), a white swan, a sunrise of orange and pink (#f58220, #f277a8)",
        ],
        accent: "coral red (#cf6552) in the lotus and the sunrise",
      },
      {
        slug: "radha",
        heading: "Radha",
        name: "Rādhā",
        sanskrit: "राधा",
        subject:
          "Rādhā (Radha), beloved of Kṛṣṇa, standing in a flowering grove on the bank of the Yamunā; a light veil over braided hair with jasmine, a long full skirt, a shy sideways glance; two arms: the right hand holds a lotus bud, the left gathers the edge of her veil; one peacock feather lies on the ground, and a full moon stands above the trees",
        colours: [
          "fair golden skin (#f3c48c)",
          "a deep pink skirt (#e5478c) and a sky-blue veil (#4aa3e8)",
          "emerald trees with pink and white blossom (#119a5b), an iridescent peacock feather, a pale gold moon",
        ],
        accent: "lotus pink (#d58a9d) in the lotus bud and the hem of the veil",
      },
      {
        slug: "sita",
        heading: "Sita",
        name: "Sītā",
        sanskrit: "सीता",
        subject:
          "Sītā (Sita), daughter of the Earth, standing in a quiet, upright pose; hair in a simple knot with a single jewel, a plain draped sari, few ornaments; two arms: the right hand holds a lotus bud, the left hangs at her side; behind her a long curving furrow runs through a ploughed field to a golden plough, where she was found as a child",
        colours: [
          "warm golden skin (#e8a860)",
          "a saffron-yellow sari (#f6a81a) with a red border (#e0202f)",
          "fresh green shoots (#3fae49) in rich red-brown earth (#8f4526), a pink lotus bud (#f277a8)",
        ],
        accent: "forest green (#61a072) in the young shoots along the furrow",
        medallion: {
          subject:
            "Sītā, a princess with a jewelled hair-ornament and downcast serene eyes, a lotus in hand",
          colours: "a single ruby jewel in the hair",
          inFirstSet: true,
        },
      },
      {
        slug: "minakshi",
        heading: "Minakshi (Meenakshi)",
        name: "Mīnākṣī",
        sanskrit: "मीनाक्षी",
        subject:
          "Mīnākṣī (Meenakshi) of Madurai, the fish-eyed queen, standing in a gentle bend on a lotus base; a tall crown, long fish-shaped eyes, layered necklaces and a long flower garland, a pleated silk sari; two arms: the right hand is raised and holds a flower on which a parrot perches, the left arm hangs loose in a graceful curve; a tall carved temple tower stands far behind her",
        colours: [
          "emerald-green skin (#1f9d6b)",
          "a ruby silk sari (#c2183a) with a gold border",
          "a bright green parrot with a red beak (#3fae49), a garland of white jasmine and pink flowers, a temple tower painted in many colours",
        ],
        accent: "leaf green (#7fa65a) in the parrot and her sari",
      },
      {
        slug: "manasa",
        heading: "Manasa",
        name: "Manasā",
        sanskrit: "मनसा",
        subject:
          "Manasā (Manasa), the goddess of serpents, seated on a lotus among reeds; seven cobra hoods spread behind her head like a canopy, a crown, armlets shaped like small snakes, a draped sari; two arms: the right hand is raised with the palm out in reassurance, the left holds a small upright cobra; a swan rests beside the lotus, and rain falls in fine hairlines",
        colours: [
          "golden skin (#f0b45c)",
          "an emerald silk sari (#119a5b) with a crimson border (#c81d2b)",
          "cobra hoods in turquoise with gold spots (#22b8c4), a pink lotus (#f277a8), green reeds, a white swan",
        ],
        accent: "sea green (#5fa08c) in the serpent hoods",
      },
      {
        slug: "mariyamman",
        heading: "Mariyamman",
        name: "Māriyammaṉ",
        sanskrit: "मारियम्मन्",
        subject:
          "Māriyammaṉ (Mariyamman), the South Indian goddess of rain and healing, seated on a throne with one leg folded; a crown of flame-shaped rays, five cobra hoods above it, a broad necklace, a silk sari; four arms: the upper right hand holds an hourglass drum with a small snake around it, the upper left a noose, the lower right a short trident, the lower left a small bowl of kumkuma; sprays of neem leaves and round clay pots on both sides",
        colours: [
          "turmeric-yellow skin (#f2b632)",
          "a scarlet silk sari (#e0202f)",
          "a crown of flame-orange rays (#f58220), fresh green neem leaves (#3fae49), bright red kumkuma, terracotta pots",
        ],
        accent: "leaf green (#7fa65a) in the neem leaves",
      },
      {
        slug: "ganga",
        heading: "Ganga",
        name: "Gaṅgā",
        sanskrit: "गङ्गा",
        subject:
          "Gaṅgā (Ganga), the river goddess, standing on a makara, a mythical water creature with crocodile jaws, a short trunk and a curling fish tail; a crown, a sari whose folds turn into ripples at the hem; two arms: the right hand holds an open lotus, the left steadies a full round water pot at her hip; behind her the river falls from a high mountain in long parallel lines",
        colours: [
          "pale, water-bright skin (#cfe6f5)",
          "a white sari flowing into turquoise (#22b8c4)",
          "a deep blue river (#1273b8), a green makara with a coral mouth (#119a5b), a pink lotus (#f277a8)",
        ],
        accent: "ocean blue (#4a7fa5) in the river",
        medallion: {
          subject:
            "Gaṅgā, a slim crown, hair and veil flowing into long river ripples that follow the rim, a lotus at her shoulder, a small makara head below",
          colours: "turquoise ripples, a pink lotus, a green makara",
        },
      },
      {
        slug: "prithivi",
        heading: "Bhudevi (Prithivi)",
        name: "Bhūdevī, Pṛthivī",
        sanskrit: "भूदेवी, पृथिवी",
        subject:
          "Bhūdevī (Bhudevi, Prithivi), the goddess Earth, seated on a broad lotus carried on the backs of four small elephants that face the four directions; a crown, a patient, generous face, a sari with hills, trees and rivers traced as fine lines along its hem; two arms: the right hand holds a blue water-lily, the left is open on her knee with young ears of grain in the palm",
        colours: [
          "warm earth-brown skin (#b9774a)",
          "a sari in fresh greens (#3fae49) with blue rivers along the hem (#1273b8)",
          "a blue water-lily (#3f6fe0), golden grain (#f6b91a), white elephants with red cloths",
        ],
        accent: "forest green (#61a072) in the grain and the trees of the hem",
        medallion: {
          subject:
            "Pṛthivī, the goddess Earth, a patient broad face, ears of grain and leaves woven into her crown, a line of hills along the lower rim",
          colours: "green leaves and golden grain in the crown",
        },
      },
    ],
  },
  {
    id: "gods: Vedic gods and guardians",
    title: "Vedic gods and guardians of the directions",
    gods: [
      {
        slug: "rudra",
        heading: "Rudra",
        name: "Rudra",
        sanskrit: "रुद्र",
        subject:
          "Rudra, the Vedic archer of the wild, standing on a windy mountain ridge; braided hair coiled like a shell, a sun-browned stern face, a hide around the waist, a broad gold necklace; two arms: the left hand holds a strong bow, the right a single arrow lowered to the ground with a sprig of healing herbs tied to it; storm clouds and small wind-blown figures of the Maruts behind him",
        colours: [
          "ruddy copper-brown skin (#b5552e) and blue-black braids",
          "a tawny hide (#c98a3c)",
          "violet storm clouds with electric-blue edges (#7b3fc4, #4aa3e8), fresh green herbs (#3fae49)",
        ],
        accent: "rust (#b8663a) in the storm light",
        medallion: {
          subject:
            "Rudra, the Vedic archer, a stern sun-browned face, braided hair coiled like a shell, the curve of a strong bow behind his shoulder",
          colours: "a golden necklace, a red-lacquered bow",
        },
      },
      {
        slug: "indra",
        heading: "Indra",
        name: "Indra",
        sanskrit: "इन्द्र",
        subject:
          "Indra, king of the gods, seated on Airāvata, a white elephant with four tusks; a tall crown, a broad necklace, a royal silk dhoti; two arms: the right hand holds the vajra, a short thunderbolt sceptre with curved prongs at both ends, the left an elephant goad; storm clouds on both sides with one fine line of lightning, and a thin arc of rainbow above",
        colours: [
          "golden skin (#edb65e)",
          "royal-blue silk (#2350b8) with a crimson sash (#c81d2b)",
          "a snow-white elephant in ruby and emerald trappings, violet-blue storm clouds (#3a36a8), a bright rainbow",
        ],
        accent: "muted lapis blue (#5b82b8) in the storm clouds",
        medallion: {
          subject:
            "Indra, a crowned king of the gods holding a thunderbolt, an elephant's trunk at the rim",
          colours: "rubies and emeralds in the crown",
          inFirstSet: true,
        },
      },
      {
        slug: "agni",
        heading: "Agni",
        name: "Agni",
        sanskrit: "अग्नि",
        subject:
          "Agni, the god of fire, riding a ram; two bearded heads looking left and right, hair rising as flames, seven small tongues of fire around them; four arms: the upper right hand holds a flaming spear, the upper left a long sacrificial ladle, the lower right is raised in blessing, the lower left holds a small pot of ghee; a square brick fire altar below, smoke rising in fine lines",
        colours: [
          "bright red skin (#dd3a22)",
          "orange silk (#f58220)",
          "flames running from red through orange to yellow (#ee4f1d, #f58220, #ffd23f), a russet ram, a brick-red altar",
        ],
        accent: "amber (#d9962f) in the flames",
        medallion: {
          subject:
            "Agni, a fire god with flames for hair and two faces, a ladle in hand",
          colours: "hair of red, orange and yellow flame",
          inFirstSet: true,
        },
      },
      {
        slug: "vayu",
        heading: "Vayu",
        name: "Vāyu",
        sanskrit: "वायु",
        subject:
          "Vāyu (Vayu), the god of wind, riding a leaping antelope; hair and a long scarf streaming behind him in many fine parallel lines, a light crown; two arms: the right hand holds a tall pole with a fluttering plain pennant, the left a goad; leaves and thin clouds swirl around him in wide curves",
        colours: [
          "cool sky-blue skin (#6fb0dd)",
          "a streaming turquoise and white scarf (#22b8c4)",
          "a golden-fawn antelope with white spots, green and gold leaves (#3fae49), a bright blue pennant (#2350b8)",
        ],
        accent: "smoke grey (#8a8f98) in the scarf and clouds",
        medallion: {
          subject:
            "Vāyu, a lean face turned into the wind, hair and scarf streaming in long parallel lines around the rim, a light crown",
        },
      },
      {
        slug: "varuna",
        heading: "Varuna",
        name: "Varuṇa",
        sanskrit: "वरुण",
        subject:
          "Varuṇa (Varuna), lord of the waters and of cosmic order, seated on a makara, a mythical sea creature with crocodile jaws, a short trunk and a fish tail; a crown, a grave and watchful face, strings of pearls; two arms: the right hand holds a coiled noose, the left a small water pot; waves below, and above him a dense field of stars like watching eyes",
        colours: [
          "sea-blue skin (#3d9bc9)",
          "emerald silk (#119a5b) and strings of white pearls",
          "turquoise waves with white crests (#22b8c4), a green makara with a coral mouth, bright white stars",
        ],
        accent: "sea green (#5fa08c) in the waves",
        medallion: {
          subject:
            "Varuṇa, a grave watchful face with a crown set with pearls, a coiled noose behind his shoulder, waves along the lower rim and stars above",
          colours: "turquoise waves, bright white stars",
        },
      },
      {
        slug: "yama",
        heading: "Yama",
        name: "Yama",
        sanskrit: "यम",
        subject:
          "Yama, the lord of the dead and of dharma, seated on a great dark buffalo; a tall crown, a moustache, a stern but just face, heavy earrings; two arms: the right hand holds a thick upright staff, the left a noose; two four-eyed dogs walk in front, and a path of small lamps leads away into the dark behind him",
        colours: [
          "deep green skin (#1f7a55)",
          "a crimson robe (#c81d2b) with a gold border",
          "a blue-black buffalo with a red halter, warm yellow lamps (#ffd23f)",
        ],
        accent: "kumkuma crimson (#c4534a) in his robe",
        medallion: {
          subject:
            "Yama, a stern but just face with a moustache and a tall crown, a thick staff beside his head, the curved horns of a buffalo along the lower rim",
          colours: "blue-black buffalo horns",
        },
      },
      {
        slug: "kubera",
        heading: "Kubera",
        name: "Kubera",
        sanskrit: "कुबेर",
        subject:
          "Kubera, the lord of wealth and guardian of the north, seated at ease; a short, round-bellied figure with a heavy crown and thick necklaces, a contented face; two arms: the right hand holds a mace resting on his shoulder, the left squeezes a purse shaped like a mongoose from which jewels pour; open jars of coins, a conch and a lotus at his feet; his palace on a snowy mountain behind",
        colours: [
          "golden skin (#f0b45c)",
          "royal-purple silk (#7b3fc4) with an emerald sash (#119a5b)",
          "a stream of rubies, sapphires and emeralds, shining gold coins, a pink lotus (#f277a8)",
        ],
        accent: "forest green (#61a072) in the jewels",
        medallion: {
          subject:
            "Kubera, a round contented face with a heavy jewelled crown and thick necklaces, a ring of coins inside the beaded rim",
          colours: "rubies, sapphires and emeralds in the crown",
        },
      },
      {
        slug: "vishvakarman",
        heading: "Vishvakarman",
        name: "Viśvakarman",
        sanskrit: "विश्वकर्मन्",
        subject:
          "Viśvakarman (Vishvakarma), the architect and craftsman of the gods, seated on a low workbench with a swan beside him; a long white beard, a crown, a craftsman's apron over a dhoti; four arms: the upper right hand holds a coiled measuring cord, the upper left a palm-leaf manuscript with blank leaves, the lower right an adze, the lower left a small water pot; behind him, in hairlines, the ground plan of a city and a half-built chariot wheel",
        colours: [
          "warm golden skin (#e8a860) and a white beard",
          "a saffron dhoti (#f58220) and a royal-blue apron (#2350b8)",
          "gleaming copper tools (#c9682f), a white swan, a red and gold chariot wheel",
        ],
        accent: "rust (#b8663a) on the metal of the tools",
        medallion: {
          subject:
            "Viśvakarman, an old master craftsman with a long beard and a crown, a compass and a coiled measuring cord behind his head",
          colours: "a gleaming copper compass",
        },
      },
      {
        slug: "ashvins",
        heading: "Ashvins",
        name: "Aśvins",
        sanskrit: "अश्विनौ",
        subject:
          "the Aśvins (Ashvins), the twin healers who come before dawn: two identical young men standing side by side in a light three-wheeled chariot drawn by two horses; matching crowns and lotus garlands; each of them has two arms, and one carries a jar of medicine while the other holds a whip that drips honey; the morning star above them",
        colours: [
          "golden skin (#f0b45c)",
          "turquoise silk (#22b8c4) on one twin and coral silk (#f2664a) on the other",
          "garlands of blue lotus (#3f6fe0), chestnut horses, golden honey (#f6b91a), a pink edge of dawn (#f277a8)",
        ],
        accent: "amber (#d9962f) in the honey and the morning star",
        medallion: {
          subject:
            "the Aśvins, two identical young faces side by side with matching crowns and lotus garlands, a horse's head in profile at each edge, the morning star above",
          colours: "garlands of blue lotus, a pink edge of dawn",
          copies: ["ashvinau"],
        },
      },
      {
        slug: "ushas",
        heading: "Ushas",
        name: "Uṣas",
        sanskrit: "उषस्",
        subject:
          "Uṣas (Ushas), the Vedic goddess of dawn, standing in a light chariot drawn by ruddy horses along the horizon; a young smiling face, a long flowing sari; two arms, both hands drawing back a long veil of night set with stars; the first fine rays spread behind her and small birds wake and fly up",
        colours: [
          "rose-gold skin (#f0a08a)",
          "a flowing sari shading from pink to orange (#f277a8 to #f58220)",
          "a veil of deep indigo set with white stars (#3a36a8), ruddy red horses (#c2452d), golden-yellow rays (#ffd23f), small bright birds",
        ],
        accent: "dawn rose (#d9896c) along the horizon",
        medallion: {
          subject:
            "Uṣas, the Dawn, a young woman unveiling her face, rays of dawn behind her",
          colours: "a veil of deep indigo with white stars, golden-yellow rays",
          inFirstSet: true,
        },
      },
      {
        slug: "kama",
        heading: "Kama",
        name: "Kāma",
        sanskrit: "काम",
        subject:
          "Kāma (Kamadeva), the god of love, riding a large parrot; a youthful face, a light crown, a garland of spring flowers, a pleated dhoti; two arms: the left hand holds a bow of sugarcane strung with a line of bees, the right draws an arrow tipped with a flower; four more flower-tipped arrows in a quiver, mango blossom around him",
        colours: [
          "glowing rose-gold skin (#eba36f)",
          "scarlet silk (#e0202f)",
          "a bright green parrot with a red beak (#3fae49), flowers in pink, white, blue, yellow and red, golden mango blossom (#f6b91a)",
        ],
        accent: "lotus pink (#d58a9d) in the flowers",
        note: "No medallion: every `kama` entry in the Canon is a concept or an emotion, and those show an icon.",
      },
    ],
  },
  {
    id: "gods: the nine planets",
    title: "The nine planets (navagraha)",
    intro: "Sūrya, the first of the nine, is in the first group. Texts and regions differ on these more than on most gods.",
    gods: [
      {
        slug: "chandra",
        heading: "Chandra (Soma)",
        name: "Candra, Soma",
        sanskrit: "चन्द्र, सोम",
        subject:
          "Candra (Chandra, Soma), the moon god, seated in a light chariot drawn by white horses across the night sky; a young pale face, a slim crown, pearl ornaments, a large thin crescent rising behind his shoulders; two arms, each hand holding a white night-blooming water-lily; dew falling in fine dots",
        colours: [
          "moon-white skin (#eaf1fb)",
          "white silk edged with sky blue (#4aa3e8)",
          "a pale gold crescent, silver-white horses, a deep indigo sky close around him (#3a36a8), white lilies with green leaves (#3fae49)",
        ],
        accent: "pearl-silver (#c5cdd8) on the crescent and the horses",
        medallion: {
          slug: "soma",
          subject:
            "Soma, a moon-faced youth with a crescent on his brow and a cup of pressed juice",
          colours: "a pale gold crescent on deep indigo",
          inFirstSet: true,
        },
      },
      {
        slug: "mangala",
        heading: "Mangala (Mars)",
        name: "Maṅgala",
        sanskrit: "मङ्गल",
        subject:
          "Maṅgala (Mangala), the planet Mars, a young warrior riding a ram; a crown, a red garland, armour over a short dhoti; four arms: the upper right hand holds a spear, the upper left a trident, the lower left a mace, the lower right is open in giving; one bright star above him",
        colours: [
          "bright red skin (#d93a2b)",
          "golden armour over a coral-red dhoti (#f2664a)",
          "a garland of red hibiscus (#e0202f), a white ram with a blue halter (#2350b8), a glowing red star (#ee4f1d)",
        ],
        accent: "coral red (#cf6552) in the garland and his clothing",
      },
      {
        slug: "budha",
        heading: "Budha (Mercury)",
        name: "Budha",
        sanskrit: "बुध",
        subject:
          "Budha, the planet Mercury, a youthful prince with an intelligent face, seated on a lion; a crown, a flower garland, a silk scarf; four arms: the upper right hand holds a sword, the upper left a round shield, the lower left a mace, the lower right is open in giving; one bright star above him",
        colours: [
          "fresh green skin (#4fae5a)",
          "bright yellow silk (#f6b91a) and an emerald scarf (#119a5b)",
          "a tawny golden lion, a garland of yellow flowers, a glowing green star",
        ],
        accent: "leaf green (#7fa65a) in his scarf and garland",
      },
      {
        slug: "brihaspati",
        heading: "Brihaspati (Jupiter)",
        name: "Bṛhaspati",
        sanskrit: "बृहस्पति",
        subject:
          "Bṛhaspati (Brihaspati), the planet Jupiter and teacher of the gods, a dignified bearded sage seated cross-legged on a lotus; hair tied in a high knot, a sacred thread, a plain robe; four arms: the upper right hand holds a string of prayer beads, the upper left a staff, the lower left a water pot, the lower right is open in giving; a closed palm-leaf manuscript lies before him, one bright star above",
        colours: [
          "golden skin (#f0b45c)",
          "a turmeric-yellow robe (#f6b91a) edged with orange (#f58220)",
          "a bright pink lotus (#f277a8), a glowing yellow star (#ffd23f)",
        ],
        accent: "turmeric yellow (#dcb13c) in his robe",
        medallion: {
          subject:
            "Bṛhaspati, teacher of the gods, a wise broad-browed sage with a full beard and hair in a high knot, one bright star above his head",
          colours: "a glowing yellow star",
        },
      },
      {
        slug: "shukra",
        heading: "Shukra (Venus)",
        name: "Śukra",
        sanskrit: "शुक्र",
        subject:
          "Śukra (Shukra), the planet Venus and teacher of the asuras, a lean white-bearded sage seated beside a white horse; hair tied in a knot, a sacred thread, a white robe; four arms: the upper right hand holds a staff, the upper left a string of prayer beads, the lower left a water pot, the lower right is open in giving; the evening star shines large above him",
        colours: [
          "bright fair skin (#f6dcc4) and a white beard",
          "a white robe with a broad sky-blue border (#4aa3e8)",
          "a snow-white horse in ruby harness (#b3123b), a brilliant star with pale blue and rose rays",
        ],
        accent: "pearl-silver (#c5cdd8) on his robe and the evening star",
        medallion: {
          subject:
            "Śukra, teacher of the asuras, a lean sharp-eyed sage with a long white beard and hair in a knot, the evening star large behind his head",
          colours: "a brilliant star with pale blue and rose rays",
        },
      },
      {
        slug: "shani",
        heading: "Shani (Saturn)",
        name: "Śani",
        sanskrit: "शनि",
        subject:
          "Śani (Shani), the planet Saturn, a lean dark figure seated on a great crow; a grave, slow, watchful face with lowered eyes, a plain crown, a dark cloth; four arms: the upper right hand holds an arrow, the upper left a bow, the lower left a trident, the lower right is open in giving; a thin ring of dust and small stars around him",
        colours: [
          "deep sapphire-blue skin (#1f3f9a)",
          "a dark violet cloth (#7b3fc4)",
          "a glossy blue-black crow with a violet sheen, an amber glow in the ring of dust (#f6b91a)",
        ],
        accent: "deep indigo (#55649e) in his cloth and the crow's wings",
      },
      {
        slug: "rahu",
        heading: "Rahu",
        name: "Rāhu",
        sanskrit: "राहु",
        subject:
          "Rāhu (Rahu), the demon of eclipses, as a great head and shoulders rising out of a dark cloud, with no body below; round eyes, small fangs, a curled moustache, a crown; two arms: the right hand grasps the disc of the sun, the left the crescent of the moon; the edge of the sun darkened like the start of an eclipse",
        colours: [
          "smoky blue skin (#4a5f9a)",
          "a gold crown set with orange gems (#f58220)",
          "a fiery orange sun (#f58220), a silver-white moon, a deep violet cloud (#7b3fc4)",
        ],
        accent: "smoke grey (#8a8f98) in the cloud",
        medallion: {
          subject:
            "Rāhu, a fierce crowned head with round eyes and small fangs, the thin bright ring of an eclipsed sun behind it, a dark cloud where the shoulders would be",
          colours: "a thin burning orange ring of sun, a deep violet cloud",
        },
      },
      {
        slug: "ketu",
        heading: "Ketu",
        name: "Ketu",
        sanskrit: "केतु",
        subject:
          "Ketu, the headless half of the eclipse demon, a human body with five serpent hoods where the head would be, seated on a large vulture; a broad necklace, a smoke-coloured cloth; two arms: the left hand holds a mace, the right is open in giving; the long tail of a comet curves across the stars behind him",
        colours: [
          "smoky violet skin (#8a5a9f)",
          "a red and violet cloth (#c81d2b, #7b3fc4)",
          "green and gold serpent hoods (#119a5b), a russet vulture, a comet's tail from blue-white to magenta (#d81b60)",
        ],
        accent: "muted violet (#9183d0) in the comet's tail",
      },
    ],
  },
  {
    id: "gods: companions",
    title: "Ayyappa and the divine companions",
    gods: [
      {
        slug: "ayyappa",
        heading: "Ayyappa",
        name: "Ayyappaṉ",
        sanskrit: "अय्यप्पन्",
        subject:
          "Ayyappaṉ (Ayyappa, Shasta) of Sabarimala, a young celibate yogi seated with both knees raised and a cloth band tied around them; a crown, a small bell on a cord at his neck, a calm face; two arms: the right hand makes the teaching gesture with thumb and forefinger joined, the left arm stretches forward over the left knee with the hand hanging down; eighteen narrow steps lead up to him, and a tiger rests at one side",
        colours: [
          "warm bronze-gold skin (#d9924f)",
          "a royal-blue cloth and yoga band (#2350b8)",
          "orange lamp flames (#f58220), an orange and black tiger, a garland of marigolds and white jasmine",
        ],
        accent: "solar orange (#e38d34) in the lamp flames beside the steps",
      },
      {
        slug: "garuda",
        heading: "Garuda",
        name: "Garuḍa",
        sanskrit: "गरुड",
        subject:
          "Garuḍa (Garuda), king of birds and bearer of Viṣṇu, kneeling on one knee; a strong human body with great spread wings, a noble face with a hooked beak for a nose, a crown, serpents worn as armlets and necklace; two arms, the palms pressed together before the chest; clouds below, every feather drawn in fine hatching",
        colours: [
          "golden skin (#f0b45c)",
          "an emerald silk dhoti (#119a5b)",
          "wings in scarlet, emerald and gold (#e0202f), bright green serpents (#3fae49), white clouds edged with rose",
        ],
        accent: "leaf green (#7fa65a) at the tips of the wings",
        medallion: {
          subject:
            "Garuḍa, a noble face with a hooked beak and a crown, great wings curving up along both sides of the rim, a small serpent as a necklace",
          colours: "wings in scarlet, emerald and gold, a bright green serpent",
        },
      },
      {
        slug: "nandi",
        heading: "Nandi",
        name: "Nandī",
        sanskrit: "नन्दी",
        subject:
          "Nandī (Nandi), the white bull of Śiva, resting with his legs folded on a carved stone plinth, seen from a three-quarter view; a rounded hump, short curved horns, a gentle alert eye, chains of small bells and flower garlands over the back; he looks toward a smooth upright liṅga that stands small in a lamplit temple doorway",
        colours: [
          "a snow-white hide with soft rose shading",
          "garlands of orange marigold and crimson flowers (#f58220, #c81d2b)",
          "gilded horns, warm orange lamplight in the doorway, a plinth of violet-blue stone (#3a36a8)",
        ],
        accent: "pearl-silver (#c5cdd8) on his white hide",
        form: true,
      },
      {
        slug: "shesha",
        heading: "Shesha",
        name: "Śeṣa",
        sanskrit: "शेष",
        subject:
          "Śeṣa (Shesha, Ananta), the endless serpent who carries the worlds, coiled in a wide even spiral on a dark ocean; seven cobra hoods rise from one neck and open into a canopy, a small jewel shining on each, the middle hood the tallest; the seat formed by the coils is empty, and the round Earth rests on the hoods as a small engraved globe",
        colours: [
          "hoods and coils shimmering from emerald to turquoise (#119a5b to #22b8c4)",
          "golden-yellow undersides (#f6b91a)",
          "a glowing ruby on each hood (#b3123b), the Earth in green and blue, a sapphire ocean (#1273b8)",
        ],
        accent: "ocean blue (#4a7fa5) in the water around the coils",
        medallion: {
          subject:
            "Śeṣa, seven cobra hoods opening like a fan from one neck, a small jewel on each, coils filling the lower half of the circle",
          colours: "a glowing ruby on each hood",
        },
        form: true,
      },
    ],
  },
];
