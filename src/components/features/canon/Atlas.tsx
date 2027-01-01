"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { AtlasHub, CanonPack } from "@/lib/visvarupa/canon";
import { VV_KIND_COLOR } from "@/lib/visvarupa/ontology";
import { roundTo } from "./round";

/**
 * The cross-text atlas: one plate per text on a wide ellipse, the shared
 * ideas, figures and places on inner rings, each drawn on the side of the
 * texts it joins (the circular mean of their angles). Every coordinate comes
 * from the data; nothing is simulated. Hover a text or a hub to light what it
 * touches.
 */
const W = 1400;
const H = 900;
const CX = W / 2;
const CY = H / 2;
const RX = 590;
const RY = 360;
const RING: Record<string, number> = { concept: 0.42, person: 0.62, place: 0.78 };

type Placed = AtlasHub & { x: number; y: number; angle: number };

export function Atlas({ packs, hubs }: { packs: CanonPack[]; hubs: AtlasHub[] }) {
  const [focus, setFocus] = useState<string | null>(null);

  const layout = useMemo(() => {
    const angle = new Map<string, number>();
    const plates = packs.map((p, i) => {
      const a = -Math.PI / 2 + (2 * Math.PI * i) / packs.length;
      angle.set(p.packId, a);
      return { ...p, a, x: roundTo(CX + RX * Math.cos(a)), y: roundTo(CY + RY * Math.sin(a)) };
    });
    const byRing = new Map<string, (AtlasHub & { angle: number })[]>();
    for (const h of hubs) {
      const as = h.packs.map((p) => angle.get(p)).filter((a): a is number => a !== undefined);
      if (as.length < 2) continue;
      // rounded before sorting: hubs of the same texts must tie, not fall in
      // whichever order the last digit gives
      const a = roundTo(
        Math.atan2(
          as.reduce((s, x) => s + Math.sin(x), 0),
          as.reduce((s, x) => s + Math.cos(x), 0),
        ),
        6,
      );
      const ring = RING[h.kind] ? h.kind : "concept";
      if (!byRing.has(ring)) byRing.set(ring, []);
      byRing.get(ring)!.push({ ...h, angle: a });
    }
    // each kind keeps its ring; neighbours are spread apart along it (1-D relaxation in angle)
    const placed: Placed[] = [];
    for (const [ring, list] of byRing) {
      list.sort((a, b) => a.angle - b.angle);
      const gap = Math.min(0.11, (2 * Math.PI) / Math.max(list.length, 1));
      for (let pass = 0; pass < 60; pass++) {
        let moved = false;
        for (let i = 0; i < list.length; i++) {
          const a = list[i];
          const b = list[(i + 1) % list.length];
          let d = b.angle - a.angle;
          if (i === list.length - 1) d += 2 * Math.PI;
          if (list.length > 1 && d < gap) {
            const push = (gap - d) / 2;
            a.angle -= push;
            b.angle += push;
            moved = true;
          }
        }
        if (!moved) break;
      }
      const k = RING[ring];
      // a crowded ring is staggered over two radii so neighbours do not touch
      const stagger = list.length > 40;
      list.forEach((h, i) => {
        const f = stagger && i % 2 ? k * 0.8 : k;
        placed.push({ ...h, x: roundTo(CX + RX * f * Math.cos(h.angle)), y: roundTo(CY + RY * f * Math.sin(h.angle)) });
      });
    }
    return { plates, placed };
  }, [packs, hubs]);

  const lit = (h: Placed) => !focus || focus === h.id || h.packs.includes(focus);
  const packPos = new Map(layout.plates.map((p) => [p.packId, p]));
  const labelled = useMemo(() => {
    // most widely shared first; a label that would overlap another, or a plate, is left for hover
    const boxes: [number, number, number, number][] = layout.plates.map((p) => [p.x - 90, p.y - 32, p.x + 90, p.y + 32]);
    const out = new Set<string>();
    for (const h of [...layout.placed].sort((a, b) => b.packs.length - a.packs.length)) {
      if (out.size >= 40) break;
      const w = h.label.length * 7 + 6;
      const left = h.x < CX;
      const box: [number, number, number, number] = left ? [h.x - 10 - w, h.y - 10, h.x - 6, h.y + 8] : [h.x + 6, h.y - 10, h.x + 10 + w, h.y + 8];
      if (boxes.some((b) => box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1])) continue;
      boxes.push(box);
      out.add(h.id);
    }
    return out;
  }, [layout]);

  return (
    <div className="cn-stage relative overflow-hidden rounded-[2px] border" style={{ borderColor: "var(--cn-line-2)" }}>
      <svg viewBox={`0 0 ${W} ${H}`} className="cn-atlas block h-auto w-full" role="img" aria-label="Atlas of ideas, figures and places shared between the texts">
        {[0.42, 0.62, 0.78, 1].map((k) => (
          <ellipse key={k} cx={CX} cy={CY} rx={RX * k} ry={RY * k} fill="none" stroke="var(--cn-gilt)" strokeOpacity={k === 1 ? 0.35 : 0.14} strokeDasharray={k === 1 ? undefined : "2 6"} />
        ))}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (Math.PI * i) / 6;
          return <line key={i} x1={roundTo(CX - Math.cos(a) * RX)} y1={roundTo(CY - Math.sin(a) * RY)} x2={roundTo(CX + Math.cos(a) * RX)} y2={roundTo(CY + Math.sin(a) * RY)} stroke="var(--cn-gilt)" strokeOpacity={0.06} />;
        })}
        {/* threads hub → texts */}
        {layout.placed.map((h) =>
          h.packs.map((p) => {
            const t = packPos.get(p);
            if (!t) return null;
            const on = focus && (focus === h.id || focus === p);
            return (
              <path
                key={`${h.id}-${p}`}
                d={`M${h.x} ${h.y} Q ${(h.x + CX) / 2} ${(h.y + CY) / 2} ${t.x} ${t.y}`}
                fill="none"
                stroke={on ? t.accent ?? "var(--cn-gilt)" : "var(--cn-gilt)"}
                strokeOpacity={on ? 0.75 : focus ? 0.03 : 0.07}
                strokeWidth={on ? 1.2 : 0.7}
              />
            );
          }),
        )}
        {/* hubs */}
        {layout.placed.map((h) => (
          <g
            key={h.id}
            className={`hub ${lit(h) ? "" : "dim"}`}
            onMouseEnter={() => setFocus(h.id)}
            onMouseLeave={() => setFocus(null)}
            style={{ cursor: "default" }}
          >
            <circle cx={h.x} cy={h.y} r={2.2 + h.packs.length * 1.1} fill={VV_KIND_COLOR[h.kind] ?? "#e3c584"} fillOpacity={0.9} stroke="#0b0a08" strokeWidth={1} />
            {(labelled.has(h.id) || focus === h.id) && (
              <text
                x={h.x < CX ? h.x - 8 : h.x + 8}
                y={h.y + 4}
                textAnchor={h.x < CX ? "end" : "start"}
                fontSize={focus === h.id ? 17 : 13}
                fontStyle="italic"
              >
                {h.label}
              </text>
            )}
            <title>{`${h.label} (${h.kind}) · in ${h.packs.length} texts`}</title>
          </g>
        ))}
        {/* plates */}
        {layout.plates.map((p) => {
          const w = 168;
          const h = 54;
          return (
            <Link key={p.slug} href={`/universe/canon/${p.slug}`}>
              <g onMouseEnter={() => setFocus(p.packId)} onMouseLeave={() => setFocus(null)}>
                <rect x={p.x - w / 2} y={p.y - h / 2} width={w} height={h} rx={2} fill="#100e0b" stroke={p.accent ?? "var(--cn-gilt)"} strokeOpacity={focus === p.packId ? 1 : 0.6} />
                <rect x={p.x - w / 2 + 4} y={p.y - h / 2 + 4} width={w - 8} height={h - 8} rx={1} fill="none" stroke="var(--cn-gilt)" strokeOpacity={0.25} />
                <text x={p.x} y={p.y - 2} textAnchor="middle" fontSize={17} style={{ fontFamily: "var(--cn-display)", fill: "#ece4d1" }}>
                  {p.title.replace(/^The |Patañjali's /, "")}
                </text>
                <text x={p.x} y={p.y + 16} textAnchor="middle" fontSize={13} style={{ fontFamily: "var(--cn-deva)", fill: p.accent ?? "#c9a45c" }}>
                  {p.titleSa}
                </text>
              </g>
            </Link>
          );
        })}
      </svg>
      <div className="pointer-events-none absolute bottom-3 left-4 flex flex-wrap gap-4 text-[11px]" style={{ color: "var(--cn-text-3)" }}>
        {Object.keys(RING).map((k) => (
          <span key={k} className="flex items-center gap-1.5">
            <span className="cn-dot" style={{ background: VV_KIND_COLOR[k] }} /> shared {k === "person" ? "figures" : `${k}s`}
          </span>
        ))}
        <span>dot size: number of texts</span>
      </div>
    </div>
  );
}
