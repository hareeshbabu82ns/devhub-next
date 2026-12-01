/**
 * Writes one Tradition Pack into the library, by hand, one pack at a time
 * (Scraper → Viśvarūpa packs, or `pnpm visvarupa import <pack> --write`):
 *
 *   text       pack corpus ─▶ Entities (root → sections → verses), only for texts
 *              the library does not already have through Sanskrit Sahitya
 *   concepts   nodes       ─▶ RagConcepts      (sources += "visvarupa:<id>")
 *   mentions   verse→node  ─▶ RagChunk.mentions (src = "visvarupa:<id>")
 *   relations  node→node   ─▶ RagRelations     (source = "visvarupa:<id>")
 *
 * Verse addresses reach entities through VisvarupaLoci: an existing Sahitya
 * verse (checked by text or quote in align.ts) or a verse built here. A
 * re-import replaces only what this pack wrote before; AI rebuilds keep it
 * (build.ts leaves `src` mentions and `source` relations alone).
 */
import Sanscript from "@indic-transliteration/sanscript";
import type { Prisma } from "@/app/generated/prisma";
import { db } from "@/lib/db";
import { newObjectId } from "@/lib/entity-archive/server";
import { recountConcepts } from "@/lib/ai/rag/build";
import { bumpRagEpoch } from "@/lib/ai/rag/store";
import { inAllScripts } from "@/lib/sahitya/sahitya-processor";
import { parseLocus } from "./ontology";
import { prepareImport, titleOf, type ImportOptions, type ImportPlan, type Prepared } from "./plan";
import { readEnglish, readManifest, readPassages, readSpine, corpusFiles, visvarupaRevision } from "./reader";
import type { VvPassage, VvSpine } from "./types";
import path from "node:path";

export type ImportResult = {
  plan: ImportPlan;
  text: { corpus: string; created: number; updated: number; rootId: string }[];
  concepts: { created: number; updated: number; released: number };
  mentions: { verses: number; written: number; unmatched: number };
  relations: { written: number; unmatched: number; removed: number };
  /** loci with no entity in the library (the Sahitya work not built yet, or not confirmable) */
  unmatchedLoci: Record<string, number>;
  ms: number;
};

export type Progress = (message: string) => void;

const chunks = <T>(items: T[], size: number): T[][] => {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
};

const attr = (key: string, value: unknown) => ({ key, value: String(value ?? "") });

/* ------------------------------------------------------------------ */
/* Text: build a corpus as Entities                                    */
/* ------------------------------------------------------------------ */

const iastToDeva = (s: string) => {
  try {
    return Sanscript.t(s, "iast", "devanagari");
  } catch {
    return s;
  }
};

/** Title in every script, given an IAST name ("Kaṭha Upaniṣad"). */
const titleText = (iast: string) => {
  const out = inAllScripts(iastToDeva(iast));
  return out.map((v) => (v.language === "IAST" ? { ...v, value: iast } : v));
};

type Unit = { key: string; name: string; depth: number; parentKey: string; order: number };

/** Sections of a corpus from its spine: "katha.1.1" → katha, katha.1, katha.1.1. */
function sectionsOf(spine: VvSpine): { sections: Unit[]; verses: { locus: string; parentKey: string; order: number }[] } {
  const sections = new Map<string, Unit>();
  const verses: { locus: string; parentKey: string; order: number }[] = [];
  const named = new Map(spine.units.filter((u) => u.name).map((u) => [u.path, u.name!]));
  const childCount = new Map<string, number>();
  const next = (k: string) => {
    const n = childCount.get(k) ?? 0;
    childCount.set(k, n + 1);
    return n;
  };
  for (const u of spine.units) {
    const parts = u.path.split(".");
    let parentKey = "";
    for (let d = 0; d < parts.length; d++) {
      const key = parts.slice(0, d + 1).join(".");
      if (!sections.has(key)) {
        const level = spine.levels[d] ?? "section";
        const levelName = level.charAt(0).toUpperCase() + level.slice(1);
        const name =
          (d === parts.length - 1 ? named.get(key) : undefined) ??
          (d === 0 ? spine.books?.[key] : undefined) ??
          named.get(key) ??
          `${levelName} ${parts[d]}`;
        sections.set(key, { key, name, depth: d, parentKey, order: next(parentKey) });
      }
      parentKey = key;
    }
    const list = u.verses ?? Array.from({ length: u.n ?? 0 }, (_, i) => String(i + 1));
    for (const v of list) verses.push({ locus: `${spine.corpus}:${u.path}.${v}`, parentKey: u.path, order: next(u.path) });
  }
  return { sections: [...sections.values()], verses };
}

async function buildText(
  prepared: Prepared,
  corpus: string,
  options: ImportOptions,
  progress: Progress,
): Promise<ImportResult["text"][number]> {
  const pack = options.pack;
  const m = readManifest(pack)!;
  const ref = m.corpora?.find((c) => c.id === corpus);
  const spine = readSpine(pack, corpus);
  if (!ref || !spine) throw new Error(`${pack} has no corpus ${corpus}`);
  const types = { root: "OTHERS", section: "ADHYAAYAM", verse: "SLOKAM", ...options.textTypes };
  const english = readEnglish(pack, corpus);
  const passages = new Map<string, VvPassage>();
  for (const f of corpusFiles(pack, corpus)) {
    for (const p of readPassages(pack, corpus, path.basename(f, ".jsonl"))) passages.set(p.locus, p);
  }
  const speakerLabel = new Map(prepared.concepts.flatMap((c) => c.props.vvIds.map((id) => [id, c.label] as const)));
  const { sections, verses } = sectionsOf(spine);

  // what this pack built before: locus → entity
  const known = new Map(
    (await db.visvarupaLocus.findMany({ where: { corpus, method: "text" }, select: { locus: true, entityId: true } })).map(
      (l) => [l.locus, l.entityId],
    ),
  );
  const rootLocus = `${corpus}:#`;
  const sectionLocus = (key: string) => `${corpus}:${key}#`;
  const idOf = (locus: string) => {
    let id = known.get(locus);
    if (!id) {
      id = newObjectId();
      known.set(locus, id);
    }
    return id;
  };
  const rootId = idOf(rootLocus);
  const parentIdOf = (key: string) => (key ? idOf(sectionLocus(key)) : rootId);
  const sourceAttrs = (locus: string) => [attr("sourceType", "visvarupa"), attr("vvPack", m.id), attr("vvLocus", locus)];

  type Doc = {
    id: string;
    locus: string;
    type: string;
    order: number;
    text: { language: string; value: string }[];
    meaning: { language: string; value: string }[];
    attributes: { key: string; value: string }[];
    parents: string[];
  };
  const docs: Doc[] = [];
  const thesis = String(m.thesis ?? "");
  docs.push({
    id: rootId,
    locus: rootLocus,
    type: types.root,
    order: 0,
    text: titleText(ref.title),
    meaning: [{ language: "ENG", value: [`**${ref.title}**`, ref.edition ? `_${ref.edition}_` : "", thesis].filter(Boolean).join("\n\n") }],
    attributes: [...sourceAttrs(rootLocus), attr("rootTitle", ref.title)],
    parents: options.textParentId ? [options.textParentId] : [],
  });
  for (const s of sections) {
    const locus = sectionLocus(s.key);
    docs.push({
      id: idOf(locus),
      locus,
      type: types.section,
      order: s.order,
      text: titleText(s.name),
      meaning: [{ language: "ENG", value: s.name }],
      attributes: [...sourceAttrs(locus), attr("chapterNumber", s.key)],
      parents: [parentIdOf(s.parentKey)],
    });
  }
  let missingText = 0;
  for (const v of verses) {
    const p = passages.get(v.locus);
    const dev = p?.dev ?? (p?.sa ? iastToDeva(p.sa) : "");
    if (!dev) missingText++;
    const text = inAllScripts(dev).map((t) => (t.language === "IAST" && p?.sa ? { ...t, value: p.sa } : t));
    const en = english.get(v.locus)?.en ?? p?.en ?? "";
    const pl = parseLocus(v.locus)!;
    const attributes = [...sourceAttrs(v.locus), attr("chapterNumber", pl.path), attr("verseNumber", pl.verse)];
    if (p?.speaker) attributes.push(attr("speaker", speakerLabel.get(p.speaker) ?? p.speaker.split("/").pop()));
    if (p?.meter) attributes.push(attr("chandas", p.meter));
    const enSrc = english.get(v.locus)?.src;
    if (enSrc) attributes.push(attr("vvEnglishSource", enSrc));
    docs.push({
      id: idOf(v.locus),
      locus: v.locus,
      type: types.verse,
      order: v.order,
      text,
      meaning: en ? [{ language: "ENG", value: en }] : [],
      attributes,
      parents: [parentIdOf(v.parentKey)],
    });
  }

  // children in reading order
  const children = new Map<string, string[]>();
  for (const d of docs.slice(1)) {
    const p = d.parents[0];
    if (!children.has(p)) children.set(p, []);
    children.get(p)!.push(d.id);
  }

  const existing = new Set(
    (
      await Promise.all(
        chunks(docs.map((d) => d.id), 2000).map((ids) =>
          db.entity.findMany({ where: { id: { in: ids } }, select: { id: true } }),
        ),
      )
    )
      .flat()
      .map((e) => e.id),
  );
  let created = 0;
  let updated = 0;
  progress(`${corpus}: writing ${docs.length} entities (${missingText} verses without text)`);
  for (const part of chunks(docs, 500)) {
    const fresh = part.filter((d) => !existing.has(d.id));
    if (fresh.length) {
      await db.entity.createMany({
        data: fresh.map((d) => ({
          id: d.id,
          type: d.type,
          order: d.order,
          text: d.text,
          meaning: d.meaning,
          attributes: d.attributes,
          parents: d.parents,
          children: children.get(d.id) ?? [],
          notes: "",
        })),
      });
      created += fresh.length;
    }
    // re-import: refresh what the pack owns, keep bookmarks, notes, audio and annotations
    for (const group of chunks(part.filter((d) => existing.has(d.id)), 50)) {
      await Promise.all(
        group.map((d) =>
          db.entity.update({
            where: { id: d.id },
            data: {
              type: d.type,
              order: d.order,
              text: d.text,
              meaning: d.meaning,
              attributes: d.attributes,
              parents: d.parents,
              children: children.get(d.id) ?? [],
            },
          }),
        ),
      );
      updated += group.length;
    }
  }
  if (options.textParentId) {
    const parent = await db.entity.findUnique({ where: { id: options.textParentId }, select: { children: true } });
    if (!parent) throw new Error("The chosen parent entity does not exist");
    if (!parent.children.includes(rootId)) {
      await db.entity.update({ where: { id: options.textParentId }, data: { children: { push: rootId } } });
    }
  }
  // remember every address
  const have = new Set(
    (await db.visvarupaLocus.findMany({ where: { corpus, method: "text" }, select: { locus: true } })).map((l) => l.locus),
  );
  const newLoci = docs.filter((d) => !have.has(d.locus));
  for (const part of chunks(newLoci, 1000)) {
    await db.visvarupaLocus.createMany({
      data: part.map((d) => ({ locus: d.locus, corpus, pack: m.id, entityId: d.id, method: "text" })),
    });
  }
  return { corpus, created, updated, rootId };
}

/* ------------------------------------------------------------------ */
/* Loci → entities                                                     */
/* ------------------------------------------------------------------ */

type Target = { entityId: string; parentId: string | null; type: string; order: number };

async function resolveLoci(
  prepared: Prepared,
  wanted: Map<string, string | null>,
  packId: string,
  progress: Progress,
): Promise<{ targets: Map<string, Target>; unmatched: Record<string, number> }> {
  const unmatched: Record<string, number> = {};
  const miss = (locus: string) => {
    const c = parseLocus(locus)?.corpus ?? "?";
    unmatched[c] = (unmatched[c] ?? 0) + 1;
  };
  const entityOf = new Map<string, string>();

  // 1. addresses already recorded (built texts, earlier imports)
  for (const part of chunks([...wanted.keys()], 2000)) {
    for (const l of await db.visvarupaLocus.findMany({ where: { locus: { in: part } }, select: { locus: true, entityId: true } }))
      entityOf.set(l.locus, l.entityId);
  }

  // 2. Sahitya verses, through the checked resolvers
  const byWork = new Map<string, Map<string, string[]>>(); // work → sahitya key → loci
  for (const [locus, quote] of wanted) {
    if (entityOf.has(locus)) continue;
    const corpus = parseLocus(locus)?.corpus ?? "";
    const resolver = prepared.resolvers.get(corpus);
    const r = resolver?.resolve(locus, quote);
    if (!resolver || !r) continue;
    const work = resolver.report.work;
    if (!byWork.has(work)) byWork.set(work, new Map());
    const keys = byWork.get(work)!;
    if (!keys.has(r.key)) keys.set(r.key, []);
    keys.get(r.key)!.push(locus);
  }
  const fresh: { locus: string; entityId: string }[] = [];
  for (const [work, keys] of byWork) {
    progress(`matching ${keys.size} verses of ${work}`);
    for (const part of chunks([...keys.keys()], 2000)) {
      const rows = await db.sahityaRawRecord.findMany({
        where: { work, key: { in: part }, removed: false, entityId: { not: null } },
        select: { key: true, entityId: true },
      });
      for (const row of rows) {
        for (const locus of keys.get(row.key) ?? []) {
          entityOf.set(locus, row.entityId!);
          fresh.push({ locus, entityId: row.entityId! });
        }
      }
    }
  }
  for (const part of chunks(fresh, 1000)) {
    await db.visvarupaLocus.createMany({
      data: part.map((f) => ({
        locus: f.locus,
        corpus: parseLocus(f.locus)!.corpus,
        pack: packId,
        entityId: f.entityId,
        method: "sahitya",
      })),
    });
  }

  // 3. where each entity sits
  const targets = new Map<string, Target>();
  const ids = [...new Set(entityOf.values())];
  const info = new Map<string, Target>();
  for (const part of chunks(ids, 2000)) {
    for (const e of await db.entity.findMany({ where: { id: { in: part } }, select: { id: true, parents: true, type: true, order: true } }))
      info.set(e.id, { entityId: e.id, parentId: e.parents[0] ?? null, type: e.type, order: e.order });
  }
  for (const locus of wanted.keys()) {
    const id = entityOf.get(locus);
    const t = id ? info.get(id) : undefined;
    if (t) targets.set(locus, t);
    else miss(locus);
  }
  return { targets, unmatched };
}

/* ------------------------------------------------------------------ */
/* Import                                                              */
/* ------------------------------------------------------------------ */

export async function importPack(options: ImportOptions, progress: Progress = () => {}): Promise<ImportResult> {
  const started = Date.now();
  progress(`reading ${options.pack}`);
  const prepared = await prepareImport(options);
  const { plan } = prepared;
  const opts = plan.options;
  const source = plan.source;
  const m = readManifest(opts.pack)!;
  const result: ImportResult = {
    plan,
    text: [],
    concepts: { created: 0, updated: 0, released: 0 },
    mentions: { verses: 0, written: 0, unmatched: 0 },
    relations: { written: 0, unmatched: 0, removed: 0 },
    unmatchedLoci: {},
    ms: 0,
  };
  await db.visvarupaPack.upsert({
    where: { slug: opts.pack },
    create: { slug: opts.pack, packId: m.id, title: titleOf(m), options: opts as Prisma.InputJsonValue },
    update: { options: opts as Prisma.InputJsonValue, lastError: null },
  });

  try {
    // ── text
    if (opts.stages.text) {
      for (const corpus of opts.textCorpora ?? []) {
        if (plan.text.find((t) => t.corpus === corpus)?.sahityaWork) continue; // already in the library
        result.text.push(await buildText(prepared, corpus, opts, progress));
      }
    }

    // ── concepts
    const touched = new Set<string>();
    if (opts.stages.concepts) {
      progress(`writing ${prepared.concepts.length} concepts`);
      const existing = new Map<string, { key: string; sources: string[]; aliases: string[]; description: string; original: string | null; en: string | null; class: string | null }>();
      for (const part of chunks(prepared.concepts.map((c) => c.key), 1000)) {
        for (const c of await db.ragConcept.findMany({
          where: { key: { in: part } },
          select: { key: true, sources: true, aliases: true, description: true, original: true, en: true, class: true },
        }))
          existing.set(c.key, c);
      }
      const fresh = prepared.concepts.filter((c) => !existing.has(c.key));
      for (const part of chunks(fresh, 500)) {
        await db.ragConcept.createMany({
          data: part.map((c) => ({
            key: c.key,
            kind: c.kind,
            label: c.label,
            original: c.original,
            description: c.description,
            aliases: c.aliases,
            en: c.en,
            class: c.class,
            sources: [source],
            props: c.props as Prisma.InputJsonValue,
            count: 0,
          })),
        });
      }
      result.concepts.created = fresh.length;
      // a concept the model (or another pack) found first keeps its words; gaps are filled
      for (const group of chunks(prepared.concepts.filter((c) => existing.has(c.key)), 50)) {
        await Promise.all(
          group.map((c) => {
            const e = existing.get(c.key)!;
            return db.ragConcept.update({
              where: { key: c.key },
              data: {
                sources: [...new Set([...e.sources, source])],
                aliases: [...new Set([...e.aliases, ...c.aliases])].slice(0, 40),
                description: e.description || c.description,
                original: e.original || c.original,
                en: e.en ?? c.en,
                class: e.class ?? c.class,
                props: c.props as Prisma.InputJsonValue,
              },
            });
          }),
        );
        result.concepts.updated += group.length;
      }
      for (const c of prepared.concepts) touched.add(c.key);
      // concepts this pack brought in before but no longer has
      const keys = new Set(prepared.concepts.map((c) => c.key));
      const stale = (await db.ragConcept.findMany({ where: { sources: { has: source } }, select: { key: true, sources: true } })).filter(
        (c) => !keys.has(c.key),
      );
      for (const c of stale) {
        await db.ragConcept.update({ where: { key: c.key }, data: { sources: c.sources.filter((s) => s !== source) } });
        touched.add(c.key);
      }
      result.concepts.released = stale.length;
    }

    // ── loci → entities (after text, so built verses are found)
    const wanted = new Map<string, string | null>();
    const want = (locus: string, quote: string | null) => {
      if (!wanted.has(locus) || (!wanted.get(locus) && quote)) wanted.set(locus, quote);
    };
    if (opts.stages.mentions) for (const x of prepared.mentions) want(x.locus, x.quote);
    if (opts.stages.relations) for (const r of prepared.relations) for (const p of r.prov) want(p.locus, p.quote);
    const { targets, unmatched } = await resolveLoci(prepared, wanted, m.id, progress);
    result.unmatchedLoci = unmatched;

    // ── mentions
    if (opts.stages.mentions) {
      const perEntity = new Map<string, { target: Target; list: Prisma.TypeRagMentionCreateInput[] }>();
      for (const x of prepared.mentions) {
        const t = targets.get(x.locus);
        if (!t) {
          result.mentions.unmatched++;
          continue;
        }
        if (!perEntity.has(t.entityId)) perEntity.set(t.entityId, { target: t, list: [] });
        const list = perEntity.get(t.entityId)!.list;
        if (list.some((y) => y.key === x.key && y.pred === x.pred)) continue;
        list.push({ key: x.key, rel: x.rel, why: x.why, src: source, pred: x.pred, locus: x.locus, quote: x.quote });
      }
      progress(`writing mentions on ${perEntity.size} verses`);
      const ids = [...perEntity.keys()];
      // verses that had this pack's mentions before but have none now
      const before = await db.ragChunk.findMany({ where: { mentions: { some: { src: source } } }, select: { entityId: true } });
      for (const b of before) if (!perEntity.has(b.entityId)) ids.push(b.entityId);
      for (const part of chunks(ids, 500)) {
        const chunksNow = new Map(
          (await db.ragChunk.findMany({ where: { entityId: { in: part } }, select: { entityId: true, mentions: true } })).map((c) => [
            c.entityId,
            c.mentions,
          ]),
        );
        const creates = part.filter((id) => !chunksNow.has(id) && perEntity.has(id));
        if (creates.length) {
          await db.ragChunk.createMany({
            data: creates.map((id) => {
              const { target, list } = perEntity.get(id)!;
              return { entityId: id, parentId: target.parentId, type: target.type, order: target.order, mentions: list };
            }),
          });
        }
        await Promise.all(
          part
            .filter((id) => chunksNow.has(id))
            .map((id) => {
              const keep = chunksNow.get(id)!.filter((x) => x.src !== source);
              const mine = perEntity.get(id)?.list ?? [];
              for (const x of chunksNow.get(id)!) touched.add(x.key);
              return db.ragChunk.update({ where: { entityId: id }, data: { mentions: [...keep, ...mine] } });
            }),
        );
        result.mentions.written += part.reduce((n, id) => n + (perEntity.get(id)?.list.length ?? 0), 0);
      }
      result.mentions.verses = perEntity.size;
    }

    // ── relations
    if (opts.stages.relations) {
      const removed = await db.ragRelation.deleteMany({ where: { source } });
      result.relations.removed = removed.count;
      const rows: Prisma.RagRelationCreateManyInput[] = [];
      for (const r of prepared.relations) {
        const grounded = r.prov.find((p) => targets.has(p.locus));
        if (!grounded) {
          result.relations.unmatched++;
          continue;
        }
        const t = targets.get(grounded.locus)!;
        rows.push({
          from: r.from,
          to: r.to,
          label: r.label,
          why: r.why ?? "",
          entityId: t.entityId,
          parentId: t.parentId,
          pred: r.pred,
          family: r.family,
          basis: r.basis,
          conf: r.conf,
          status: r.status,
          layer: r.layer,
          quote: grounded.quote ?? r.quote,
          loci: r.prov.map((p) => p.locus),
          source,
        });
        touched.add(r.from);
        touched.add(r.to);
      }
      progress(`writing ${rows.length} relations`);
      for (const part of chunks(rows, 1000)) await db.ragRelation.createMany({ data: part });
      result.relations.written = rows.length;
    }

    progress("recounting concepts");
    if (touched.size) await recountConcepts([...touched]);
    bumpRagEpoch();
    result.ms = Date.now() - started;
    await db.visvarupaPack.update({
      where: { slug: opts.pack },
      data: {
        revision: visvarupaRevision(),
        importedAt: new Date(),
        result: { ...result, plan: undefined } as unknown as Prisma.InputJsonValue,
        rootEntityId: result.text[0]?.rootId ?? undefined,
        lastError: null,
      },
    });
    return result;
  } catch (error) {
    await db.visvarupaPack
      .update({ where: { slug: opts.pack }, data: { lastError: error instanceof Error ? error.message : String(error) } })
      .catch(() => undefined);
    throw error;
  }
}

/**
 * Takes a pack's graph out again: its relations, its mentions and its claim
 * on concepts (concepts nothing else holds are dropped by the recount).
 * Entities built from its text are left, since they may carry your notes.
 */
export async function removePackGraph(slug: string): Promise<{ relations: number; verses: number; concepts: number }> {
  const m = readManifest(slug);
  if (!m) throw new Error(`No pack "${slug}"`);
  const source = `visvarupa:${m.id}`;
  const relations = await db.ragRelation.deleteMany({ where: { source } });
  const chunksWith = await db.ragChunk.findMany({ where: { mentions: { some: { src: source } } }, select: { entityId: true, mentions: true } });
  const touched = new Set<string>();
  for (const group of chunks(chunksWith, 50)) {
    await Promise.all(
      group.map((c) => {
        for (const x of c.mentions) if (x.src === source) touched.add(x.key);
        return db.ragChunk.update({ where: { entityId: c.entityId }, data: { mentions: c.mentions.filter((x) => x.src !== source) } });
      }),
    );
  }
  const concepts = await db.ragConcept.findMany({ where: { sources: { has: source } }, select: { key: true, sources: true } });
  for (const c of concepts) {
    touched.add(c.key);
    await db.ragConcept.update({ where: { key: c.key }, data: { sources: c.sources.filter((s) => s !== source) } });
  }
  await db.visvarupaLocus.deleteMany({ where: { pack: m.id, method: "sahitya" } });
  if (touched.size) await recountConcepts([...touched]);
  bumpRagEpoch();
  await db.visvarupaPack.updateMany({ where: { slug }, data: { importedAt: null } });
  return { relations: relations.count, verses: chunksWith.length, concepts: concepts.length };
}

/** Import state of every pack that has been imported or planned. */
export async function packStates() {
  return db.visvarupaPack.findMany({
    select: { slug: true, packId: true, importedAt: true, revision: true, result: true, lastError: true, rootEntityId: true, options: true },
  });
}
