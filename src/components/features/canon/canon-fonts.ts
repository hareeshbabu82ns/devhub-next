import {
  Cormorant_Garamond,
  IBM_Plex_Mono,
  Source_Serif_4,
  Tiro_Devanagari_Sanskrit,
} from "next/font/google";

/**
 * The Canon's type: a bookplate display serif, a reading serif, a Sanskrit
 * face and a mono for verse addresses. Loaded only by the /universe/canon
 * layout, so the rest of the app keeps its own fonts.
 */
export const canonDisplay = Cormorant_Garamond({
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  variable: "--canon-display",
  display: "swap",
});

export const canonSerif = Source_Serif_4({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "600"],
  style: ["normal", "italic"],
  variable: "--canon-serif",
  display: "swap",
});

export const canonDeva = Tiro_Devanagari_Sanskrit({
  subsets: ["devanagari", "latin", "latin-ext"],
  weight: "400",
  variable: "--canon-deva",
  display: "swap",
});

export const canonMono = IBM_Plex_Mono({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  variable: "--canon-mono",
  display: "swap",
});

export const canonFontVars = [canonDisplay, canonSerif, canonDeva, canonMono]
  .map((f) => f.variable)
  .join(" ");
