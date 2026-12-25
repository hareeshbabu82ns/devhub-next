"use client";

import SpeechModelFields from "@/components/features/ai/SpeechModelFields";
import { useSpeechSettings } from "@/components/features/ai/use-speech-settings";
import VerseVoiceFields from "@/components/features/ai/VerseVoiceFields";
import { useSpeechServers } from "@/components/inputs/SpeechFieldControls";

/** Default voices for everything that is read aloud. */
export default function VoiceSettings() {
  const servers = useSpeechServers();
  const [settings, update] = useSpeechSettings();
  if (!servers.speak) return null;
  return (
    <section className="rounded-sm border p-4">
      <h3 className="text-lg font-medium">Reading Aloud</h3>
      <p className="text-sm text-muted-foreground">
        Default voices of the speech server, remembered in this browser.
      </p>
      <div className="grid gap-6 pt-4 sm:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-3">
          <div>
            <h4 className="font-medium">Verses</h4>
            <p className="text-sm text-muted-foreground">
              For verses without a recording in the reading view.
            </p>
          </div>
          <VerseVoiceFields />
        </div>
        <div className="flex min-w-0 flex-col gap-3">
          <div>
            <h4 className="font-medium">Other texts</h4>
            <p className="text-sm text-muted-foreground">
              For answers from Ask AI and text fields.
            </p>
          </div>
          <SpeechModelFields
            model={settings.serverModel}
            voice={settings.serverVoice}
            onChange={({ model, voice }) =>
              update({ serverModel: model, serverVoice: voice })
            }
          />
        </div>
      </div>
    </section>
  );
}
