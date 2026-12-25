"use client";

import { useId } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocalStorage } from "usehooks-ts";
import { fetchSpeechOptions } from "@/app/(app)/entities/actions";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DEFAULT_SPEECH_STYLE,
  pickVoiceForLanguage,
  sortVoicesForLanguage,
  SPEECH_SPEEDS,
  speechAliasLabel,
  speechModelLabel,
  speechSpeedLabel,
  speechStyleLabel,
  speechVoiceLabel,
  voiceCatalogFor,
  type SpeechOptions,
} from "@/lib/audio/speech-options";

/** Who reads, in which language and how. */
export type SpeechChoice = {
  language: string;
  voice: string;
  style: string;
  model: string;
  speed: number;
};

/** What was used last, so a chapter can be recorded verse after verse. */
export type AudioPrefs = {
  model?: string;
  style?: string;
  speed?: number;
  /** Voice per speech language. */
  voices?: Record<string, string>;
};
const LS_VERSE_AUDIO_PREFS = "verse-audio-prefs";

/** The remembered voice settings, and a way to remember new ones. */
export function useAudioPrefs() {
  const [prefs, setPrefs] = useLocalStorage<AudioPrefs>(
    LS_VERSE_AUDIO_PREFS,
    {},
  );
  const remember = ({ language, voice, style, model, speed }: SpeechChoice) =>
    setPrefs((old) => ({
      model,
      style,
      speed,
      voices: { ...old.voices, [language]: voice },
    }));
  return [prefs, remember] as const;
}

/** Models, voices, styles and languages of the speech server. */
export const useSpeechOptions = () =>
  useQuery({
    queryKey: ["speechOptions"],
    queryFn: () => fetchSpeechOptions(),
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

/** The wanted style when the model has it, else its neutral or first one. */
const pickStyle = (styles: string[], wanted?: string) =>
  [wanted, DEFAULT_SPEECH_STYLE].find(
    (s): s is string => !!s && styles.includes(s),
  ) ??
  styles[0] ??
  "";

/** What to start with for a language: what was used last, where it fits. */
export function initialSpeechChoice(
  options: SpeechOptions,
  language: string,
  prefs: AudioPrefs,
): SpeechChoice {
  const model = options.models.some((m) => m.id === prefs.model)
    ? prefs.model!
    : options.defaultModel;
  const catalog = voiceCatalogFor(options, model);
  return {
    language,
    model,
    voice: pickVoiceForLanguage(catalog, language, prefs.voices?.[language]),
    style: pickStyle(catalog.styles, prefs.style),
    speed: SPEECH_SPEEDS.includes(prefs.speed ?? 1) ? (prefs.speed ?? 1) : 1,
  };
}

const SELECT_TRIGGER = "h-10 w-full [&>span]:truncate";
const SELECT_CONTENT = "max-h-72 max-w-[calc(100vw-2rem)]";

/** Language, voice, style, model and speed, from what the server offers. */
export default function SpeechChoiceFields({
  options,
  value,
  onChange,
  prefs,
  available,
  disabled,
}: {
  options: SpeechOptions;
  value: SpeechChoice;
  onChange: (choice: SpeechChoice) => void;
  prefs: AudioPrefs;
  /** Languages the text exists in: listed first and marked */
  available: Set<string>;
  disabled?: boolean;
}) {
  const id = useId();
  const { language, voice, style, model, speed } = value;

  const languages = options.languages.filter((l) => l.code !== "auto");
  const languageChoices = [
    ...languages.filter((l) => available.has(l.code)),
    ...languages.filter((l) => !available.has(l.code)),
  ];
  // voices and styles differ between models
  const catalog = voiceCatalogFor(options, model);
  const voices = sortVoicesForLanguage(catalog.voices, language);
  const aliases = Object.entries(catalog.aliases);
  const { styles } = catalog;

  const changeLanguage = (code: string) =>
    onChange({
      ...value,
      language: code,
      voice: pickVoiceForLanguage(catalog, code, prefs.voices?.[code]),
    });

  const changeModel = (next: string) => {
    const nextCatalog = voiceCatalogFor(options, next);
    const known =
      nextCatalog.voices.some((v) => v.name === voice) ||
      voice in nextCatalog.aliases;
    onChange({
      ...value,
      model: next,
      voice: known
        ? voice
        : pickVoiceForLanguage(nextCatalog, language, prefs.voices?.[language]),
      style: nextCatalog.styles.includes(style)
        ? style
        : pickStyle(nextCatalog.styles, prefs.style),
    });
  };

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-language`}>Language / script</Label>
        <Select
          value={language}
          onValueChange={changeLanguage}
          disabled={disabled}
        >
          <SelectTrigger id={`${id}-language`} className={SELECT_TRIGGER}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent className={SELECT_CONTENT}>
            {languageChoices.map((l) => (
              <SelectItem key={l.code} value={l.code}>
                {l.name}
                {available.has(l.code) ? " ✓ (on verse)" : ""}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-voice`}>Voice</Label>
        <Select
          value={voice}
          onValueChange={(v) => onChange({ ...value, voice: v })}
          disabled={disabled}
        >
          <SelectTrigger id={`${id}-voice`} className={SELECT_TRIGGER}>
            <SelectValue placeholder="Choose a voice" />
          </SelectTrigger>
          <SelectContent className={SELECT_CONTENT}>
            {voices.length > 0 && (
              <SelectGroup>
                <SelectLabel>Voices</SelectLabel>
                {voices.map((v) => (
                  <SelectItem key={v.name} value={v.name}>
                    {speechVoiceLabel(v)}
                  </SelectItem>
                ))}
              </SelectGroup>
            )}
            {aliases.length > 0 && (
              <SelectGroup>
                <SelectLabel>OpenAI names</SelectLabel>
                {aliases
                  .filter(([alias]) => !voices.some((v) => v.name === alias))
                  .map(([alias, target]) => (
                    <SelectItem key={alias} value={alias}>
                      {speechAliasLabel(alias, target)}
                    </SelectItem>
                  ))}
              </SelectGroup>
            )}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-style`}>Delivery style / mood</Label>
        <Select
          value={style}
          onValueChange={(v) => onChange({ ...value, style: v })}
          disabled={disabled || styles.length === 0}
        >
          <SelectTrigger id={`${id}-style`} className={SELECT_TRIGGER}>
            <SelectValue
              placeholder={
                styles.length ? undefined : "Not offered by this model"
              }
            />
          </SelectTrigger>
          <SelectContent className={SELECT_CONTENT}>
            {styles.map((s) => (
              <SelectItem key={s} value={s}>
                {speechStyleLabel(s)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-model`}>Model</Label>
          <Select value={model} onValueChange={changeModel} disabled={disabled}>
            <SelectTrigger id={`${id}-model`} className={SELECT_TRIGGER}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent className={SELECT_CONTENT}>
              {options.models.map((m) => (
                <SelectItem key={m.id} value={m.id} title={m.description}>
                  {speechModelLabel(m)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-speed`}>Speed</Label>
          <Select
            value={String(speed)}
            onValueChange={(v) => onChange({ ...value, speed: Number(v) })}
            disabled={disabled}
          >
            <SelectTrigger id={`${id}-speed`} className={SELECT_TRIGGER}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent className={SELECT_CONTENT}>
              {SPEECH_SPEEDS.map((s) => (
                <SelectItem key={s} value={String(s)}>
                  {speechSpeedLabel(s)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
