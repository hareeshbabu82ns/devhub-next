"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Spinner } from "@/components/ui/spinner";
import { PLAYBACK_RATES } from "@/hooks/use-audio-queue";
import { speechSpeedLabel } from "@/lib/audio/speech-options";

/**
 * Stays at the bottom while reading: listening and how fast, one verse on or
 * back, and the place in the chapter, which also leads to any other verse.
 */
export default function ReaderDock({
  listening,
  preparing,
  onListen,
  rate,
  onRate,
  onStep,
  verse,
  count,
  onGoTo,
}: {
  listening: boolean;
  /** The next verse is loading or being recorded */
  preparing: boolean;
  onListen: () => void;
  rate: number;
  onRate: (rate: number) => void;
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
        {preparing ? (
          <Spinner className="size-4" />
        ) : listening ? (
          <Pause className="size-4 fill-current" />
        ) : (
          <Play className="size-4 fill-current" />
        )}
        {preparing ? "Preparing" : listening ? "Pause" : "Listen"}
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
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            className="rounded-full px-2 font-normal tabular-nums"
            title="Playback speed"
            aria-label={`Playback speed: ${rate}x`}
          >
            {rate}x
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" align="center">
          <DropdownMenuLabel>Speed</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={String(rate)}
            onValueChange={(value) => onRate(Number(value))}
          >
            {PLAYBACK_RATES.map((value) => (
              <DropdownMenuRadioItem key={value} value={String(value)}>
                {speechSpeedLabel(value)}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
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
