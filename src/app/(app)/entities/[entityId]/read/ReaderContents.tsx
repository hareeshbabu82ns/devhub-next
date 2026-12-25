"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronRight, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import type { ReaderOutline } from "@/lib/db/reader";
import type { ReaderGroup } from "@/lib/reader";
import { cn } from "@/lib/utils";
import { chapterTitle } from "./titles";

/** From this many chapters on, they can be searched. */
const SEARCH_FROM = 8;

/** The chapters of the book: only the part being read is unfolded. */
export default function ReaderContents({
  outline,
  groups,
  language,
  current,
  onPick,
  className,
}: {
  outline: ReaderOutline;
  groups: ReaderGroup[];
  language: string;
  /** Number of the chapter being read */
  current: number;
  onPick: (section: number) => void;
  className?: string;
}) {
  const { sections } = outline;
  const [search, setSearch] = useState("");
  const titles = useMemo(
    () => sections.map((section) => chapterTitle(outline, section, language)),
    [outline, sections, language],
  );
  const wanted = search.trim().toLowerCase();
  const found = useMemo(
    () =>
      wanted
        ? sections.flatMap((section, i) =>
            // by its title in any script
            [titles[i], ...section.titles.flat().map((t) => t.value)].some(
              (title) => title.toLowerCase().includes(wanted),
            )
              ? i
              : [],
          )
        : null,
    [sections, titles, wanted],
  );

  // keep the chapter being read in sight, without moving the page itself
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const list = listRef.current;
    const item = list?.querySelector<HTMLElement>("[aria-current]");
    if (!list || !item) return;
    const top = item.offsetTop - list.offsetTop;
    if (
      top < list.scrollTop ||
      top + item.offsetHeight > list.scrollTop + list.clientHeight
    ) {
      list.scrollTop = top - list.clientHeight / 3;
    }
  }, [current]);

  const chapter = (i: number, number?: number) => (
    <li key={sections[i].id}>
      <button
        type="button"
        aria-current={i === current ? "true" : undefined}
        onClick={() => onPick(i)}
        className={cn(
          "flex w-full items-baseline gap-3 border-l-2 border-transparent py-2 pl-3 pr-2 text-left text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
          i === current && "border-primary bg-primary/10 text-foreground",
        )}
      >
        {number !== undefined && (
          <span className="w-6 shrink-0 text-right font-mono text-xs tabular-nums">
            {number}
          </span>
        )}
        <span className="min-w-0 flex-1 break-words">{titles[i]}</span>
        <span className="text-xs tabular-nums opacity-70">
          {sections[i].count}
        </span>
      </button>
    </li>
  );

  const chapters = ({ from, to }: ReaderGroup) => {
    const all = Array.from({ length: to - from + 1 }, (_, n) => from + n);
    // titles such as "12. Bhakti" need no second number
    const numbered = !all.some((i) => /[0-9०-९౦-౯]/.test(titles[i]));
    return (
      <ol>{all.map((i, n) => chapter(i, numbered ? n + 1 : undefined))}</ol>
    );
  };

  return (
    <nav aria-label="Contents" className={cn("flex min-h-0 flex-col", className)}>
      {sections.length >= SEARCH_FROM && (
        <div className="relative shrink-0 pb-2">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Find a chapter"
            aria-label="Find a chapter"
            className="h-9 pl-8"
          />
        </div>
      )}
      <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto pb-6">
        {found ? (
          found.length > 0 ? (
            <ol>{found.map((i) => chapter(i))}</ol>
          ) : (
            <p className="p-3 text-sm text-muted-foreground">Nothing found</p>
          )
        ) : groups.length === 1 ? (
          chapters(groups[0])
        ) : (
          groups.map((group) => {
            const open = current >= group.from && current <= group.to;
            return (
              <section key={group.from}>
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => onPick(group.from)}
                  className={cn(
                    "flex w-full items-center gap-2 py-2 pr-2 text-left text-sm font-medium transition-colors hover:text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
                    open && "text-primary",
                  )}
                >
                  <ChevronRight
                    className={cn("size-4 shrink-0", open && "rotate-90")}
                  />
                  <span className="min-w-0 flex-1 break-words">
                    {group.label || chapterTitle(outline, sections[group.from], language)}
                  </span>
                  <span className="text-xs font-normal tabular-nums text-muted-foreground">
                    {group.to - group.from + 1}
                  </span>
                </button>
                {open && <div className="pl-2">{chapters(group)}</div>}
              </section>
            );
          })
        )}
      </div>
    </nav>
  );
}
