import Link from "next/link";
import type { ReactNode } from "react";
import { VV_KIND_COLOR, FAMILY_COLOR, parseLocus } from "@/lib/visvarupa/ontology";
import type { CanonNodeRef, CanonRelation, CanonVerse } from "@/lib/visvarupa/canon";

/** Shared pieces of the Canon pages. Server-safe: no hooks. */

export const CANON_ROOT = "/universe/canon";

export const entityHref = (pack: string, id: string) => `${CANON_ROOT}/${pack}/entity/${encodeURIComponent(id)}`;

/** Reader link for a verse address; `corpusPack` says which pack reads which corpus. */
export function locusHref(locus: string, corpusPack: Record<string, string>) {
  const pl = parseLocus(locus);
  if (!pl) return null;
  const pack = corpusPack[pl.corpus];
  if (!pack) return null;
  return `${CANON_ROOT}/${pack}/read/${pl.corpus}/${encodeURIComponent(pl.path || pl.ref)}#${encodeURIComponent(locus)}`;
}

export const kindColor = (kind: string) => VV_KIND_COLOR[kind] ?? "#9a927f";

export function KindDot({ kind }: { kind: string }) {
  return <span className="cn-dot" style={{ background: kindColor(kind) }} aria-hidden />;
}

export function EntityChip({ node, pack, small }: { node: CanonNodeRef; pack: string; small?: boolean }) {
  return (
    <Link href={entityHref(pack, node.id)} className="cn-chip" style={small ? { fontSize: 12 } : undefined} title={`${node.kind}${node.sa ? ` · ${node.sa}` : ""}`}>
      <KindDot kind={node.kind} />
      {node.label}
    </Link>
  );
}

export function LocusBadge({ locus, corpusPack }: { locus: string; corpusPack: Record<string, string> }) {
  const href = locusHref(locus, corpusPack);
  return href ? (
    <Link href={href} className="cn-locus">
      {locus}
    </Link>
  ) : (
    <span className="cn-locus" title="no reader for this text">
      {locus}
    </span>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <div className="cn-eyebrow">{children}</div>;
}

export function OrnamentRule({ glyph = "✦" }: { glyph?: string }) {
  return (
    <div className="cn-rule-orn my-8" aria-hidden>
      <span className="text-xs">{glyph}</span>
    </div>
  );
}

export function Attribution() {
  return (
    <p className="cn-muted mt-16 border-t pt-6 text-xs leading-relaxed" style={{ borderColor: "var(--cn-line)" }}>
      Graph, verse addresses and study renderings from{" "}
      <a className="underline decoration-dotted" href="https://github.com/HimanshuMohanty-Git24/visvarupa" target="_blank" rel="noreferrer">
        Viśvarūpa
      </a>{" "}
      (CC BY 4.0), read from the local clone in <span className="cn-mono">data/visvarupa</span>. Source texts and translations keep
      their own licences, listed on each text&apos;s page. Mahābhārata verses are shown from this library&apos;s Sanskrit Sahitya data
      where the numbering has been checked.
    </p>
  );
}

/** One relation as a sentence: subject —predicate→ object, with its verse, quote and why. */
export function RelationLine({
  r,
  pack,
  self,
  corpusPack,
}: {
  r: CanonRelation & { subject?: CanonNodeRef };
  pack: string;
  self?: CanonNodeRef;
  corpusPack: Record<string, string>;
}) {
  const other = "locus" in r.other ? <LocusBadge locus={r.other.locus} corpusPack={corpusPack} /> : <EntityChip node={r.other} pack={pack} small />;
  const me = r.subject ? <EntityChip node={r.subject} pack={pack} small /> : self ? <span className="font-medium">{self.label}</span> : <span className="cn-muted">this verse</span>;
  const causal = r.family === "causal" || r.family === "karma";
  return (
    <div className="py-1.5">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {r.outgoing ? me : other}
        <span className={causal ? "cn-pred cn-pred-causal" : "cn-pred"} style={{ borderBottom: `1px dotted ${FAMILY_COLOR[r.family]}` }} title={`${r.pred} · ${r.basis}${r.conf != null ? ` · conf ${r.conf}` : ""}${r.status ? ` · ${r.status}` : ""}`}>
          {r.label}
        </span>
        {r.outgoing ? other : me}
        {r.loci.slice(0, 2).map((l) => (
          <LocusBadge key={l} locus={l} corpusPack={corpusPack} />
        ))}
        {r.status === "review" ? <span className="cn-mono cn-muted">review</span> : null}
      </div>
      {(r.quote || r.why) && (
        <div className="mt-0.5 pl-1 text-[13.5px] leading-snug">
          {r.quote ? <span className="cn-quote">{r.quote}</span> : null}
          {r.quote && r.why ? <span className="cn-muted"> · </span> : null}
          {r.why ? <span className="cn-muted">{r.why}</span> : null}
        </div>
      )}
    </div>
  );
}

/** A verse as Viśvarūpa sets it: address, Devanāgarī, IAST, English, who speaks, and what it names. */
export function VerseCard({ v, pack, corpusPack }: { v: CanonVerse; pack: string; corpusPack: Record<string, string> }) {
  const nodes = v.relations.filter((r) => !("locus" in r.other) && !(r as { subject?: unknown }).subject);
  const grounded = v.relations.filter((r) => (r as { subject?: unknown }).subject);
  const intertext = v.relations.filter((r) => "locus" in r.other);
  return (
    <article id={v.locus} className="cn-verse grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0">
        <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="cn-locus">{v.locus}</span>
          {v.speaker ? (
            <span className="cn-muted flex items-center gap-1.5">
              <EntityChip node={v.speaker} pack={pack} small />
              {v.addressee ? (
                <>
                  <span className="cn-pred">to</span>
                  <EntityChip node={v.addressee} pack={pack} small />
                </>
              ) : null}
            </span>
          ) : null}
          {v.meter ? <span className="cn-mono cn-muted">{v.meter}</span> : null}
          {v.textFrom === "sahitya" ? <span className="cn-mono cn-muted" title="text from Sanskrit Sahitya, numbering checked">sahitya text</span> : null}
        </div>
        {v.dev ? <div className="cn-deva cn-verse-dev">{v.dev.replace(/ ([।॥|]+) ?/g, " $1\n").trim()}</div> : null}
        {v.sa ? <div className="cn-iast cn-verse-iast">{v.sa.replace(/ \| /g, " |\n")}</div> : null}
        {v.en ? (
          <p className="cn-verse-en">
            {v.en}
            {v.enSource ? <span className="cn-mono cn-muted"> — {v.enSource.replace(/^src:/, "")}</span> : null}
          </p>
        ) : null}
      </div>
      {(nodes.length > 0 || grounded.length > 0 || intertext.length > 0) && (
        <aside className="text-sm">
          {nodes.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {dedupe(nodes).map((r) => (
                <span key={`${r.pred}:${"id" in r.other ? r.other.id : ""}`} title={`${r.label}${r.why ? `: ${r.why}` : ""}`}>
                  <EntityChip node={r.other as CanonNodeRef} pack={pack} small />
                </span>
              ))}
            </div>
          )}
          {grounded.length > 0 && (
            <div className="mt-3 border-l pl-3" style={{ borderColor: "var(--cn-vermilion)" }}>
              {grounded.slice(0, 6).map((r, i) => (
                <RelationLine key={i} r={r} pack={pack} corpusPack={corpusPack} />
              ))}
            </div>
          )}
          {intertext.length > 0 && (
            <div className="mt-3">
              {intertext.slice(0, 4).map((r, i) => (
                <RelationLine key={i} r={r} pack={pack} corpusPack={corpusPack} />
              ))}
            </div>
          )}
        </aside>
      )}
    </article>
  );
}

function dedupe(list: CanonRelation[]) {
  const seen = new Set<string>();
  return list.filter((r) => {
    const id = "id" in r.other ? r.other.id : "";
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}
