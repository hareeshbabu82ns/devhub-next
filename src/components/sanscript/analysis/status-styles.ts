import type { Origin, WordStatus } from "@/lib/slokam-analysis/types";

export const WORD_STATUS_META: Record<
  WordStatus,
  { label: string; dot: string; border: string; badge: string }
> = {
  resolved: {
    label: "Resolved",
    dot: "bg-emerald-500",
    border: "border-emerald-500/40",
    badge: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  ambiguous: {
    label: "Ambiguous",
    dot: "bg-amber-500",
    border: "border-amber-500/50",
    badge: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  },
  suggested: {
    label: "Suggested",
    dot: "bg-orange-400",
    border: "border-orange-400/50",
    badge: "bg-orange-500/10 text-orange-700 dark:text-orange-300",
  },
  unknown: {
    label: "Unknown",
    dot: "bg-rose-500",
    border: "border-rose-500/50",
    badge: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
  },
  manual: {
    label: "Edited",
    dot: "bg-sky-500",
    border: "border-sky-500/40",
    badge: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
  },
  locked: {
    label: "Locked",
    dot: "bg-indigo-500",
    border: "border-indigo-500/50",
    badge: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300",
  },
};

export const ORIGIN_LABEL: Record<Origin, string> = {
  imported: "Imported",
  service: "Service",
  devhub: "DevHub",
  ai: "AI",
  manual: "Manual",
};
