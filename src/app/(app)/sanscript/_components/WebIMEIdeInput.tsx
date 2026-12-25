import React, { useEffect, useRef } from "react";
import WebIME from "webime";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  getImeScheme,
  IME_LANGUAGES_ALL,
  transliterateText,
} from "./utils";
import {
  detectBrahmicScheme,
  safeTransliterate,
} from "@/lib/sanscript/transliteration";
import SpeechFieldControls from "@/components/inputs/SpeechFieldControls";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { SearchIcon } from "lucide-react";
import { useTextSizeAtomValue } from "@/hooks/use-config";
import SanscriptHelpTrigger from "@/components/sanscript/SanscriptHelpTrigger";
import { LANGUAGE_FONT_FAMILY, LANGUAGE_SCHEME_MAP } from "@/lib/constants";
import { useWebIMELanguagePersistence } from "@/hooks/use-webime-language-persistence";
import type { SuggestionProvider } from "@/lib/sanscript/suggestion-provider";
import { StaticSuggestionProvider } from "@/lib/sanscript/static-suggestion-provider";
import { rankAndMergeSuggestions } from "@/lib/sanscript/suggestion-provider";

export interface WebIMEIdeProps extends React.ComponentProps<"input"> {
  containerClassName?: string;
  label?: string;
  /** Language for input transliteration. Use "NONE" to disable transliteration and show text suggestions. */
  language?: string;
  showSearchIcon?: boolean;
  withLanguageSelector?: boolean;
  showHelpIcon?: boolean;
  /** Offer to dictate the text (default: true) */
  withDictation?: boolean;
  /** Target transliteration scheme for output */
  valueAs?: string;
  /** Callback when text changes, includes the processed text and selected language */
  onTextChange?: (value: string, language: string) => void;
  /** localStorage key for persisting language selection (default: "webimeLanguage") */
  storageKey?: string;
  /** Callback when language changes */
  onLanguageChange?: (language: string) => void;
  /** Custom suggestion provider (default: StaticSuggestionProvider) */
  suggestionProvider?: SuggestionProvider;
}

/**
 * WebIMEIdeInput - Enhanced input component with transliteration support
 *
 * Features:
 * - Supports multiple transliteration schemes (Sanskrit, Telugu, etc.)
 * - "None" option for no transliteration with helpful text suggestions
 * - Popup suggestions for common Sanskrit/religious terms
 * - Language selector dropdown
 * - Help icon for transliteration guidance
 * - Smart onTextChange behavior: doesn't trigger during dropdown navigation,
 *   only when user types or makes final selection
 */
const WebIMEIdeInput = React.forwardRef<HTMLInputElement, WebIMEIdeProps>(
  (
    {
      className,
      containerClassName,
      language,
      withLanguageSelector = false,
      showSearchIcon = false,
      showHelpIcon = false,
      withDictation = true,
      valueAs = "itrans_dravidian",
      onTextChange,
      storageKey = "webimeLanguage",
      onLanguageChange,
      suggestionProvider,
      ...props
    },
    _fwdRef,
  ) => {
    const textSize = useTextSizeAtomValue();
    const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);
    const imeRef = useRef<WebIME<Record<string, string>> | null>(null);

    // Use persistence hook for language state management
    const { language: lang, setLanguage } = useWebIMELanguagePersistence(
      language,
      storageKey,
      { validLanguages: IME_LANGUAGES_ALL },
    );

    // Initialize suggestion provider (default to static if not provided)
    const provider = useRef<SuggestionProvider>(
      suggestionProvider || new StaticSuggestionProvider(),
    );

    // Update provider if prop changes
    useEffect(() => {
      if (suggestionProvider) {
        provider.current = suggestionProvider;
      }
    }, [suggestionProvider]);

    // `valueAs` may be a Sanscript scheme ("itrans_dravidian") or an app
    // language code ("TEL"). Codes without a script (ENG) and unknown schemes
    // leave the text as typed instead of throwing.
    const toOutputScheme = (value: string) =>
      safeTransliterate(
        value,
        // text pasted in another script is read as what it is
        getImeScheme(detectBrahmicScheme(value)) ?? getImeScheme(lang) ?? "",
        LANGUAGE_SCHEME_MAP[valueAs] ?? valueAs,
      );

    const report = (value: string) => {
      if (!onTextChange) return;
      onTextChange(lang === "NONE" ? value : toOutputScheme(value), lang);
    };
    // Latest handler, readable from DOM listeners without re-attaching the IME
    const reportRef = useRef(report);
    reportRef.current = report;

    const onChangeHandler = (event: React.ChangeEvent<HTMLInputElement>) => {
      const { value } = event.target;
      clearTimeout(timeoutRef.current);
      if (lang === "NONE") {
        report(value);
        return;
      }
      // The IME opens its suggestions a moment after the key press. While
      // they are open the word is unfinished: picking one reports it.
      timeoutRef.current = setTimeout(() => {
        if (!imeRef.current?.isActive) report(value);
      }, 150);
    };

    const valuesCallbackIME = async (
      text: string,
      cb: (result: Record<string, string>[]) => void,
    ) => {
      if (lang === "NONE") {
        // For "NONE" language, use only suggestion provider (no transliteration)
        try {
          const suggestions = await provider.current.getSuggestions(text, {
            limit: 10,
          });
          const results = suggestions.map((s) => ({
            key: s.key,
            value: s.value,
          }));
          cb(results);
        } catch (error) {
          console.error("Error fetching suggestions:", error);
          cb([]);
        }
        return;
      }

      const imeScheme = getImeScheme(lang);
      if (!imeScheme) return cb([]);

      // For other languages, combine transliteration with suggestions
      const transOut = transliterateText({
        text,
        toScheme: imeScheme,
      });

      // Get additional suggestions from provider
      try {
        const suggestions = await provider.current.getSuggestions(text, {
          language: lang,
          limit: 10,
          fromScheme: imeScheme,
        });

        // Convert transliterations to suggestion format
        const transliterationSuggestions = transOut.map((t) => ({
          key: text,
          value: t,
          source: "transliteration" as const,
        }));

        // Merge and rank suggestions
        const merged = rankAndMergeSuggestions(
          [transliterationSuggestions, suggestions],
          text,
          20,
        );

        // Convert back to WebIME format
        const results = merged.map((s) => ({
          key: s.key,
          value: s.value,
        }));

        cb(results);
      } catch (error) {
        console.error("Error fetching suggestions:", error);
        // Fallback to just transliteration
        const outputItrans = transOut.map((t) => ({
          key: text,
          value: t,
        }));
        cb(outputItrans);
      }
    };

    const textRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
      if (!textRef?.current) return;
      const currentRef = textRef.current;

      // without a script to type in, this is an ordinary input
      if (!getImeScheme(lang)) return () => clearTimeout(timeoutRef.current);

      const ime = new WebIME({
        values: valuesCallbackIME,
        loadingItemTemplate:
          "<span class='p-2 px-4 text-muted-foreground'>Loading...</span>",
        containerClass: "bg-popover rounded-sm shadow-lg p-2 mt-4 z-50",
        itemClass: `text-${textSize} leading-loose tracking-widest flex flex-row gap-2 p-2 px-4 cursor-default`,
        menuItemTemplate: (item) => (item.original as { value: string }).value,
      });

      // The IME writes the chosen word into the field itself, so there is no
      // change event for it: report the whole text as it stands now.
      const handleReplaced = () => {
        clearTimeout(timeoutRef.current);
        reportRef.current(currentRef.value.trim());
      };
      currentRef.addEventListener("tribute-replaced", handleReplaced);
      imeRef.current = ime;
      ime.attach(currentRef as never);

      return () => {
        ime.hideMenu();
        ime.detach(currentRef as never);
        imeRef.current = null;
        currentRef.removeEventListener("tribute-replaced", handleReplaced);
        clearTimeout(timeoutRef.current);
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [lang, textSize]);

    const trailing = (
      <div className="absolute right-1 top-1/2 flex -translate-y-1/2 items-center">
        {withDictation && (
          <SpeechFieldControls fieldRef={textRef} language={lang} reads={false} />
        )}
        {withLanguageSelector && (
          <Select
            value={lang}
            onValueChange={(newLang) => {
              setLanguage(newLang);
              onLanguageChange?.(newLang);
            }}
          >
            <SelectTrigger
              className="h-8 w-[100px] border-0 shadow-none"
              aria-label="Typing language"
              title="Script to type in: rAma becomes రామ or राम"
            >
              <SelectValue placeholder="Type in..." />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {Object.entries(IME_LANGUAGES_ALL).map(([code, { label }]) => (
                  <SelectItem key={code} value={code}>
                    {label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        )}
      </div>
    );

    const languageHelper = <SanscriptHelpTrigger language={lang} />;

    return (
      <div className={cn("relative flex flex-1", containerClassName)}>
        {showSearchIcon && (
          <SearchIcon className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        )}
        <Input
          ref={textRef}
          className={cn(
            // Apply font family only for supported languages, not for "NONE"
            lang !== "NONE" &&
              LANGUAGE_FONT_FAMILY[lang as keyof typeof LANGUAGE_FONT_FAMILY],
            `leading-loose tracking-widest`,
            showSearchIcon && "pl-8",
            withLanguageSelector
              ? withDictation
                ? "pr-[144px]"
                : "pr-[110px]"
              : withDictation && "pr-10",
            className,
          )}
          onChange={onChangeHandler}
          {...props}
        />
        {trailing}
        {showHelpIcon && languageHelper}
      </div>
    );
  },
);

WebIMEIdeInput.displayName = "WebIMEIdeInput";

export default WebIMEIdeInput;
