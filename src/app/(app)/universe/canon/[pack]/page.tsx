import Link from "next/link";
import { notFound } from "next/navigation";
import { canonPack } from "@/lib/visvarupa/canon";
import { listPackSlugs } from "@/lib/visvarupa/reader";
import { VV_KIND_LABEL } from "@/lib/visvarupa/ontology";
import { CanonArt } from "@/components/features/canon/CanonArt";
import { EntityChip, Eyebrow, KindDot, OrnamentRule } from "@/components/features/canon/bits";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const fmt = (n: number) => n.toLocaleString("en-US");

export default async function CanonPackPage({ params }: { params: Promise<{ pack: string }> }) {
  const { pack } = await params;
  if (!listPackSlugs().includes(pack)) notFound();
  const p = await canonPack(pack);

  return (
    <div>
      <section className="grid items-end gap-8 lg:grid-cols-[1.1fr_1fr]">
        <div className="cn-plate">
          <CanonArt eager slot="plate" name={pack} alt={`${p.title} bookplate`} className="cn-plate-art" />
        </div>
        <div className="cn-rise">
          <Eyebrow>{p.packId}</Eyebrow>
          <h1 className="cn-display mt-2 text-5xl md:text-6xl">{p.title}</h1>
          <div className="cn-deva mt-1 text-3xl" style={{ color: p.accent ?? "var(--cn-gilt)" }}>
            {p.titleSa}
          </div>
          {p.thesis ? <p className="mt-4 text-lg italic" style={{ color: "var(--cn-text-2)" }}>{p.thesis}</p> : null}
          <div className="mt-5 flex flex-wrap gap-2 text-sm">
            {Object.entries(p.kinds)
              .sort((a, b) => b[1] - a[1])
              .map(([k, n]) => (
                <span key={k} className="cn-chip">
                  <KindDot kind={k} /> {VV_KIND_LABEL[k] ?? k} <span className="cn-muted">{fmt(n)}</span>
                </span>
              ))}
          </div>
          {(p.chains > 0 || p.paths > 0) && (
            <Link href={`/universe/canon/${pack}/chains`} className="cn-chip mt-4 inline-flex" style={{ borderColor: "var(--cn-vermilion)" }}>
              <span className="cn-dot" style={{ background: "var(--cn-vermilion)" }} />
              {p.chains > 0 ? `${fmt(p.chains)} karma chains` : ""}
              {p.chains > 0 && p.paths > 0 ? " · " : ""}
              {p.paths > 0 ? `${p.paths} paths` : ""} →
            </Link>
          )}
        </div>
      </section>

      <OrnamentRule />

      <section className="grid gap-10 lg:grid-cols-[1fr_340px]">
        <div>
          <Eyebrow>Read</Eyebrow>
          {p.corpora.map((c) => {
            const groups = new Map<string, typeof c.units>();
            for (const u of c.units) {
              const g = u.book ?? (c.units.length > 40 ? `${c.levels[0]} ${u.path.split(".")[0]}` : "");
              if (!groups.has(g)) groups.set(g, []);
              groups.get(g)!.push(u);
            }
            return (
              <div key={c.id} className="mt-3">
                <h2 className="cn-display text-3xl">{c.title}</h2>
                <div className="cn-mono cn-muted">
                  {c.id} · {c.levels.join(" › ")} · {fmt(c.units.reduce((n, u) => n + u.verses, 0))} verses
                </div>
                <div className="mt-4 space-y-4">
                  {[...groups].map(([g, units]) => (
                    <details key={g} open={groups.size <= 3} className="cn-panel px-4 py-3">
                      <summary className="cursor-pointer">
                        <span className="cn-display text-xl">{g || "Chapters"}</span>{" "}
                        <span className="cn-muted text-sm">({units.length})</span>
                      </summary>
                      <div className="mt-3 grid gap-x-6 gap-y-1 sm:grid-cols-2 xl:grid-cols-3">
                        {units.map((u) => (
                          <Link
                            key={u.path}
                            href={`/universe/canon/${pack}/read/${c.id}/${encodeURIComponent(u.path)}`}
                            className="flex items-baseline gap-2 truncate py-0.5 text-[15px] hover:underline"
                          >
                            <span className="cn-mono cn-gilt">{u.path}</span>
                            <span className="truncate" style={{ color: "var(--cn-text-2)" }}>
                              {u.name || `${u.verses} verses`}
                            </span>
                          </Link>
                        ))}
                      </div>
                    </details>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <aside>
          <Eyebrow>Most cited</Eyebrow>
          <div className="mt-3 flex flex-wrap gap-2">
            {p.topNodes.map((n) => (
              <EntityChip key={n.id} node={n} pack={pack} />
            ))}
          </div>
          <div className="mt-8">
            <Eyebrow>Sources &amp; licences</Eyebrow>
            <p className="mt-2 text-sm" style={{ color: "var(--cn-text-2)" }}>
              Graph {p.licence.graph ?? "CC-BY-4.0"} · text {p.licence.text ?? "see below"}
            </p>
            <ul className="cn-muted mt-2 space-y-1 text-[13px]">
              {p.sources.map((s) => (
                <li key={s.title}>
                  {s.url ? (
                    <a href={s.url} target="_blank" rel="noreferrer" className="underline decoration-dotted">
                      {s.title}
                    </a>
                  ) : (
                    s.title
                  )}{" "}
                  — {s.licence}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </section>
    </div>
  );
}
