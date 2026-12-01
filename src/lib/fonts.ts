import {
  Cormorant_Garamond as FontDisplay,
  IBM_Plex_Mono as FontMono,
  Inter as FontSans,
  Mandali as FontSansTelugu,
  Source_Serif_4 as FontSerif,
  Tiro_Devanagari_Sanskrit as FontDeva,
} from "next/font/google";

/*
 * The app's type, after the Canon (Viśvarūpa) look:
 *   display  Cormorant Garamond — bookplate titles (h1, h2, .font-display)
 *   serif    Source Serif 4     — reading text (.font-serif, verses' English)
 *   sans     Inter              — interface
 *   mono     IBM Plex Mono      — verse addresses, ids, code
 *   deva     Tiro Devanagari    — Sanskrit (.font-deva); Shobhika stays for editors
 *   telugu   Mandali
 */

export const fontSansTelugu = FontSansTelugu({
  subsets: ["latin", "telugu"],
  variable: "--font-telugu",
  weight: ["400"],
});

export const fontSans = FontSans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-sans",
});

export const fontMono = FontMono({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export const fontDisplay = FontDisplay({
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

export const fontSerif = FontSerif({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "600"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

export const fontDeva = FontDeva({
  subsets: ["devanagari", "latin", "latin-ext"],
  weight: "400",
  variable: "--font-deva",
  display: "swap",
});

/** Every font variable, for <body>. */
export const fontVariables = [fontSans, fontSansTelugu, fontDisplay, fontSerif, fontMono, fontDeva]
  .map((f) => f.variable)
  .join(" ");
