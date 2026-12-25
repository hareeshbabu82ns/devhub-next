"use client";

import { useEffect, useId } from "react";
import { useSpeechOptions } from "@/components/blocks/SpeechChoiceFields";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  defaultVoiceFor,
  sortVoicesForLanguage,
  speechModelLabel,
  speechVoiceLabel,
  voiceCatalogFor,
} from "@/lib/audio/speech-options";

// Radix Select cannot hold an empty value
const UNSET = "unset";

/**
 * A model of the speech server and one of its voices; "" leaves the choice to
 * the server. Voices differ between models, so a new model gets its own.
 */
export default function SpeechModelFields({
  model,
  voice,
  onChange,
  unsetLabel,
  language,
}: {
  model: string;
  voice: string;
  onChange: (choice: { model: string; voice: string }) => void;
  /** What having no model of its own means, when not the app's default */
  unsetLabel?: string;
  /** Speech language whose voices come first */
  language?: string;
}) {
  const id = useId();
  const { data: options, isLoading } = useSpeechOptions();
  const knowsModel = !!options?.models.some((m) => m.id === model);
  const catalog =
    options && voiceCatalogFor(options, model || options.readingModel);
  const voices = sortVoicesForLanguage(catalog?.voices ?? [], language);
  const knowsVoice =
    voices.some((v) => v.name === voice) || voice in (catalog?.aliases ?? {});

  // a saved model or voice the server no longer has would fail every request
  useEffect(() => {
    if (!options?.live) return;
    if (model && !knowsModel) onChange({ model: "", voice: "" });
    else if (voice && voices.length > 0 && !knowsVoice) {
      onChange({ model, voice: "" });
    }
    // only when the server's lists arrive
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options]);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-model`}>Model</Label>
        <Select
          value={knowsModel ? model : UNSET}
          disabled={!options}
          onValueChange={(v) => {
            const next = v === UNSET ? "" : v;
            onChange({
              model: next,
              voice:
                next && options
                  ? defaultVoiceFor(voiceCatalogFor(options, next))
                  : "",
            });
          }}
        >
          <SelectTrigger id={`${id}-model`} className="h-10 [&>span]:truncate">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="max-h-72 max-w-[calc(100vw-2rem)]">
            <SelectItem value={UNSET}>
              {unsetLabel ??
                `Default${options ? ` (${options.readingModel})` : ""}`}
            </SelectItem>
            {options?.models.map((m) => (
              <SelectItem key={m.id} value={m.id} title={m.description}>
                {speechModelLabel(m)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {/* without a model of its own there is no voice of its own either */}
      {(model || !unsetLabel) && (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-voice`}>Voice</Label>
          <Select
            value={knowsVoice ? voice : UNSET}
            disabled={!options}
            onValueChange={(v) =>
              onChange({ model, voice: v === UNSET ? "" : v })
            }
          >
            <SelectTrigger
              id={`${id}-voice`}
              className="h-10 [&>span]:truncate"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="max-h-72 max-w-[calc(100vw-2rem)]">
              <SelectItem value={UNSET}>Model default</SelectItem>
              {voices.map((v) => (
                <SelectItem key={v.name} value={v.name} title={v.desc}>
                  {speechVoiceLabel(v)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
      {!isLoading && !options?.live && (
        <p className="text-xs text-muted-foreground">
          The speech server did not answer, so its own models may be missing.
        </p>
      )}
    </div>
  );
}
