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

const POSITIONS_KEY = "reader:positions";
const MAX_POSITIONS = 100;

type Position = { index: number; at: number };

const readPositions = (): Record<string, Position> => {
  try {
    return JSON.parse(localStorage.getItem(POSITIONS_KEY) ?? "{}") ?? {};
  } catch {
    return {};
  }
};

/** The verse a book or chapter was last left at, 0 when it was not read. */
export const readerPosition = (entityId: string) =>
  readPositions()[entityId]?.index ?? 0;

export function saveReaderPosition(entityId: string, index: number) {
  const positions = { ...readPositions(), [entityId]: { index, at: Date.now() } };
  const latest = Object.entries(positions)
    .sort(([, a], [, b]) => b.at - a.at)
    .slice(0, MAX_POSITIONS);
  try {
    localStorage.setItem(
      POSITIONS_KEY,
      JSON.stringify(Object.fromEntries(latest)),
    );
  } catch {
    // storage is full or blocked: the place is simply not remembered
  }
}
