"use client";

import { LANGUAGES_DDLB } from "@/lib/constants";
import { cn } from "@/lib/utils";

/**
 * The languages a text can be written in, one tap each. A dot marks the ones
 * that have text, so gaps are visible without opening a list.
 */
export default function LanguageTabs({
  value,
  onChange,
  filled = [],
  label,
  className,
}: {
  value: string;
  onChange: (language: string) => void;
  /** Languages that have text already */
  filled?: string[];
  label: string;
  className?: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn("flex flex-wrap gap-1", className)}
      onKeyDown={(e) => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        const at = LANGUAGES_DDLB.findIndex((l) => l.value === value);
        const count = LANGUAGES_DDLB.length;
        const next = (at + step + count) % count;
        onChange(LANGUAGES_DDLB[next].value);
        (e.currentTarget.children[next] as HTMLElement | undefined)?.focus();
      }}
    >
      {LANGUAGES_DDLB.map((l) => {
        const active = l.value === value;
        const hasText = filled.includes(l.value);
        return (
          <button
            key={l.value}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            title={hasText ? `${l.label} (has text)` : `${l.label} (empty)`}
            onClick={() => onChange(l.value)}
            className={cn(
              "flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active
                ? "border-primary bg-primary text-primary-foreground"
                : "hover:bg-accent hover:text-accent-foreground",
              !active && !hasText && "text-muted-foreground",
            )}
          >
            {l.label}
            {hasText && (
              <span
                aria-hidden
                className={cn(
                  "size-1.5 rounded-full",
                  active ? "bg-primary-foreground" : "bg-primary",
                )}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
