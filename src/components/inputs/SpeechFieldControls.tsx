"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown, Mic, Square, Volume2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import { useDictation } from "@/components/features/ai/use-dictation";
import {
  useReadAloud,
  type ReadingOnOptions,
} from "@/components/features/ai/use-read-aloud";
import { useSpeechSettings } from "@/components/features/ai/use-speech-settings";
import { usePlayback } from "@/hooks/use-audio-queue";
import { speechLangForApp, speechSpeedLabel } from "@/lib/audio/speech-options";
import { setFieldValue, type TextField } from "@/lib/dom/field-value";
import {
  convertTextSmart,
  getSchemeOption,
} from "@/lib/sanscript/transliteration";
import { nextSpokenPart } from "@/lib/speech-text";
import { cn } from "@/lib/utils";

/** Typing pauses this long before an unfinished phrase is read. */
const IDLE_MS = 1200;
const SPEEDS = [0.75, 1, 1.25, 1.5];

// Browsers rarely recognise Sanskrit; Hindi hears and writes Devanagari.
const BROWSER_SPEECH_LANG: Record<string, string> = { sa: "hi-IN", en: "en-IN" };

/** Voices read scripts, not transliteration schemes: "rAmaH" → "रामः". */
const speakableText = (text: string, language?: string) => {
  const scheme = getSchemeOption(language);
  return scheme?.kind === "roman"
    ? convertTextSmart(text, "SAN", language)
    : text;
};

export function useSpeechServers() {
  const { data } = useQuery({
    queryKey: ["speechServers"],
    queryFn: async () => {
      const res = await fetch("/api/ai/speak");
      if (!res.ok) throw new Error("Request failed");
      return (await res.json()) as { transcribe: boolean; speak: boolean };
    },
    staleTime: 5 * 60 * 1000,
  });
  return data ?? { transcribe: false, speak: false };
}

/** Reads a piece of text aloud with the voice chosen in the voice settings. */
export function useSpeakText() {
  const servers = useSpeechServers();
  const [settings, updateSettings] = useSpeechSettings();
  const reader = useReadAloud(settings, servers.speak);
  const player = usePlayback();
  const { error, notice } = reader;
  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);
  useEffect(() => {
    if (notice) toast.info(notice);
  }, [notice]);
  /** Lets audio start later on and quiets the music player. */
  const takeTurn = () => {
    reader.prime();
    if (player.isPlaying) player.pause();
  };
  return {
    ...reader,
    servers,
    settings,
    updateSettings,
    /** Call from a click, or the browser may not let it speak. */
    say: (key: string, text: string, language?: string) => {
      takeTurn();
      return reader.speak(key, speakableText(text, language));
    },
    /** Reads text after text with this device's voice; also from a click. */
    sayOn: ({ next, ...options }: ReadingOnOptions, language?: string) => {
      takeTurn();
      return reader.readOn({
        ...options,
        next: () => {
          const item = next();
          return item && { ...item, text: speakableText(item.text, language) };
        },
      });
    },
  };
}

interface SpeechFieldControlsProps {
  fieldRef: React.RefObject<TextField | null>;
  /** Script of the field (SAN, TEL, ITRANS...); "NONE" or unset: unknown. */
  language?: string;
  /** Offer to read the text; off leaves the microphone alone. */
  reads?: boolean;
  /** Offer to read along while typing. Meant for longer texts. */
  live?: boolean;
  /** The phonetic keyboard is on: Latin letters are words in the making. */
  composing?: boolean;
  className?: string;
}

/**
 * Lets a text field listen and speak: dictation at the caret, reading the
 * text (or the selected part) aloud, and reading along while it is typed.
 * Audio starts as soon as the voice server has produced the first of it.
 */
export default function SpeechFieldControls({
  fieldRef,
  language,
  reads = true,
  live = false,
  composing = false,
  className,
}: SpeechFieldControlsProps) {
  const key = useId();
  const voice = useSpeakText();
  const { append, settings, updateSettings, speakingKey, supported } = voice;
  const speaking = speakingKey === key;
  const [readAlong, setReadAlong] = useState(false);

  /* ---------- dictation ---------- */

  const speechLang = speechLangForApp(language);
  const listenSettings = useMemo(
    () =>
      speechLang
        ? {
            ...settings,
            inputLang:
              BROWSER_SPEECH_LANG[speechLang] ?? `${speechLang}-IN`,
            sttLang: speechLang,
          }
        : settings,
    [settings, speechLang],
  );
  const around = useRef({ before: "", after: "" });
  const insert = (heard: string) => {
    const field = fieldRef.current;
    if (!field) return;
    const text = getSchemeOption(language)
      ? convertTextSmart(heard, language!)
      : heard;
    const { before, after } = around.current;
    setFieldValue(field, before + text + after, before.length + text.length);
  };
  const dictation = useDictation(
    listenSettings,
    voice.servers.transcribe,
    insert,
    () => fieldRef.current?.focus(),
  );
  useEffect(() => {
    if (dictation.error) toast.error(dictation.error);
  }, [dictation.error]);

  const toggleDictation = () => {
    if (dictation.state === "listening") return dictation.stop();
    const field = fieldRef.current;
    if (!field) return;
    voice.stop();
    const from = field.selectionStart ?? field.value.length;
    const to = field.selectionEnd ?? from;
    const before = field.value.slice(0, from);
    around.current = {
      before: before && !/\s$/.test(before) ? `${before} ` : before,
      after: field.value.slice(to),
    };
    dictation.start();
  };

  /* ---------- reading ---------- */

  const selection = () => {
    const field = fieldRef.current;
    if (!field) return "";
    return field.value.slice(
      field.selectionStart ?? 0,
      field.selectionEnd ?? 0,
    );
  };

  const read = (text: string) => {
    if (!text.trim()) {
      toast.info("There is nothing to read yet");
      return;
    }
    void voice.say(key, text, language);
  };

  // read along: phrases are queued as they are finished
  useEffect(() => {
    const field = fieldRef.current;
    if (!readAlong || !field) return;
    let previous = field.value;
    let spoken = previous.length;
    let timer: ReturnType<typeof setTimeout>;
    const take = (idle: boolean) => {
      const current = field.value;
      const next = nextSpokenPart(previous, current, spoken, idle);
      previous = current;
      spoken = next.spoken;
      if (next.text) void append(key, speakableText(next.text, language));
    };
    const onInput = () => {
      clearTimeout(timer);
      take(false);
      timer = setTimeout(() => {
        // a word still in Latin letters is about to be turned into script
        if (composing && /[A-Za-z][^\s]*$/.test(field.value)) return;
        take(true);
      }, IDLE_MS);
    };
    field.addEventListener("input", onInput);
    field.addEventListener("tribute-replaced", onInput);
    return () => {
      clearTimeout(timer);
      field.removeEventListener("input", onInput);
      field.removeEventListener("tribute-replaced", onInput);
    };
  }, [readAlong, append, key, language, composing, fieldRef]);

  const listening = dictation.state === "listening";

  return (
    <div className={cn("flex shrink-0 items-center", className)}>
      {dictation.available && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className={cn(
            "size-8 text-muted-foreground",
            listening && "animate-pulse text-destructive",
          )}
          disabled={dictation.state === "transcribing"}
          aria-pressed={listening}
          title={listening ? "Stop dictating" : "Dictate"}
          aria-label={listening ? "Stop dictating" : "Dictate"}
          onClick={toggleDictation}
        >
          {dictation.state === "transcribing" ? (
            <Spinner className="size-4" />
          ) : (
            <Mic className="size-4" />
          )}
        </Button>
      )}
      {reads && supported && (
        <>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className={cn(
              "size-8 text-muted-foreground",
              (speaking || readAlong) && "text-primary",
            )}
            title={speaking ? "Stop reading" : "Read aloud"}
            aria-label={speaking ? "Stop reading" : "Read aloud"}
            // keeps the selection in the field, which is what gets read
            onMouseDown={(e) => e.preventDefault()}
            onClick={() =>
              speaking
                ? voice.stop()
                : read(selection() || (fieldRef.current?.value ?? ""))
            }
          >
            {speaking ? (
              <Square className="size-3.5 fill-current" />
            ) : (
              <Volume2 className="size-4" />
            )}
          </Button>
          {live && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-5 text-muted-foreground"
                  title="Reading options"
                  aria-label="Reading options"
                >
                  <ChevronDown className="size-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuItem
                  onSelect={() => read(fieldRef.current?.value ?? "")}
                >
                  Read everything
                </DropdownMenuItem>
                <DropdownMenuCheckboxItem
                  checked={readAlong}
                  onCheckedChange={(on) => {
                    if (on) voice.prime();
                    else voice.stop();
                    setReadAlong(on);
                  }}
                >
                  Read as I type
                </DropdownMenuCheckboxItem>
                <DropdownMenuSeparator />
                <DropdownMenuLabel>Speed</DropdownMenuLabel>
                <DropdownMenuRadioGroup
                  value={String(settings.rate)}
                  onValueChange={(rate) =>
                    updateSettings({ rate: Number(rate) })
                  }
                >
                  {SPEEDS.map((speed) => (
                    <DropdownMenuRadioItem key={speed} value={String(speed)}>
                      {speechSpeedLabel(speed)}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </>
      )}
    </div>
  );
}
