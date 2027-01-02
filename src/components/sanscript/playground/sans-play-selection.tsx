"use client";

import { EllipsisIcon, SplitIcon, XIcon } from "lucide-react";
import { useShallow } from "zustand/shallow";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { textFont } from "@/lib/slokam-analysis/source";
import { readingOrder, textOf } from "./graph-tools";
import useSansPlayStore from "./sans-play-store";
import { FEEDING_TYPES, TOOLS, type PlayTool } from "./sans-play-tools";

const toolsFor = (keys: string[]) =>
  keys.flatMap((key) => TOOLS.find((tool) => tool.key === key) ?? []);
/** What one does most often with several words */
const MAIN = toolsFor(["joiner", "wordMeanings", "ai"]);
const MORE = toolsFor(["parser", "meter", "transliterate", "textInput"]);

/**
 * What can be done with several selected words at once. They are taken in
 * reading order, whatever order they were tapped in.
 */
export default function SansPlaySelection({
  selecting,
  onSend,
  onUseSplit,
  onClose,
}: {
  /** Taps add to the selection, so the bar is there from the first one on */
  selecting: boolean;
  onSend: (sourceIds: string[], tool: PlayTool) => void;
  onUseSplit?: (sourceIds: string[]) => void;
  onClose: () => void;
}) {
  const chosen = useSansPlayStore(
    useShallow((state) =>
      state.nodes.filter(
        (node) => node.selected && FEEDING_TYPES.includes(node.type ?? ""),
      ),
    ),
  );
  if (chosen.length < 2 && !selecting) return null;

  const ordered = readingOrder(chosen);
  const ids = ordered.map((node) => node.id);
  const tooFew = ids.length < 2;
  return (
    <div
      role="toolbar"
      aria-label="Selected texts"
      className="nopan absolute inset-x-2 bottom-2 z-10 mx-auto flex max-w-xl flex-col gap-2 rounded-lg border bg-card p-2 text-card-foreground shadow-lg sm:bottom-10"
    >
      <div className="flex items-center gap-2">
        <p className="min-w-0 flex-1 truncate px-1 text-sm">
          {ids.length === 0 ? (
            <span className="text-muted-foreground">
              Tap the words you want
            </span>
          ) : (
            <span className={textFont(textOf(ordered[0]))}>
              {ordered.map(textOf).join(" + ")}
            </span>
          )}
        </p>
        <Button
          variant="ghost"
          size="icon"
          className="size-8 shrink-0"
          onClick={onClose}
          title="Clear the selection"
          aria-label="Clear the selection"
        >
          <XIcon />
        </Button>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {MAIN.map((tool) => (
          <Button
            key={tool.key}
            variant="outline"
            size="sm"
            disabled={tooFew}
            onClick={() => onSend(ids, tool)}
            title={tool.description}
          >
            <tool.icon />
            {tool.title}
          </Button>
        ))}
        {onUseSplit && (
          <Button
            variant="outline"
            size="sm"
            disabled={tooFew}
            onClick={() => onUseSplit(ids)}
            title="Make these the words of their line in the Studio"
          >
            <SplitIcon />
            Use in the Studio
          </Button>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="size-8"
              disabled={tooFew}
              title="More tools"
              aria-label="More tools"
            >
              <EllipsisIcon />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {MORE.map((tool) => (
              <DropdownMenuItem
                key={tool.key}
                onSelect={() => onSend(ids, tool)}
              >
                <tool.icon />
                {tool.title}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
