# Viśvarūpa in DevHub

[Viśvarūpa](https://github.com/HimanshuMohanty-Git24/visvarupa) (live: <https://visvarupa.vercel.app>) is an open
knowledge graph of nine Sanskrit texts: Vedic Saṃhitās, Principal Upaniṣads, Bhagavad Gītā, Mahābhārata,
Vālmīki Rāmāyaṇa, Kashmir Śaivism (Trika), Aṣṭāvakra Gītā, Devī Māhātmya and the Yoga Sūtras. Every connection
cites a verse address such as `mbh:5.188.2`.

This app uses it in two ways, and **nothing is imported until you choose a pack and press Import**:

| | What | Where |
| --- | --- | --- |
| **Canon view** | Read-only browsing of the packs straight from their files: bookplate shelf, cross-text atlas, verse reader with relations, entity pages, karma chains. | `/universe/canon` (sidebar → Canon) |
| **Pack importer** | Pick a pack, choose stages, kinds, predicates and confidence, look at the dry-run plan, then import it into the library's own graph (Entities, RagConcepts, RagChunk mentions, RagRelations). | Scraper → *Viśvarūpa packs*, or `pnpm visvarupa` |

Licences: the graph (`packs/`, `bridges/`) is **CC BY 4.0**; every page that shows it carries the attribution. Source
texts keep their own licences (each pack's `manifest.json → sources[]`, shown on the pack page and in the importer).
Viśvarūpa's artwork has **no stated licence**, so none of it is copied. The Canon pages draw their own SVG engravings
until you add your own images (see [visvarupa-image-prompts.md](visvarupa-image-prompts.md)).

## Setup

```bash
pnpm visvarupa sync          # git clone (or pull) into data/visvarupa (gitignored; VISVARUPA_DATA_DIR overrides)
pnpm visvarupa list          # the nine packs: size, own text or already in Sanskrit Sahitya
pnpm db:push                 # once, before the first import: new fields + VisvarupaPacks / VisvarupaLoci
```

### On a server, without git

Docker images exclude `data/` and have no git. An administrator loads the files from the app instead, on **Canon** or
Scraper → *Viśvarūpa packs*:

- **Load the texts** (later **Update from GitHub**): the server fetches GitHub's ZIP over HTTPS, about 22 MB.
- **Upload a ZIP**: for a server that cannot reach GitHub. Takes
  [GitHub's ZIP](https://github.com/HimanshuMohanty-Git24/visvarupa/archive/HEAD.zip) or one made with **Save a copy**
  on another DevHub. A proxy in front of the app must allow uploads of that size.

Only `packs/`, `bridges/` and the licence files are kept (92 MB), in `<DATA_FOLDER>/visvarupa`, so `DATA_FOLDER` must be
on a volume to outlive a deployment. The old files stay in use until the new ones are complete and checked. The commit
they are from is kept in `devhub-source.json`. A git clone is never touched this way. Code: `src/lib/visvarupa/data-files.ts`,
`src/app/api/visvarupa/files/route.ts`.

## How a pack is laid out

```
packs/<slug>/
  manifest.json          id, title {en, iast, sa}, thesis, corpora, sources (licence, redistribute), ui (accent, order, featured)
  nodes/*.jsonl          {id "mbh:person/arjuna", kind, label, sa, en, desc, class, basis, status, prov[], props{}}
  edges/*.jsonl          {s, p, t, basis, conf, status, why, prov[{locus, to, quote, by, run}], props{layer}}
  corpus/<id>/*.jsonl    {locus, dev, sa (IAST), en, meter, speaker, gloss}
  corpus/<id>.structure.json   levels, units [{path, n | verses, name}], books, sections
  english/<src>/<id>.jsonl     verse-aligned English (public-domain translators first, "visvarupa-study" last)
  gloss/<src>/<book>.jsonl     chapter-level English (Ganguli, M.N. Dutt)
  segments.jsonl         speech frames: speaker → addressee over a verse range, nested by depth
  karma_chains.json      cause → effect chains across chapters, each link on a verse
  paths.json             curated ladders (the Gītā's "ladder of fall")
  alias_registry.json    names in every spelling and script, with ambiguity flags
bridges/
  hubs.json              361 cross-text hubs (Māyā, Kṛṣṇa, Kurukṣetra…) and which packs name them
  links.json             SAME_AS / INSTANCE_OF / AUTHOR_OF from pack nodes to hubs
  textual/*.jsonl        verbatim parallels, retellings, doctrinal resonances between verses
  align/*.tsv            verse-number concordances (vulgate ↔ critical edition, Gītā ↔ Bhīṣma-parvan)
```

## What our graph had, and what was missing

Before: `RagConcept {key "kind:slug", kind (character|concept|place|state|event), label, original, description,
aliases, count}`, `RagChunk.mentions [{key, rel (MENTIONS|DEFINES|SPOKEN_BY|ADDRESSES|DEPICTS), why}]`, and
`RagRelation {from, to, label, why, entityId, parentId}`, all filled by the AI extractor.

### Added (schema, this change)

| Where | Field | Why |
| --- | --- | --- |
| `RagConcept` | `en` | Short English gloss next to the Sanskrit name ("wealth, purpose"). |
| | `class` | The finer kind: boon, curse, vow, prophecy, dilemma, practice, group, lineage, story, object, text. Our five kinds stay, so the Universe view and AskAI work unchanged. |
| | `sources[]` | Which importers contributed the concept. AI rebuilds keep imported concepts even when no verse mentions them. |
| | `props` | Source ids, mention and chapter counts, sub-class. |
| `RagChunk.mentions[]` | `src`, `pred`, `locus`, `quote` | Provenance per mention. AI rebuilds keep `src` mentions next to the model's. |
| `RagRelation` | `pred`, `family` | The precise predicate (FATHER_OF, CURSED_BY, LEADS_TO…) and its family (kinship, conflict, karma, causal, doctrine…). |
| | `basis`, `conf`, `status`, `layer` | How the claim is justified (text, commentary, editorial, derived), confidence, review status, causal or structural layer. |
| | `quote`, `loci[]` | The verbatim words and every verse the claim cites. |
| | `source` | The importer that wrote it. AI rebuilds and re-imports replace only their own rows. |
| `VisvarupaPack` | (new) | Options, counts and errors of the last import, per pack. |
| `VisvarupaLocus` | (new) | Verse address → entity, either an existing Sahitya verse (checked) or one built from the pack. |

`src/lib/ai/rag/build.ts` now keeps imported mentions and relations when it re-reads a verse, and `recountConcepts`
no longer drops concepts that have `sources`.

### Relations Viśvarūpa has that our extractor rarely produces

About 120 predicates, grouped in `src/lib/visvarupa/ontology.ts`:

- **Kinship & roles**: father, mother, divine, legal and foster father, spouse, sibling, lineage, member of,
  incarnation of, śakti of, manifests as, teacher, charioteer, minister, serves, rules.
- **Conflict**: enemy, ally, kills, defeats, wields, faces, dharma conflict between, resolved or adjudicated by.
- **Karma**: boon granted by and to, curse by and on, released by, vow taken, kept in, broken in, prophecy about,
  fulfilled in.
- **Cause & effect**: causes, motivates, triggered by, enables, prevents, constrains, precedes. These form the
  280 karma chains.
- **Doctrine**: leads to, means to, obstacle to, removes, antidote to, contrasts with, aspect of, identified with,
  diagnoses, distils.
- **Mind** (Gītā): heals, cultivates, evokes, causes state, addresses dilemma.
- **Vedic ascription**: ṛṣi, devatā and chandas of each ṛc.
- **Trika**: maps to tattva, uses upāya, dissolves mala.
- **Speech frames**: who speaks to whom over a verse range (`segments.jsonl`), nested for frame stories.

### Still not stored in MongoDB (shown by the Canon view from files)

These would each need a model of their own. They are good next steps if the graph should carry them:

1. **Verse → verse links**: echoes, answers, culminates in, parallels, retells, quotes. About 1,200 within packs, plus
   1,127 verbatim parallels and 47 doctrinal resonances between packs. Proposed: `EntityLink {fromId, toId, pred,
   why, source}`.
2. **Karma chains and paths**: an ordered list of relations with a title. Proposed: `GraphChain {source, title,
   steps[{relationId | from,to,pred,locus}]}`.
3. **Speech frames**: speaker and addressee over a range, nested. Our verses only carry a `speaker` attribute.
   Proposed: `EntityFrame {rootId, from, to, speakerKey, addresseeKey, depth, parentId}`.
4. **Cross-text hubs**: the importer already merges a node into its hub's name, so Kṛṣṇa of the Gītā and Kṛṣṇa of the
   Mahābhārata become one concept. The hub itself (which texts name it) is not stored.
5. **Aliases with script and ambiguity**: we keep unambiguous names only, as plain strings.
6. **Metre** (Vedas): 496 metre nodes. Our verses keep `chandas` as an attribute, so these kinds are off by default.

## The importer

```
pnpm visvarupa plan <pack> [filters]            dry run, files only (also: Scraper → Viśvarūpa packs → Plan)
pnpm visvarupa import <pack> --write [filters]  writes; without --write it is a dry run
pnpm visvarupa remove <pack> --write            takes the pack's graph out again (built text entities stay)
```

Filters: `--no-text --no-concepts --no-mentions --no-relations`, `--kinds=person,curse`, `--preds=…`,
`--add-preds=CO_OCCURS_WITH`, `--skip-preds=MENTIONS`, `--min-conf=0.8`, `--status=approved,review`,
`--layers=causal`, `--corpora=rv`, `--parent=<entityId>`, `--root-type= --section-type= --verse-type=`, `--json`.

Stages, in order:

1. **text**: only for texts the library does not have (Vedas, Upaniṣads, Yoga Sūtras, Aṣṭāvakra, Devī Māhātmya,
   Trika). The structure file becomes root → sections → verses. Each verse gets Devanāgarī in every script, the pack's
   IAST, English (a public-domain translator first, the Viśvarūpa study rendering otherwise), and `speaker`, `chandas`,
   `vvLocus` and `vvPack` attributes. Re-importing updates in place and keeps bookmarks, notes, audio and annotations.
2. **concepts**: node → `RagConcept`. The key is the same `kind:slug` the AI extractor uses, so Viśvarūpa's Arjuna and
   the model's Arjuna are one concept. Hub names unify packs. Two different nodes with one name in a pack get distinct
   keys, and the plan lists them.
3. **mentions**: verse → node edges (MENTIONS, TEACHES, SPOKE, HAS_DEVATA…) → `RagChunk.mentions` on the verse entity.
4. **relations**: node → node edges → `RagRelation`, grounded on the first cited verse that exists in the library.

### Verse numbering: checked, never guessed

Gītā, Rāmāyaṇa and Mahābhārata are already in the library from Sanskrit Sahitya, so the graph attaches to those
verses. `src/lib/visvarupa/align.ts` checks every address against the verse text before using it:

| Corpus | Sahitya work | Check | Result (Nov 2026 clone) |
| --- | --- | --- | --- |
| `bg` | srimadbhagavadgita | pack Devanāgarī vs Sahitya, same or ±2 verses | 700/701. Chapter 13 is **shifted by one**: Viśvarūpa counts the non-canonical 13.1 (Arjuna's question), Sahitya does not. `bg:13.1` stays unmatched. |
| `vr-ce` | ramayanam | text | 99.6%: Sahitya's Rāmāyaṇa is the critical edition. |
| `vr` (vulgate) | ramayanam | `bridges/align/vr~vr-ce.tsv`, then text | 4,757 of 7,697 cited loci. The rest are vulgate verses the critical edition does not have, and they are reported as unmatched. |
| `mbh` | mahabharatam | prov quote inside the verse | 37,604 of 37,607 (100% on the sample). Viśvarūpa ships no Mahābhārata text (BORI is not redistributable), so the Canon reader shows Sahitya's verse. |

Loci also need the Sahitya work **built** in this database. Unbuilt works are reported as `unmatched` by the import.

### Sizes (default filters)

| Pack | concepts | mentions | relations | text built |
| --- | ---: | ---: | ---: | --- |
| ashtavakra-gita | 220 | 1,421 | 199 | 298 verses |
| bhagavad-gita | 157 | 3,351 | 232 | (Sahitya) |
| devi-mahatmya | 408 | 1,020 | 934 | 588 verses |
| kashmiri-shaivism | 247 | 1,629 | 117 | 322 verses |
| mahabharata | 1,750 | 54,059 | 5,186 | (Sahitya) |
| ramayana | 464 | 9,532 | 1,333 | (Sahitya) |
| upanishads | 163 | 688 | 112 | 1,706 verses |
| vedas | 1,013 | 60,330 | 0 | 18,366 verses (ṛk, yajus, atharva) |
| yoga-sutras | 302 | 451 | 411 | 195 verses |

By default the importer leaves out `CO_OCCURS_WITH` (10,707 derived co-occurrences), `HAS_CHANDAS` and
`HAS_DEVATA_ASCRIPTION`, and the `meter` and `ascription` kinds. Tick them in the scraper, or use `--add-preds`, to
bring them in.

## The Canon view

| Route | Shows |
| --- | --- |
| `/universe/canon` | Hero with Gītā 11.13, counts, the shelf of bookplates, and the atlas: texts on an ellipse, shared hubs on rings by kind, threads to every text that names them. |
| `/universe/canon/<pack>` | Bookplate, thesis, kinds, table of contents, most-cited entities, sources and licences. |
| `/universe/canon/<pack>/read/<corpus>/<unit>` | Verses set as Devanāgarī, IAST and English, with the address badge, speaker → addressee from the speech frames, metre, and what the verse names. Relations it grounds sit on a vermilion rule; verse links follow. |
| `/universe/canon/<pack>/entity/<id>` | Medallion, names, description, relations grouped by family with quote and why, the verses that cite it, and the same figure or idea in other texts. |
| `/universe/canon/<pack>/chains` | Karma chains and paths as threads. Vermilion links are stated in the text, slate links are implied. |

The look follows Viśvarūpa's design language, rebuilt here rather than copied (`src/components/features/canon/canon.css`):

- Ink and parchment neutrals (obsidian `#0b0a08` dark, parchment `#f1ebdf` light), one gilt accent `#c9a45c`,
  vermilion `#d2643f` for cause and effect, slate for structure.
- Hairlines and inset gilt outlines on plates; no glows and no gradients on data.
- Cormorant Garamond (display), Source Serif 4 (reading), Tiro Devanagari Sanskrit, IBM Plex Mono for verse
  addresses.
- A fixed colour per kind, shared by the chips, the atlas and the importer.

## Code map

```
src/lib/visvarupa/
  types.ts       pack file shapes
  reader.ts      streaming readers for packs, bridges and alignments (Node)
  ontology.ts    kind → concept kind, 120 predicates → family, label, mention relation; colours
  align.ts       Sahitya mappings, numbering check, per-verse LocusResolver
  plan.ts        pack summary, import options, dry-run plan (files only)
  importer.ts    writes: text, concepts, mentions, relations; removePackGraph
  canon.ts       in-memory pack index for the Canon pages
  scripts/visvarupa-cli.ts
src/app/actions/visvarupa-actions.ts             overview, plan, import, remove (import and remove need an admin)
src/app/(app)/scraper/_components/scraper-visvarupa.tsx
src/app/(app)/universe/canon/**                  Canon pages
src/components/features/canon/**                 Canon look: CSS, fonts, art slots, atlas, verse card
```
