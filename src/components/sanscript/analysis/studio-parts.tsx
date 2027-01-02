"use client";

import { useState } from "react";
import Link from "next/link";
import { SquareIcon, Volume2Icon } from "lucide-react";
import AiModelPicker from "@/components/features/ai/AiModelPicker";
import { useAiModels } from "@/components/features/ai/use-ai-models";
import { useSpeakText } from "@/components/inputs/SpeechFieldControls";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LANGUAGES_DDLB } from "@/lib/constants";
import {
  displayTags,
  scriptFont,
  toDisplayScript,
} from "@/lib/slokam-analysis/source";
import { cn } from "@/lib/utils";
import useAnalysisStore from "./analysis-store";

/** The name of a language, from its app code. */
export const languageLabel = (code: string) =>
  LANGUAGES_DDLB.find((l) => l.value === code)?.label ?? code;

/** Meanings are written in a language; IAST and the like are only scripts */
const SCRIPTS_ONLY = ["IAST", "SLP1", "ITRANS"];

export function MeaningLanguageSelect({
  value,
  onChange,
  className,
}: {
  value: string | undefined;
  onChange: (language: string) => void;
  className?: string;
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger
        className={cn("min-w-0", className)}
        aria-label="Language of the meanings"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {LANGUAGES_DDLB.filter(
          (l) => !SCRIPTS_ONLY.includes(l.value) || l.value === value,
        ).map((l) => (
          <SelectItem key={l.value} value={l.value}>
            {l.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** Sanskrit text in the script the reader chose. */
export function Sanskrit({
  children,
  className,
}: {
  children: string;
  className?: string;
}) {
  const scheme = useAnalysisStore((s) => s.doc?.displayScheme);
  const source = useAnalysisStore((s) => s.doc?.sourceLanguage ?? "SAN");
  if (!scheme) return null;
  return (
    <span className={cn(scriptFont(scheme), className)}>
      {toDisplayScript(children, source, scheme)}
    </span>
  );
}

/** Grammar of a word, with Sanskrit terms in the script the reader chose. */
export function GrammarTags({ tags }: { tags: string[] }) {
  const scheme = useAnalysisStore((s) => s.doc?.displayScheme);
  if (!scheme) return null;
  return (
    <span className={scriptFont(scheme)}>
      {displayTags(tags, scheme).join(", ")}
    </span>
  );
}

/**
 * Picks the model for the AI button beside it. All of them share one choice,
 * so a model picked for a word also writes the translation.
 */
export function ModelPicker({
  className,
  disabled,
}: {
  className?: string;
  disabled?: boolean;
}) {
  const { configured } = useAiModels();
  if (configured === false) {
    return (
      <Link
        href="/settings/ai"
        className="text-xs text-muted-foreground underline underline-offset-4"
      >
        Set up an AI model
      </Link>
    );
  }
  return (
    <AiModelPicker
      disabled={disabled}
      className={cn("h-8 w-44 text-xs", className)}
    />
  );
}

/** Reads a piece of Sanskrit aloud; absent where nothing can speak. */
export function SpeakButton({
  text,
  language,
  label,
  className,
}: {
  text: string;
  language: string;
  label: string;
  className?: string;
}) {
  const voice = useSpeakText();
  if (!voice.supported) return null;
  const speaking = voice.speakingKey !== null;
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className={cn("size-8 shrink-0", className)}
      aria-label={speaking ? "Stop reading" : label}
      title={speaking ? "Stop reading" : label}
      onClick={() => {
        if (speaking) voice.stop();
        else void voice.say("text", text, language);
      }}
    >
      {speaking ? <SquareIcon /> : <Volume2Icon />}
    </Button>
  );
}

/** A setting of this page that is remembered in the browser. */
export function useStoredState<T extends string>(
  key: string,
  values: readonly T[],
  initial: T,
): [T, (value: T) => void] {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(key) as T | null;
      return stored && values.includes(stored) ? stored : initial;
    } catch {
      return initial;
    }
  });
  return [
    value,
    (next) => {
      setValue(next);
      try {
        localStorage.setItem(key, next);
      } catch {
        // the choice then only holds until the page is left
      }
    },
  ];
}
