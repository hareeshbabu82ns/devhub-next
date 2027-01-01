import * as React from "react";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  /** Small uppercase category label rendered above the title. */
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  /** Optional serif italic subtitle shown below the title. */
  subtitle?: React.ReactNode;
  /** Optional right-aligned controls (buttons, triggers, version badges). */
  actions?: React.ReactNode;
  /** Compact variant for dense tool pages (e.g. chat, workspace). */
  compact?: boolean;
  /** Show the gilt hairline divider beneath the header. Defaults to true when not compact. */
  rule?: boolean;
  className?: string;
}

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
  compact = false,
  rule,
  className,
}: PageHeaderProps) {
  const showRule = rule ?? !compact;

  return (
    <header className={cn("flex w-full flex-col", compact ? "gap-1.5" : "gap-3", className)}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0 space-y-1">
          {eyebrow ? <div className="text-eyebrow">{eyebrow}</div> : null}
          <h1
            className={cn(
              "font-display tracking-tight text-foreground",
              compact ? "text-2xl leading-tight" : "text-3xl leading-tight sm:text-4xl",
            )}
          >
            {title}
          </h1>
          {subtitle ? (
            <p
              className={cn(
                "font-serif italic text-muted-foreground",
                compact ? "text-sm" : "text-base sm:text-lg",
              )}
            >
              {subtitle}
            </p>
          ) : null}
        </div>
        {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
      </div>
      {showRule ? <hr className="rule-gilt" /> : null}
    </header>
  );
}
