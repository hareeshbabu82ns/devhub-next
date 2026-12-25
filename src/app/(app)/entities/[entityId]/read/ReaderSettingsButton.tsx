"use client";

import { ALargeSmall } from "lucide-react";
import VerseVoiceFields from "@/components/features/ai/VerseVoiceFields";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  READER_SIZE,
  READER_WIDTHS,
  type ReaderSettings,
} from "@/hooks/use-reader-settings";
import { LANGUAGES_DDLB } from "@/lib/constants";

const NONE = "none";

const KEYS = [
  ["J", "Next verse"],
  ["K", "Previous verse"],
  ["P", "Listen or pause"],
  ["M", "Meaning"],
  ["F", "Focus mode"],
  ["+", "Larger text"],
  ["−", "Smaller text"],
];

/** How the text looks, what is shown with it and who reads it aloud. */
export default function ReaderSettingsButton({
  settings,
  onChange,
  language,
  canChooseVoice,
}: {
  settings: ReaderSettings;
  onChange: (patch: Partial<ReaderSettings>) => void;
  /** The script the verses are shown in, which is no second script */
  language: string;
  /** There is a speech server to choose a voice from */
  canChooseVoice: boolean;
}) {
  const toggles = [
    ["meaning", "Meaning"],
    ["centered", "Center the verses"],
    ["follow", "Scroll with the audio"],
  ] as const;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          title="Text, display and voice"
          aria-label="Text, display and voice"
        >
          <ALargeSmall className="size-5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="flex max-h-[75dvh] w-72 flex-col gap-4 overflow-y-auto text-sm"
      >
        <div className="flex flex-col gap-2">
          <div className="flex justify-between">
            <Label>Text size</Label>
            <span className="tabular-nums text-muted-foreground">
              {settings.size}
            </span>
          </div>
          <Slider
            aria-label="Text size"
            {...READER_SIZE}
            value={[settings.size]}
            onValueChange={([size]) => onChange({ size })}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label>Line spacing</Label>
          <Slider
            aria-label="Line spacing"
            min={1.4}
            max={2.8}
            step={0.1}
            value={[settings.spacing]}
            onValueChange={([spacing]) => onChange({ spacing })}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label>Width</Label>
          <div className="grid grid-cols-3 gap-1">
            {Object.entries(READER_WIDTHS).map(([width, { label }]) => (
              <Button
                key={width}
                size="sm"
                variant={settings.width === width ? "default" : "outline"}
                aria-pressed={settings.width === width}
                onClick={() =>
                  onChange({ width: width as ReaderSettings["width"] })
                }
              >
                {label}
              </Button>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="reader-second-script">Second script</Label>
          <Select
            value={settings.secondScript || NONE}
            onValueChange={(v) => onChange({ secondScript: v === NONE ? "" : v })}
          >
            <SelectTrigger id="reader-second-script">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NONE}>None</SelectItem>
              {LANGUAGES_DDLB.filter((l) => l.value !== language).map((l) => (
                <SelectItem key={l.value} value={l.value}>
                  {l.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {toggles.map(([key, label]) => (
          <div key={key} className="flex items-center justify-between gap-2">
            <Label htmlFor={`reader-${key}`}>{label}</Label>
            <Switch
              id={`reader-${key}`}
              checked={settings[key]}
              onCheckedChange={(on) => onChange({ [key]: on })}
            />
          </div>
        ))}
        {canChooseVoice && (
          <section className="flex flex-col gap-3 border-t pt-3">
            <div>
              <h3 className="font-semibold">Reading voice</h3>
              <p className="text-xs text-muted-foreground">
                For verses without a recording. Also your default in the
                settings.
              </p>
            </div>
            <VerseVoiceFields />
          </section>
        )}
        <ul className="hidden flex-col gap-1.5 border-t pt-3 text-muted-foreground md:flex">
          {KEYS.map(([key, label]) => (
            <li key={key} className="flex items-center justify-between">
              {label} <Kbd>{key}</Kbd>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
