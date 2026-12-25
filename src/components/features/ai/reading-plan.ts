import { toSpokenVerse } from "@/lib/audio/speech-options";
import { hasIndicScript, splitForSpeech, toSpeakable } from "@/lib/speech-text";
import type { SpeechSettings } from "./use-speech-settings";

/** The most the voice server is asked to read at once (/api/ai/speak). */
const MAX_PIECE = 1500;

export type ReadingPlan = {
  /** What is read, one request each */
  pieces: string[];
  /** Read by the speech server; else by the device */
  server: boolean;
  /** "" leaves model and voice to the app's default */
  model: string;
  voice: string;
};

/**
 * Who reads a text, and in which pieces. A verse is read by the voice chosen
 * for verses, which gets it whole and with its lines, as the metre depends on
 * them. A verse shown in English is a translation and read like other texts.
 */
export function planReading(
  text: string,
  settings: SpeechSettings,
  serverAvailable: boolean,
  isVerse = false,
): ReadingPlan {
  const verse = isVerse && hasIndicScript(text);
  const ownVoice = verse && !!settings.verseModel;
  const whole = verse ? toSpokenVerse(text) : "";
  return {
    pieces:
      whole && whole.length <= MAX_PIECE
        ? [whole]
        : splitForSpeech(toSpeakable(text)),
    server:
      serverAvailable && (ownVoice || settings.outputEngine === "server"),
    model: ownVoice ? settings.verseModel : settings.serverModel,
    voice: ownVoice ? settings.verseVoice : settings.serverVoice,
  };
}
