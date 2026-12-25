"use client";

import { useCallback, useMemo } from "react";
import { useAtom } from "jotai";
import { atomWithStorage } from "jotai/utils";

export type SpeechSettings = {
  /** auto: the speech server when there is one, else the browser */
  inputEngine: "auto" | "browser" | "server";
  /** BCP 47 tag; "" follows the browser's language */
  inputLang: string;
  /**
   * language for the speech server: a code it lists, "auto" to let it
   * detect, or "" to follow `inputLang`
   */
  sttLang: string;
  /** transcribing model on the speech server; "" uses its default */
  sttModel: string;
  /** script of the transcript (native, mixed, romanised); "" = default */
  sttMode: string;
  /** send the question as soon as speaking ends */
  autoSend: boolean;
  /** server: the speech server first, the browser's voices as fallback */
  outputEngine: "browser" | "server";
  /** voice on the speech server; "" uses the server's default */
  serverVoice: string;
  /** model on the speech server; "" uses the server's default */
  serverModel: string;
  /** model for reading verses; "" reads them like everything else */
  verseModel: string;
  /** voice of `verseModel`; "" uses its default */
  verseVoice: string;
  /** a browser voice; "" picks one per language */
  voiceURI: string;
  rate: number;
  /** read each new answer aloud when it finishes */
  autoRead: boolean;
};

export const DEFAULT_SPEECH_SETTINGS: SpeechSettings = {
  inputEngine: "auto",
  inputLang: "",
  sttLang: "",
  sttModel: "",
  sttMode: "",
  autoSend: false,
  outputEngine: "server",
  serverVoice: "",
  serverModel: "",
  verseModel: "",
  verseVoice: "",
  voiceURI: "",
  rate: 1,
  autoRead: false,
};

export const INPUT_LANGUAGES = [
  { value: "", label: "Browser language" },
  { value: "en-IN", label: "English (India)" },
  { value: "en-US", label: "English (US)" },
  { value: "hi-IN", label: "Hindi" },
  { value: "te-IN", label: "Telugu" },
  { value: "sa-IN", label: "Sanskrit" },
  { value: "kn-IN", label: "Kannada" },
  { value: "ta-IN", label: "Tamil" },
];

const KEY = "ask-ai:speech-settings";

const settingsAtom = atomWithStorage<Partial<SpeechSettings>>(KEY, {});

/**
 * Voice preferences, kept in this browser only. Shared by Ask AI and every
 * text field that can listen or speak, so a change applies everywhere.
 */
export function useSpeechSettings() {
  const [saved, setSaved] = useAtom(settingsAtom);
  const settings = useMemo<SpeechSettings>(
    () => ({ ...DEFAULT_SPEECH_SETTINGS, ...saved }),
    [saved],
  );
  const update = useCallback(
    (patch: Partial<SpeechSettings>) =>
      setSaved((current) => ({ ...current, ...patch })),
    [setSaved],
  );
  return [settings, update] as const;
}

/** The language sent to the speech server; undefined lets it detect. */
export const serverInputLang = (settings: SpeechSettings) => {
  const lang = settings.sttLang || settings.inputLang.split("-")[0];
  return lang && lang !== "auto" ? lang : undefined;
};
