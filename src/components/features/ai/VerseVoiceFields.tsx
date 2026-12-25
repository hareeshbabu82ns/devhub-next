"use client";

import SpeechModelFields from "./SpeechModelFields";
import { useSpeechSettings } from "./use-speech-settings";

/** Who reads verses aloud. Changed in the reader or in the settings alike. */
export default function VerseVoiceFields() {
  const [settings, update] = useSpeechSettings();
  return (
    <SpeechModelFields
      model={settings.verseModel}
      voice={settings.verseVoice}
      unsetLabel="Same as other texts"
      language="sa"
      onChange={({ model, voice }) =>
        update({ verseModel: model, verseVoice: voice })
      }
    />
  );
}
