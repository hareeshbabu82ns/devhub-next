import { useAtom } from "jotai";
import { atomWithStorage } from "jotai/utils";

export const READER_WIDTHS = {
  narrow: { label: "Narrow", className: "max-w-xl" },
  medium: { label: "Medium", className: "max-w-3xl" },
  full: { label: "Full", className: "max-w-none" },
} as const;

export type ReaderSettings = {
  /** Size of the verses in pixels */
  size: number;
  /** Line height */
  spacing: number;
  width: keyof typeof READER_WIDTHS;
  centered: boolean;
  /** A second script below each verse, "" for none */
  secondScript: string;
  meaning: boolean;
  /** Scroll along with what is playing */
  follow: boolean;
  /** Speak each verse's meaning after reading the verse aloud */
  bilingualAudio: boolean;
  /** The list of chapters beside the text, where there is room */
  contents: boolean;
};

export const READER_SIZE = { min: 16, max: 44, step: 2 };

const DEFAULTS: ReaderSettings = {
  size: 24,
  spacing: 1.9,
  width: "medium",
  centered: false,
  secondScript: "",
  meaning: true,
  follow: true,
  bilingualAudio: false,
  contents: true,
};

const readerSettingsAtom = atomWithStorage<Partial<ReaderSettings>>(
  "reader:settings",
  {},
);

export function useReaderSettings() {
  const [stored, setStored] = useAtom(readerSettingsAtom);
  const settings: ReaderSettings = { ...DEFAULTS, ...stored };
  const update = (patch: Partial<ReaderSettings>) =>
    setStored((old) => ({ ...old, ...patch }));
  return [settings, update] as const;
}

/* ---------- where reading stopped ---------- */

/**
 * The verse a text was left at when this was kept in the browser. It is kept
 * for the user now (`useRememberPlace`); this finds the places from before.
 */
export function formerReaderPosition(entityId: string): number {
  try {
    const stored = localStorage.getItem("reader:positions");
    return JSON.parse(stored ?? "{}")?.[entityId]?.index ?? 0;
  } catch {
    return 0;
  }
}
