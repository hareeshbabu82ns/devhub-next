"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

/**
 * Stays at the bottom while reading: listening, one verse on or back, and the
 * place in the chapter, which also leads to any other verse of it.
 */
export default function ReaderDock({
  listening,
  onListen,
  onStep,
  verse,
  count,
  onGoTo,
}: {
  listening: boolean;
  onListen: () => void;
  onStep: (by: 1 | -1) => void;
  /** Number of the verse being read, within its chapter */
  verse: number;
  /** Verses in the chapter */
  count: number;
  onGoTo: (verse: number) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div
      role="toolbar"
      aria-label="Reading"
      className="sticky bottom-[max(1rem,env(safe-area-inset-bottom))] z-10 mx-auto flex w-fit items-center gap-1 rounded-full border bg-card/95 p-1 shadow-lg backdrop-blur-md"
    >
      <Button
        variant="ghost"
        size="icon"
        className="rounded-full"
        title="Previous verse (K)"
        aria-label="Previous verse"
        onClick={() => onStep(-1)}
      >
        <ChevronUp className="size-4" />
      </Button>
      <Button
        className="w-28 rounded-full"
        title={listening ? "Pause (P)" : "Listen from this verse (P)"}
        onClick={onListen}
      >
        {listening ? (
          <Pause className="size-4 fill-current" />
        ) : (
          <Play className="size-4 fill-current" />
        )}
        {listening ? "Pause" : "Listen"}
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="rounded-full"
        title="Next verse (J)"
        aria-label="Next verse"
        onClick={() => onStep(1)}
      >
        <ChevronDown className="size-4" />
      </Button>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            className="rounded-full px-3 font-normal tabular-nums"
            title="Go to a verse"
            aria-label={`Verse ${verse} of ${count}. Go to a verse`}
          >
            {verse}
            <span className="text-muted-foreground">/ {count}</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent side="top" className="w-56">
          <form
            className="flex flex-col gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              const wanted = Number(new FormData(e.currentTarget).get("verse"));
              if (!wanted) return;
              setOpen(false);
              onGoTo(wanted);
            }}
          >
            <Label htmlFor="reader-go-to">Go to verse</Label>
            <div className="flex gap-2">
              <Input
                id="reader-go-to"
                name="verse"
                type="number"
                min={1}
                max={count}
                defaultValue={verse}
                onFocus={(e) => e.target.select()}
              />
              <Button type="submit">Go</Button>
            </div>
          </form>
        </PopoverContent>
      </Popover>
    </div>
  );
}
