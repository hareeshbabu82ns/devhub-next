import Link from "next/link";
import { auth } from "@/lib/auth";
import { canonOverview } from "@/lib/visvarupa/canon";
import { dataFilesState } from "@/lib/visvarupa/data-files";
import { CanonArt } from "@/components/features/canon/CanonArt";
import CanonDataPanel from "@/components/features/canon/CanonDataPanel";
import { Atlas } from "@/components/features/canon/Atlas";
import { Eyebrow, KindDot, OrnamentRule, entityHref } from "@/components/features/canon/bits";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const fmt = (n: number) => n.toLocaleString("en-US");

export default async function CanonHome() {
  const o = await canonOverview();
  const isAdmin = (await auth())?.user?.role === "ADMIN";
  if (!o.available) {
    return (
      <div className="cn-panel mx-auto max-w-xl p-8 text-center">
        <Eyebrow>Viśvarūpa · विश्वरूप</Eyebrow>
        <h1 className="cn-display mb-3 mt-2 text-4xl">The Canon</h1>
        <CanonDataPanel state={dataFilesState()} isAdmin={isAdmin} />
      </div>
    );
  }
  return (
    <div>
      {/* hero */}
      <section className="cn-stage relative overflow-hidden rounded-[2px]">
        <CanonArt eager slot="hero" alt="An armillary sphere of gilt rings with constellations on either side" className="block aspect-[21/9] w-full object-cover opacity-90" />
        <div className="absolute inset-0 flex flex-col items-center justify-end bg-gradient-to-t from-[#0b0a08] via-[#0b0a08]/50 to-transparent px-6 pb-8 text-center">
          <Eyebrow>Viśvarūpa · विश्वरूप</Eyebrow>
          {o.epigraph ? (
            <figure className="cn-rise mt-4 max-w-3xl">
              <blockquote className="cn-deva text-[clamp(18px,2.4vw,28px)] leading-relaxed">{o.epigraph.dev}</blockquote>
              <p className="cn-iast mt-2 text-sm">{o.epigraph.sa}</p>
              <figcaption className="mt-3 text-[15px]" style={{ color: "var(--cn-text-2)" }}>
                {o.epigraph.en}{" "}
                <Link href={`/universe/canon/${o.epigraph.pack}/read/bg/11#bg%3A11.13`} className="cn-locus">
                  {o.epigraph.locus}
                </Link>
              </figcaption>
            </figure>
          ) : null}
        </div>
      </section>

      <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-[2px] border sm:grid-cols-3 lg:grid-cols-6" style={{ borderColor: "var(--cn-line-2)", background: "var(--cn-line-2)" }}>
        {[
          ["Sacred texts", o.totals.packs],
          ["Verses indexed", o.totals.verses],
          ["Entities", o.totals.nodes],
          ["Cited connections", o.totals.edges],
          ["Cross-text hubs", o.totals.hubs],
          ["Textual links", o.totals.textual],
        ].map(([label, n]) => (
          <div key={label as string} className="px-4 py-4 text-center" style={{ background: "var(--cn-surface)" }}>
            <div className="cn-display text-3xl tabular-nums">{fmt(n as number)}</div>
            <div className="cn-eyebrow mt-1" style={{ color: "var(--cn-text-3)" }}>
              {label}
            </div>
          </div>
        ))}
      </div>

      <OrnamentRule />

      {/* shelf */}
      <section>
        <Eyebrow>The shelf</Eyebrow>
        <h2 className="cn-display mt-1 text-4xl">Each text, a bookplate</h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {o.packs.map((p, i) => (
            <Link key={p.slug} href={`/universe/canon/${p.slug}`} className="cn-plate cn-rise block" style={{ animationDelay: `${i * 60}ms` }}>
              <CanonArt slot="plate" name={p.slug} alt={`${p.title} bookplate`} className="cn-plate-art" />
              <div className="p-5">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="cn-display text-2xl">{p.title}</h3>
                  <span className="cn-deva text-lg" style={{ color: p.accent ?? "var(--cn-gilt)" }}>
                    {p.titleSa}
                  </span>
                </div>
                {p.thesis ? <p className="mt-2 text-[15px] italic" style={{ color: "var(--cn-text-2)" }}>{p.thesis}</p> : null}
                <div className="cn-mono cn-muted mt-3 flex flex-wrap gap-x-3">
                  <span>{fmt(p.verses)} verses</span>
                  <span>{fmt(p.nodes)} entities</span>
                  <span>{fmt(p.edges)} links</span>
                </div>
                {p.featured.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2 text-sm">
                    {p.featured.map((f) => (
                      <span key={f.id} className="cn-chip">
                        <KindDot kind={f.kind} /> {f.label}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      </section>

      <OrnamentRule glyph="॥" />

      {/* atlas */}
      <section>
        <Eyebrow>The unified atlas</Eyebrow>
        <h2 className="cn-display mt-1 text-4xl">What the texts share</h2>
        <p className="mt-2 max-w-3xl" style={{ color: "var(--cn-text-2)" }}>
          The {fmt(o.hubs.length)} most widely shared ideas, figures and places. Each sits on the side of the texts that name it, and
          threads run to every one of them. Hover a text or a dot.
        </p>
        <div className="mt-6">
          <Atlas packs={o.packs} hubs={o.hubs} />
        </div>
        <div className="mt-4 flex flex-wrap gap-2 text-sm">
          {o.packs.flatMap((p) =>
            p.featured.slice(0, 1).map((f) => (
              <Link key={f.id} href={entityHref(p.slug, f.id)} className="cn-chip">
                <KindDot kind={f.kind} /> {f.label} <span className="cn-muted">· {p.title}</span>
              </Link>
            )),
          )}
        </div>
      </section>

      {isAdmin && (
        <section className="mt-12">
          <CanonDataPanel state={dataFilesState()} isAdmin />
        </section>
      )}
    </div>
  );
}
