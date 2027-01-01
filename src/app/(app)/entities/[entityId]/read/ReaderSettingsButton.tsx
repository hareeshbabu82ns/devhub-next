"use client";

import { ALargeSmall } from "lucide-react";
import LanguageSelector from "@/components/blocks/language-selector";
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
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import {
  READER_SIZE,
  READER_WIDTHS,
  type ReaderSettings,
} from "@/hooks/use-reader-settings";
import type { OfflinePackControls } from "@/hooks/use-offline-pack";
import {
  LANGUAGE_MEANING_SELECT_KEY,
  LANGUAGE_SELECT_KEY,
  LANGUAGES_DDLB,
} from "@/lib/constants";

const NONE = "none";

const KEYS = [
  ["J", "Next"],
  ["K", "Previous"],
  ["P", "Listen"],
  ["M", "Meaning"],
  ["+", "Larger"],
  ["−", "Smaller"],
  ["F", "Focus"],
];

/** How the text looks, who reads it aloud and whether it is kept offline. */
export default function ReaderSettingsButton({
  settings,
  onChange,
  language,
  canChooseVoice,
  offline,
}: {
  settings: ReaderSettings;
  onChange: (patch: Partial<ReaderSettings>) => void;
  /** The script the verses are shown in, which is no second script */
  language: string;
  /** There is a speech server to choose a voice from */
  canChooseVoice: boolean;
  offline: OfflinePackControls;
}) {
  const toggle = (
    key: "meaning" | "centered" | "follow" | "bilingualAudio",
    label: string,
  ) => (
    <Row label={label} htmlFor={`reader-${key}`}>
      <Switch
        id={`reader-${key}`}
        checked={settings[key]}
        onCheckedChange={(on) => onChange({ [key]: on })}
      />
    </Row>
  );

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          title="Text, page and voice"
          aria-label="Text, page and voice"
        >
          <ALargeSmall className="size-5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="max-h-[75dvh] w-80 divide-y overflow-y-auto p-0 text-sm"
      >
        <Section title="Text">
          <Row label="Script">
            <LanguageSelector storageKey={LANGUAGE_SELECT_KEY} />
          </Row>
          <Row label="Second script" htmlFor="reader-second-script">
            <Select
              value={settings.secondScript || NONE}
              onValueChange={(v) =>
                onChange({ secondScript: v === NONE ? "" : v })
              }
            >
              <SelectTrigger id="reader-second-script" className="w-30">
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
          </Row>
          <Row label="Size">
            <Slider
              aria-label="Text size"
              className="w-30"
              {...READER_SIZE}
              value={[settings.size]}
              onValueChange={([size]) => onChange({ size })}
            />
          </Row>
          <Row label="Line spacing">
            <Slider
              aria-label="Line spacing"
              className="w-30"
              min={1.4}
              max={2.8}
              step={0.1}
              value={[settings.spacing]}
              onValueChange={([spacing]) => onChange({ spacing })}
            />
          </Row>
        </Section>

        <Section title="Page">
          {toggle("meaning", "Meaning")}
          {settings.meaning && (
            <Row label="Meaning in">
              <LanguageSelector storageKey={LANGUAGE_MEANING_SELECT_KEY} />
            </Row>
          )}
          {toggle("centered", "Center the verses")}
          <div
            role="group"
            aria-label="Width"
            className="grid grid-cols-3 gap-1"
          >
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
        </Section>

        <Section title="Listening">
          {toggle("follow", "Scroll with the audio")}
          {toggle("bilingualAudio", "Speak meaning after verse")}
          {settings.bilingualAudio && (
            <p className="text-xs text-muted-foreground">
              Uses device voice to read each verse followed by its meaning.
            </p>
          )}
          {canChooseVoice && (
            <>
              <p className="text-xs text-muted-foreground">
                The voice for verses without a recording. What it reads is saved
                as the recording of the verse, for everyone. Also your default
                in the settings.
              </p>
              <VerseVoiceFields />
            </>
          )}
        </Section>

        {offline.supported && (
          <Section title="Offline">
            <Row label="Keep on this device" htmlFor="reader-offline">
              <span className="flex items-center gap-2">
                {offline.busy && <Spinner className="size-4" />}
                <Switch
                  id="reader-offline"
                  checked={offline.saved}
                  disabled={offline.busy || (offline.tooLong && !offline.saved)}
                  onCheckedChange={(on) => void offline.setKept(on)}
                />
              </span>
            </Row>
            <p className="text-xs text-muted-foreground">
              {offline.tooLong
                ? "This is too long to keep whole. Open one of its chapters to keep that."
                : "To read and listen here without a connection."}
            </p>
          </Section>
        )}

        <section className="hidden p-4 md:block">
          <h3 className="text-eyebrow pb-3">Keys</h3>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs text-muted-foreground">
            {KEYS.map(([key, label]) => (
              <li key={key} className="flex items-center justify-between">
                {label} <Kbd>{key}</Kbd>
              </li>
            ))}
          </ul>
        </section>
      </PopoverContent>
    </Popover>
  );
}

const Section = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <section className="flex flex-col gap-3 p-4">
    <h3 className="text-eyebrow">{title}</h3>
    {children}
  </section>
);

const Row = ({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor?: string;
  children: React.ReactNode;
}) => (
  <div className="flex min-h-9 items-center justify-between gap-3">
    <Label htmlFor={htmlFor}>{label}</Label>
    {children}
  </div>
);
