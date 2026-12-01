import Link from "next/link";
import { notFound } from "next/navigation";
import { canonChains, packOfCorpus } from "@/lib/visvarupa/canon";
import { listPackSlugs } from "@/lib/visvarupa/reader";
import { CanonArt } from "@/components/features/canon/CanonArt";
import { EntityChip, LocusBadge } from "@/components/features/canon/bits";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Karma chains (cause → effect across chapters) and curated paths (ladders of states), drawn as threads. */
export default async function CanonChainsPage({ params }: { params: Promise<{ pack: string }> }) {
  const { pack } = await params;
  if (!listPackSlugs().includes(pack)) notFound();
  const { pack: p, chains } = await canonChains(pack);
  const corpusPack = Object.fromEntries(packOfCorpus());

  return (
    <div>
      <header className="cn-stage relative overflow-hidden rounded-[2px]">
        <CanonArt eager slot="banner" name="karma-chains" alt="A dharma wheel unspooling into threads of cause and effect" className="block aspect-[2/1] max-h-[360px] w-full object-cover" />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0b0a08] to-transparent px-6 pb-6 pt-16">
          <Link href={`/universe/canon/${pack}`} className="cn-eyebrow hover:underline">
            {p.title}
          </Link>
          <h1 className="cn-display mt-1 text-5xl">Karma chains</h1>
          <p className="mt-1 max-w-2xl" style={{ color: "var(--cn-text-2)" }}>
            How one deed leads to the next, each link standing on a verse. Vermilion links are stated in the text; slate ones are implied.
          </p>
        </div>
      </header>

      <div className="mt-8 space-y-6">
        {chains.map((c) => (
          <details key={c.id} className="cn-panel px-5 py-4" open={chains.length <= 4}>
            <summary className="cursor-pointer">
              <span className="cn-display text-2xl">{c.title}</span>
              <span className="cn-muted ml-3 text-sm">{c.summary}</span>
            </summary>
            <ol className="relative mt-4 ml-3 border-l pl-6" style={{ borderColor: "var(--cn-gilt-line)" }}>
              {c.links.map((l, i) => (
                <li key={i} className="relative pb-4">
                  <span
                    className="absolute -left-[31px] top-1.5 size-2.5 rounded-full"
                    style={{ background: l.causal === "implied" ? "var(--cn-slate)" : "var(--cn-vermilion)" }}
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    {i === 0 && <EntityChip node={l.from} pack={pack} small />}
                    <span className="cn-pred cn-pred-causal">{l.label}</span>
                    <EntityChip node={l.to} pack={pack} small />
                    {l.locus ? <LocusBadge locus={l.locus} corpusPack={corpusPack} /> : null}
                  </div>
                  {l.quote ? <div className="cn-quote mt-1 text-[13.5px]">{l.quote}</div> : null}
                </li>
              ))}
            </ol>
          </details>
        ))}
        {chains.length === 0 && <p className="cn-muted">This text has no karma chains or paths.</p>}
      </div>
    </div>
  );
}
