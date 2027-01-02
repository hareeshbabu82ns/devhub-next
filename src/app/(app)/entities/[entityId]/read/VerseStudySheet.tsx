"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BookA,
  Bookmark,
  Copy,
  ExternalLink,
  NotebookPen,
  Sparkles,
  Workflow,
} from "lucide-react";
import { toast } from "sonner";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import EntityAnnotations from "@/components/blocks/EntityAnnotations";
import EntityPlayground from "@/components/blocks/EntityPlayground";
import AskAIChat from "@/components/features/ai/AskAIChat";
import { bookmarkEntity, readEntity } from "@/app/(app)/entities/actions";
import { openDictionaryPopup, verseWordTokens } from "@/lib/dictionary/popup-event";
import {
  readableMeaning,
  readableText,
  textToCopy,
  verseParts,
} from "@/lib/reader";
import { cn } from "@/lib/utils";
import type { LoadedVerse } from "./VerseRow";
import { fontOf } from "./titles";

export type VerseStudyTab = "notes" | "ai" | "words";

const AI_PROMPTS = [
  "Explain this verse simply",
  "Give a word-by-word breakdown",
  "What traditional commentaries say about this verse?",
];

interface VerseStudySheetProps {
  verse: LoadedVerse | null;
  reference: string;
  href: string;
  language: string;
  meaningLanguage: string | null;
  tab: VerseStudyTab;
  onTabChange: (tab: VerseStudyTab) => void;
  onClose: () => void;
}

export default function VerseStudySheet({
  verse,
  reference,
  href,
  language,
  meaningLanguage,
  tab,
  onTabChange,
  onClose,
}: VerseStudySheetProps) {
  const queryClient = useQueryClient();
  const [aiDraft, setAiDraft] = useState<{ text: string; at: number } | null>(
    null,
  );
  const [playgroundOpen, setPlaygroundOpen] = useState(false);

  const mainText = useMemo(
    () => (verse ? verseParts(readableText(verse.text, language)) : null),
    [verse, language],
  );
  const meaningText = useMemo(
    () =>
      verse && meaningLanguage
        ? readableMeaning(verse.meaning, meaningLanguage)
        : "",
    [verse, meaningLanguage],
  );
  const wordTokens = useMemo(
    () => (mainText?.text ? verseWordTokens(mainText.text) : []),
    [mainText],
  );

  // Loaded lazily only when the drawer opens for a verse
  const { data: meta } = useQuery({
    queryKey: ["entity", verse?.id, "reader-meta"],
    queryFn: () => readEntity(verse!.id, language),
    enabled: !!verse,
    staleTime: 60_000,
  });

  const bookmarked = meta?.bookmarked ?? false;

  const { mutate: toggleBookmark, isPending: bookmarking } = useMutation({
    mutationFn: () => bookmarkEntity(verse!.id, !bookmarked),
    onSuccess: (res) => {
      toast.success(res?.bookmarked ? "Bookmark added" : "Bookmark removed");
      void queryClient.invalidateQueries({
        queryKey: ["entity", verse?.id, "reader-meta"],
      });
      void queryClient.invalidateQueries({ queryKey: ["bookmarks"] });
    },
    onError: () => toast.error("Could not update bookmark"),
  });

  const copyVerse = async () => {
    if (!verse || !mainText) return;
    const shareUrl = `${window.location.origin}${href}`;
    const words = [mainText.speaker, mainText.text, meaningText]
      .filter(Boolean)
      .join("\n\n");
    const payload = `${textToCopy(words)}\n\n${reference} — ${shareUrl}`;
    try {
      await navigator.clipboard.writeText(payload);
      toast.success("Verse copied");
    } catch {
      toast.error("Could not copy verse");
    }
  };

  if (!verse || !mainText) return null;

  return (
    <>
      <Sheet open={!!verse} onOpenChange={(open) => !open && onClose()}>
        <SheetContent
          side="right"
          className="flex h-dvh w-full max-w-xl flex-col gap-0 p-0 sm:max-w-xl"
        >
          <SheetHeader className="shrink-0 space-y-2 border-b px-4 py-3 text-left">
            <div className="flex items-start justify-between gap-2 pr-8">
              <div className="min-w-0">
                <div className="text-eyebrow">Verse Study</div>
                <SheetTitle className="font-display text-xl leading-tight">
                  {reference}
                </SheetTitle>
                <SheetDescription
                  className={cn(
                    "mt-1 line-clamp-2 text-xs text-muted-foreground",
                    fontOf(language),
                  )}
                >
                  {mainText.text}
                </SheetDescription>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <Button
                variant={bookmarked ? "secondary" : "outline"}
                size="sm"
                className="h-8 gap-1.5"
                disabled={bookmarking}
                onClick={() => toggleBookmark()}
              >
                <Bookmark
                  className={cn("size-3.5", bookmarked && "fill-current text-primary")}
                />
                {bookmarked ? "Bookmarked" : "Bookmark"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-8 gap-1.5"
                onClick={() => void copyVerse()}
              >
                <Copy className="size-3.5" />
                Copy
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-8 gap-1.5"
                asChild
              >
                <Link href={`/entities/${verse.id}/analyze`}>
                  <Workflow className="size-3.5" />
                  Analyze
                </Link>
              </Button>
              <Button variant="ghost" size="sm" className="h-8 gap-1.5 ml-auto" asChild>
                <Link href={href}>
                  <ExternalLink className="size-3.5" />
                  Open page
                </Link>
              </Button>
            </div>
          </SheetHeader>

          <Tabs
            value={tab}
            onValueChange={(value) => onTabChange(value as VerseStudyTab)}
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="shrink-0 border-b px-4 py-2">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="notes" className="gap-1.5 text-xs sm:text-sm">
                  <NotebookPen className="size-3.5" />
                  Notes
                </TabsTrigger>
                <TabsTrigger value="ai" className="gap-1.5 text-xs sm:text-sm">
                  <Sparkles className="size-3.5" />
                  Ask AI
                </TabsTrigger>
                <TabsTrigger value="words" className="gap-1.5 text-xs sm:text-sm">
                  <BookA className="size-3.5" />
                  Words
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent
              value="notes"
              className="mt-0 min-h-0 flex-1 overflow-y-auto px-4 py-4"
            >
              <EntityAnnotations entityId={verse.id} />
            </TabsContent>

            <TabsContent
              value="ai"
              className="mt-0 flex min-h-0 flex-1 flex-col overflow-hidden px-4 pb-3 pt-2"
            >
              <div className="flex shrink-0 flex-wrap gap-1.5 pb-2">
                {AI_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => setAiDraft({ text: prompt, at: Date.now() })}
                    className="rounded-full border border-border/80 bg-muted/40 px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
              <AskAIChat
                key={verse.id}
                scopeId={verse.id}
                scopeLabel={reference}
                draft={aiDraft}
                className="min-h-0 flex-1"
              />
            </TabsContent>

            <TabsContent
              value="words"
              className="mt-0 min-h-0 flex-1 overflow-y-auto px-4 py-4"
            >
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium">Tap a word to look it up</h3>
                  <p className="text-xs text-muted-foreground">
                    Opens the quick dictionary across all installed lexicons. You can
                    also double-click any word directly in the Reader.
                  </p>
                </div>
                {wordTokens.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {wordTokens.map((word) => (
                      <button
                        key={word}
                        type="button"
                        onClick={() => openDictionaryPopup(word)}
                        className={cn(
                          "rounded-md border border-border/70 bg-card px-2.5 py-1.5 text-sm transition-colors hover:border-primary/50 hover:bg-primary/5 hover:text-primary",
                          fontOf(language),
                        )}
                      >
                        {word}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No words available in this script.
                  </p>
                )}

                <div className="flex flex-wrap gap-2 border-t pt-4">
                  <Button size="sm" className="gap-1.5" asChild>
                    <Link href={`/entities/${verse.id}/analyze`}>
                      <Workflow className="size-4" />
                      Open Analysis Studio
                    </Link>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5"
                    onClick={() => setPlaygroundOpen(true)}
                  >
                    <Workflow className="size-4" />
                    Classic Lab
                  </Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </SheetContent>
      </Sheet>

      <EntityPlayground
        entityId={verse.id}
        text={mainText.text}
        open={playgroundOpen}
        onOpenChange={setPlaygroundOpen}
      />
    </>
  );
}
