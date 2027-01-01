"use client";

import { memo, useMemo } from "react";
import Link from "next/link";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Copy,
  ExternalLink,
  NotebookPen,
  Play,
  Sparkles,
  Square,
  Volume2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import type { ReaderVerse } from "@/lib/db/reader";
import { openDictionaryPopup } from "@/lib/dictionary/popup-event";
import {
  readableMeaning,
  readableText,
  textInScript,
  textToCopy,
  verseParts,
} from "@/lib/reader";
import { cn } from "@/lib/utils";
import { fontOf } from "./titles";
import type { VerseStudyTab } from "./VerseStudySheet";

export type LoadedVerse = ReaderVerse & {
  /** Position among all verses */
  index: number;
  section: number;
};

/** Scripts in Latin letters, set as such: a serif, slanted */
const LATIN = new Set(["IAST", "ITRANS", "SLP1", "ENG"]);

/**
 * One verse: its number in the margin, who speaks above it, the verse, and
 * below it the second script and the meaning, each in a face of its own.
 * What can be done with it shows up beside the verse being read or pointed at.
 */
const VerseRow = memo(function VerseRow({
  verse,
  href,
  language,
  secondScript,
  meaningLanguage,
  size,
  spacing,
  centered,
  state,
  preparing,
  canSpeak,
  onToggle,
  onStudy,
}: {
  verse: LoadedVerse;
  href: string;
  language: string;
  secondScript: string;
  /** null hides the meaning */
  meaningLanguage: string | null;
  size: number;
  spacing: number;
  centered: boolean;
  state: "heard" | "current" | "idle";
  /** About to be heard: its audio is loading or being recorded */
  preparing: boolean;
  canSpeak: boolean;
  onToggle: (verse: LoadedVerse) => void;
  onStudy?: (verse: LoadedVerse, tab: VerseStudyTab) => void;
}) {
  const main = useMemo(
    () => verseParts(readableText(verse.text, language)),
    [verse.text, language],
  );
  const second = useMemo(() => {
    const text =
      secondScript && secondScript !== language
        ? textInScript(verse.text, secondScript)
        : null;
    return text ? verseParts(text) : null;
  }, [verse.text, secondScript, language]);
  const meaning = meaningLanguage
    ? readableMeaning(verse.meaning, meaningLanguage)
    : "";
  const heard = state === "heard";
  const number = main.number || String(verse.number);

  const handleWordDoubleClick = () => {
    const selected = window.getSelection()?.toString().trim();
    if (selected) openDictionaryPopup(selected);
  };

  const handleCopy = async () => {
    const payload = textToCopy(
      [main.speaker, main.text, meaning].filter(Boolean).join("\n\n"),
    );
    if (!payload) return;
    try {
      await navigator.clipboard.writeText(payload);
      toast.success(`Verse ${number} copied`);
    } catch {
      toast.error("Could not copy verse");
    }
  };

  return (
    <article
      aria-label={`Verse ${number}`}
      aria-current={state !== "idle" ? "true" : undefined}
      className={cn(
        "group grid grid-cols-[minmax(0,1fr)_auto] gap-x-2 rounded-md px-2 py-5 transition-colors @2xl/reader:grid-cols-[3rem_minmax(0,1fr)_3rem] @2xl/reader:py-7",
        heard && "bg-primary/5 shadow-[inset_2px_0_0_var(--primary)]",
      )}
    >
      <span
        className={cn(
          "self-center font-mono text-xs tabular-nums transition-colors @2xl/reader:self-baseline @2xl/reader:text-right",
          state === "idle" ? "text-muted-foreground" : "text-primary",
        )}
      >
        {number}
      </span>
      <div
        className={cn(
          "flex h-8 items-center justify-end transition-opacity focus-within:opacity-100 group-hover:opacity-100 @2xl/reader:order-3 @2xl/reader:h-auto @2xl/reader:flex-col @2xl/reader:justify-start",
          state === "idle" && "opacity-0 [@media(hover:none)]:opacity-40",
        )}
      >
        {(verse.audio || canSpeak) && (
          <Button
            variant="ghost"
            size="icon"
            className={cn("size-8", heard && "text-primary")}
            title={
              heard
                ? "Stop"
                : verse.audio
                  ? "Play from here"
                  : "Read aloud from here"
            }
            aria-label={heard ? "Stop" : `Listen from verse ${number}`}
            onClick={() => onToggle(verse)}
          >
            {preparing ? (
              <Spinner className="size-4" />
            ) : heard ? (
              <Square className="size-3.5 fill-current" />
            ) : verse.audio ? (
              <Play className="size-4" />
            ) : (
              <Volume2 className="size-4" />
            )}
          </Button>
        )}
        {onStudy && (
          <>
            <Button
              variant="ghost"
              size="icon"
              className="size-8 text-muted-foreground hover:text-primary"
              title="Notes & commentaries"
              aria-label={`Notes and commentaries for verse ${number}`}
              onClick={() => onStudy(verse, "notes")}
            >
              <NotebookPen className="size-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="size-8 text-muted-foreground hover:text-primary"
              title="Ask AI about this verse"
              aria-label={`Ask AI about verse ${number}`}
              onClick={() => onStudy(verse, "ai")}
            >
              <Sparkles className="size-3.5" />
            </Button>
          </>
        )}
        <Button
          variant="ghost"
          size="icon"
          className="size-8 text-muted-foreground"
          title="Copy verse"
          aria-label={`Copy verse ${number}`}
          onClick={() => void handleCopy()}
        >
          <Copy className="size-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="size-8 text-muted-foreground"
          title="Open this verse"
          aria-label={`Open verse ${number}`}
          asChild
        >
          <Link href={href}>
            <ExternalLink className="size-3.5" />
          </Link>
        </Button>
      </div>
      <div
        className={cn(
          "col-span-2 min-w-0 self-baseline @2xl/reader:order-2 @2xl/reader:col-span-1",
          centered && "text-center",
        )}
      >
        {main.speaker && (
          <p
            className={cn("break-words text-primary", fontOf(language))}
            style={{ fontSize: Math.round(size * 0.8), lineHeight: spacing }}
          >
            {main.speaker}
          </p>
        )}
        {main.text && (
          <p
            onDoubleClick={handleWordDoubleClick}
            title="Double-click a word to look it up in the dictionary"
            className={cn(
              "whitespace-pre-line break-words selection:bg-primary/20",
              fontOf(language),
            )}
            style={{ fontSize: size, lineHeight: spacing }}
          >
            {main.text}
          </p>
        )}
        {second && (
          <p
            onDoubleClick={handleWordDoubleClick}
            title="Double-click a word to look it up in the dictionary"
            className={cn(
              "whitespace-pre-line break-words pt-3 text-muted-foreground",
              LATIN.has(secondScript)
                ? "font-serif italic"
                : fontOf(secondScript),
            )}
            style={{
              fontSize: Math.round(size * 0.72),
              lineHeight: Math.max(1.5, spacing - 0.2),
            }}
          >
            {[second.speaker, second.text].filter(Boolean).join("\n")}
          </p>
        )}
        {meaning && (
          <div
            className={cn(
              "markdown-content break-words pt-3 text-left text-foreground/75",
              fontOf(meaningLanguage ?? "") || "font-serif",
              centered && "mx-auto max-w-prose",
            )}
            style={{
              fontSize: Math.max(15, Math.round(size * 0.7)),
              lineHeight: 1.65,
            }}
          >
            <Markdown remarkPlugins={[remarkGfm]}>{meaning}</Markdown>
          </div>
        )}
      </div>
    </article>
  );
});

export default VerseRow;
