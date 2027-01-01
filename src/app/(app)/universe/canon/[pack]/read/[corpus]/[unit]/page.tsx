import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { canonRead, packOfCorpus } from "@/lib/visvarupa/canon";
import { listPackSlugs } from "@/lib/visvarupa/reader";
import { CanonArt } from "@/components/features/canon/CanonArt";
import { Eyebrow, VerseCard } from "@/components/features/canon/bits";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function CanonReader({ params }: { params: Promise<{ pack: string; corpus: string; unit: string }> }) {
  const { pack, corpus, unit } = await params;
  if (!listPackSlugs().includes(pack)) notFound();
  const unitPath = decodeURIComponent(unit);
  const r = await canonRead(pack, corpus, unitPath).catch(() => null);
  if (!r) notFound();
  const corpusPack = Object.fromEntries(packOfCorpus());

  // Bridge to the Library when this Canon unit has been imported into MongoDB
  const sampleLoci = r.verses.slice(0, 12).map((v) => v.locus);
  const mappedFirst = sampleLoci.length
    ? await db.visvarupaLocus
        .findFirst({
          where: { locus: { in: sampleLoci } },
          select: { entityId: true },
        })
        .catch(() => null)
    : null;
  const libraryReadHref = mappedFirst
    ? `/entities/${mappedFirst.entityId}/read`
    : null;
  const nav = (path: string | null, label: string) =>
    path ? (
      <Link href={`/universe/canon/${pack}/read/${corpus}/${encodeURIComponent(path)}`} className="cn-chip">
        {label} <span className="cn-mono">{path}</span>
      </Link>
    ) : (
      <span />
    );
  const withText = r.verses.filter((v) => v.dev || v.sa).length;

  return (
    <div>
      <header className="cn-stage relative overflow-hidden rounded-[2px]">
        <CanonArt eager slot="frame" alt="" className="block aspect-[16/5] w-full object-cover opacity-80" />
        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <Link href={`/universe/canon/${pack}`} className="cn-eyebrow hover:underline">
            {r.pack.title} <span className="cn-deva normal-case tracking-normal">{r.pack.titleSa}</span>
          </Link>
          <h1 className="cn-display mt-2 text-4xl md:text-5xl">{r.unit.name || `${r.unit.book ?? corpus} ${r.unit.path}`}</h1>
          <div className="cn-mono mt-2" style={{ color: "var(--cn-text-3)" }}>
            {r.unit.book ? `${r.unit.book} · ` : ""}
            {corpus}:{r.unit.path} · {r.verses.length} verses
          </div>
        </div>
      </header>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
        {nav(r.prev, "←")}
        {libraryReadHref ? (
          <Link href={libraryReadHref} className="cn-chip" style={{ borderColor: "var(--cn-gilt-line)", color: "var(--cn-gilt)" }}>
            Open in Library Reader &amp; Audio →
          </Link>
        ) : (
          <Link href={`/scraper?section=visvarupa`} className="cn-chip">
            Import pack for Reader, Audio &amp; AI →
          </Link>
        )}
        {nav(r.next, "→")}
      </div>

      {r.chapterEnglish && (
        <details className="cn-panel mt-6 px-5 py-4">
          <summary className="cursor-pointer">
            <Eyebrow>Chapter in English · {r.chapterEnglish.src.replace(/^src:/, "")}</Eyebrow>
          </summary>
          <div className="mt-3 whitespace-pre-line text-[16px] leading-relaxed" style={{ color: "var(--cn-text-2)" }}>
            {r.chapterEnglish.text}
          </div>
        </details>
      )}
      {withText === 0 && (
        <p className="cn-muted mt-6 text-sm">
          The Sanskrit of this chapter is not in the pack, and no checked Sahitya text was found for it. The connections below are still
          shown by verse address.
        </p>
      )}

      <div className="mt-4">
        {r.verses.map((v) => (
          <VerseCard key={v.locus} v={v} pack={pack} corpusPack={corpusPack} />
        ))}
      </div>

      <div className="mt-6 flex items-center justify-between gap-3 text-sm">
        {nav(r.prev, "←")}
        {nav(r.next, "→")}
      </div>
    </div>
  );
}
