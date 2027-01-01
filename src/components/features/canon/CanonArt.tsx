"use client";

import { useCallback, useState, type CSSProperties, type ReactNode } from "react";
import { roundTo } from "./round";

/**
 * Image slots of the Canon pages. Each slot looks for your own artwork under
 * /public/assets/canon (see docs/visvarupa-image-prompts.md for the prompt
 * that makes each file) and, until it exists, draws a gilt engraving in SVG
 * so the page already has the look.
 *
 *   hero                /assets/canon/hero-canon.webp            21:9
 *   emblem              /assets/canon/emblem.webp                1:1
 *   plate  <name>       /assets/canon/plate-<name>.webp          3:2   one per text
 *   banner <name>       /assets/canon/banner-<name>.webp         2:1
 *   frame               /assets/canon/frame-torana.webp          16:9
 *   figure <slug>       /assets/canon/figures/<slug>.webp        1:1   medallion portrait
 *   icon   <kind>       /assets/canon/icons/<kind>.webp          1:1   transparent
 */
export type ArtSlot = "hero" | "emblem" | "plate" | "banner" | "frame" | "figure" | "icon";

export const artSrc = (slot: ArtSlot, name = "") => {
  switch (slot) {
    case "hero":
      return "/assets/canon/hero-canon.webp";
    case "emblem":
      return "/assets/canon/emblem.webp";
    case "frame":
      return "/assets/canon/frame-torana.webp";
    case "plate":
      return `/assets/canon/plate-${name}.webp`;
    case "banner":
      return `/assets/canon/banner-${name}.webp`;
    case "figure":
      return `/assets/canon/figures/${name}.webp`;
    case "icon":
      return `/assets/canon/icons/${name}.webp`;
  }
};

/** Shows the artwork for a slot, or `fallback` (an engraving by default) while the file does not exist. */
export function CanonArt({
  slot,
  name,
  alt,
  className,
  style,
  fallback,
  monogram,
  eager,
}: {
  slot: ArtSlot;
  name?: string;
  alt: string;
  className?: string;
  style?: CSSProperties;
  fallback?: ReactNode;
  /** letter(s) for a medallion fallback */
  monogram?: string;
  /** above the fold: load at once instead of lazily */
  eager?: boolean;
}) {
  const src = artSrc(slot, name);
  // the src that failed to load; a new src gets a fresh try
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = failedSrc === src;
  // the load error may have fired before hydration attached onError
  const probe = useCallback(
    (img: HTMLImageElement | null) => {
      if (img && img.complete && img.naturalWidth === 0) setFailedSrc(src);
    },
    [src],
  );
  if (failed) {
    return (
      <div className={className} style={style} role="img" aria-label={alt}>
        {fallback ?? <Engraving variant={slot} seed={`${slot}:${name ?? ""}`} monogram={monogram} />}
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={probe} src={src} alt={alt} className={className} style={style} loading={eager ? "eager" : "lazy"} decoding="async" onError={() => setFailedSrc(src)} />;
}

/* ------------------------------------------------------------------ */
/* Engraving: deterministic gilt line art                              */
/* ------------------------------------------------------------------ */

function rng(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TAU = Math.PI * 2;

/** An armillary of rings, meridians, rays and constellations: the Canon's placeholder art. */
export function Engraving({ variant = "plate", seed = "canon", monogram }: { variant?: ArtSlot; seed?: string; monogram?: string }) {
  const r = rng(seed);
  const wide = variant === "hero" || variant === "banner" || variant === "frame";
  const round = variant === "figure" || variant === "emblem" || variant === "icon";
  const W = wide ? (variant === "hero" ? 840 : 800) : round ? 320 : 480;
  const H = wide ? (variant === "hero" ? 360 : 400) : round ? 320 : 320;
  const cx = W / 2;
  const cy = H / 2;
  const R = Math.min(W, H) * (round ? 0.44 : 0.38);

  const rings = Array.from({ length: round ? 4 : 7 }, (_, i) => R * (0.25 + (0.75 * (i + 1)) / (round ? 4 : 7)));
  const tilts = Array.from({ length: round ? 2 : 3 }, () => 0.18 + r() * 0.5);
  const rays = Array.from({ length: 48 }, (_, i) => (TAU * i) / 48);
  const constellations = wide
    ? Array.from({ length: 4 }, (_, k) => {
        const side = k < 2 ? -1 : 1;
        const ox = cx + side * (R * 1.55 + r() * W * 0.08);
        const oy = cy + (k % 2 ? 1 : -1) * (H * 0.18 + r() * H * 0.08);
        return Array.from({ length: 5 + Math.floor(r() * 3) }, () => [ox + (r() - 0.5) * 120, oy + (r() - 0.5) * 80] as const);
      })
    : [];
  const stars = Array.from({ length: wide ? 140 : 60 }, () => [r() * W, r() * H, r() * 0.9 + 0.2] as const);

  return (
    <svg className="cn-engraving" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width={W} height={H} fill="#0b0a08" />
      {stars.map(([x, y, s], i) => (
        <circle key={`s${i}`} cx={x} cy={y} r={s * 0.8} className="star" opacity={0.25 + s * 0.4} />
      ))}
      {rays.map((a, i) => (
        <line
          key={`r${i}`}
          className="fine"
          x1={roundTo(cx + Math.cos(a) * R * 0.18)}
          y1={roundTo(cy + Math.sin(a) * R * 0.18)}
          x2={roundTo(cx + Math.cos(a) * R * (i % 4 === 0 ? 1.08 : 0.95))}
          y2={roundTo(cy + Math.sin(a) * R * (i % 4 === 0 ? 1.08 : 0.95))}
        />
      ))}
      {rings.map((rr, i) => (
        <circle key={`c${i}`} cx={cx} cy={cy} r={rr} className={i === rings.length - 1 || i === 1 ? "main" : "fine"} />
      ))}
      {tilts.map((t, i) => (
        <g key={`t${i}`}>
          <ellipse cx={cx} cy={cy} rx={R} ry={R * t} className="main" transform={`rotate(${i * 60 + r() * 20} ${cx} ${cy})`} />
          <ellipse cx={cx} cy={cy} rx={R * t} ry={R} className="fine" transform={`rotate(${i * 60} ${cx} ${cy})`} />
        </g>
      ))}
      {[0, 1, 2, 3].map((k) => {
        const a = (TAU * k) / 4 - Math.PI / 2;
        const x = roundTo(cx + Math.cos(a) * R);
        const y = roundTo(cy + Math.sin(a) * R);
        return <path key={`f${k}`} d={`M${x} ${y - 7} L${x + 4} ${y} L${x} ${y + 7} L${x - 4} ${y} Z`} className="main" fill="currentColor" fillOpacity={0.5} />;
      })}
      {constellations.map((pts, k) => (
        <g key={`k${k}`}>
          <polyline points={pts.map((p) => p.join(",")).join(" ")} className="fine" />
          {pts.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i === 0 ? 2.6 : 1.7} className="star" />
          ))}
          <path d={`M${pts[0][0]} ${pts[0][1]} Q ${(pts[0][0] + cx) / 2} ${cy + (pts[0][1] - cy) * 0.2} ${cx + Math.sign(pts[0][0] - cx) * R} ${cy}`} className="fine" />
        </g>
      ))}
      <circle cx={cx} cy={cy} r={R * 0.1} className="main" />
      <circle cx={cx} cy={cy} r={R * 0.035} className="star" />
      {monogram ? (
        <text
          x={cx}
          y={cy}
          textAnchor="middle"
          dominantBaseline="central"
          fill="#e3c584"
          style={{ fontFamily: "var(--cn-deva)", fontSize: R * 0.62 }}
        >
          {monogram}
        </text>
      ) : null}
      {round ? <circle cx={cx} cy={cy} r={R * 1.07} className="main" strokeWidth={2.2} /> : null}
    </svg>
  );
}
