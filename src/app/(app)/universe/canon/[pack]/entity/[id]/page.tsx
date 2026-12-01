import Link from "next/link";
import { notFound } from "next/navigation";
import { canonEntity, packOfCorpus } from "@/lib/visvarupa/canon";
import { listPackSlugs } from "@/lib/visvarupa/reader";
import { FAMILY_COLOR, VV_KIND_LABEL } from "@/lib/visvarupa/ontology";
import { CanonArt } from "@/components/features/canon/CanonArt";
import { Eyebrow, LocusBadge, OrnamentRule, RelationLine, entityHref, kindColor } from "@/components/features/canon/bits";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** First akṣara of a Devanāgarī name, for the medallion placeholder. */
const akshara = (sa: string | null | undefined) => (sa ? (sa.match(/^[ऀ-ॿ][ऀ-ःऺ-ॏॕ-ॗ]*/)?.[0] ?? sa[0]) : undefined);

export default async function CanonEntityPage({ params }: { params: Promise<{ pack: string; id: string }> }) {
  const { pack, id } = await params;
  if (!listPackSlugs().includes(pack)) notFound();
  const e = await canonEntity(pack, decodeURIComponent(id)).catch(() => null);
  if (!e) notFound();
  const corpusPack = Object.fromEntries(packOfCorpus());
  const n = e.node;
  const slug = n.id.split("/").pop() ?? "";
  const self = { id: n.id, label: n.label, kind: n.kind, sa: n.sa };
  const portrait = n.kind === "person" || n.kind === "group";

  return (
    <div>
      <section className="grid items-center gap-8 md:grid-cols-[220px_1fr]">
        <div className="mx-auto w-[200px]">
          <CanonArt
            eager
            slot={portrait ? "figure" : "icon"}
            name={portrait ? slug : n.kind}
            alt={n.label}
            monogram={akshara(n.sa) ?? n.label[0]}
            className="aspect-square w-full overflow-hidden rounded-full object-cover"
          />
        </div>
        <div className="cn-rise">
          <Eyebrow>
            <span style={{ color: kindColor(n.kind) }}>{VV_KIND_LABEL[n.kind] ?? n.kind}</span> ·{" "}
            <Link href={`/universe/canon/${pack}`} className="hover:underline">
              {e.pack.title}
            </Link>
          </Eyebrow>
          <h1 className="cn-display mt-2 text-5xl md:text-6xl">{n.label}</h1>
          {n.sa ? <div className="cn-deva mt-1 text-3xl" style={{ color: e.pack.accent ?? "var(--cn-gilt)" }}>{n.sa}</div> : null}
          {n.en ? <div className="mt-1 text-lg italic" style={{ color: "var(--cn-text-2)" }}>{n.en}</div> : null}
          {n.desc ? <p className="mt-4 max-w-3xl text-[17px] leading-relaxed" style={{ color: "var(--cn-text-2)" }}>{n.desc}</p> : null}
          {e.aliases.length > 0 && (
            <p className="cn-muted mt-3 text-sm">
              Also called <span className="cn-iast">{e.aliases.join(", ")}</span>
            </p>
          )}
          <div className="cn-mono cn-muted mt-3 flex flex-wrap gap-x-3">
            <span>{n.id}</span>
            <span>basis {n.basis}</span>
            {n.status ? <span>{n.status}</span> : null}
            {n.prov?.[0]?.locus ? <LocusBadge locus={n.prov[0].locus} corpusPack={corpusPack} /> : null}
          </div>
          {e.elsewhere.some((h) => h.nodes.length) && (
            <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
              <span className="cn-eyebrow">In other texts</span>
              {e.elsewhere.flatMap((h) =>
                h.nodes.map((x) => (
                  <Link key={x.id} href={entityHref(x.pack, x.id)} className="cn-chip">
                    {h.label} <span className="cn-muted">· {x.pack.replace(/-/g, " ")}</span>
                  </Link>
                )),
              )}
            </div>
          )}
        </div>
      </section>

      <OrnamentRule />

      <section className="grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="space-y-8">
          {e.families.length === 0 && <p className="cn-muted">No relations to other entities; see the verses that name it.</p>}
          {e.families.map((f) => (
            <div key={f.family}>
              <div className="flex items-center gap-2">
                <span className="cn-dot" style={{ background: FAMILY_COLOR[f.family] }} />
                <h2 className="cn-display text-2xl">{f.label}</h2>
                <span className="cn-muted text-sm">{f.relations.length}</span>
              </div>
              <div className="mt-2 divide-y" style={{ borderColor: "var(--cn-line)" }}>
                {f.relations.slice(0, 60).map((r, i) => (
                  <RelationLine key={i} r={r} pack={pack} self={self} corpusPack={corpusPack} />
                ))}
                {f.relations.length > 60 && <p className="cn-muted py-2 text-sm">and {f.relations.length - 60} more</p>}
              </div>
            </div>
          ))}
        </div>
        <aside>
          <Eyebrow>Verses · {e.versesTotal.toLocaleString("en-US")}</Eyebrow>
          <div className="mt-3 space-y-2">
            {e.verses.map((v, i) => (
              <div key={`${v.locus}-${i}`} className="text-sm">
                <LocusBadge locus={v.locus} corpusPack={corpusPack} /> <span className="cn-pred">{v.label}</span>
                {v.quote ? <div className="cn-quote mt-0.5 pl-1 text-[13px]">{v.quote}</div> : null}
              </div>
            ))}
            {e.versesTotal > e.verses.length && <p className="cn-muted text-xs">first {e.verses.length} shown</p>}
          </div>
        </aside>
      </section>
    </div>
  );
}
