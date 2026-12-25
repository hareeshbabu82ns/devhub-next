"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useAudioPlayerContext } from "react-use-audio-player";
import { toast } from "sonner";
import { AudioLines, RotateCcw, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/ui/spinner";
import {
  fetchVerseSpeechSource,
  generateAudioForEntity,
} from "@/app/(app)/entities/actions";
import { useLanguageAtomValue } from "@/hooks/use-config";
import { useInvalidateEntities } from "@/hooks/use-entity-invalidation";
import { LANGUAGE_FONT_FAMILY } from "@/lib/constants";
import {
  appLangForSpeech,
  pickSpeechLanguage,
  speechLangsOnVerse,
  verseTextForSpeech,
} from "@/lib/audio/speech-options";
import { cn } from "@/lib/utils";
import DeleteAudioDialog from "./DeleteAudioDialog";
import SpeechChoiceFields, {
  initialSpeechChoice,
  useAudioPrefs,
  useSpeechOptions,
  type SpeechChoice,
} from "./SpeechChoiceFields";

interface GenerateAudioDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entityId: string;
  /** The verse, as shown in the dialog header. */
  title: string;
  subtitle?: string;
  onGenerated?: (audioUrl: string) => void;
}

type Preview = { url: string; autoPlay: boolean };

/**
 * Generates (or regenerates) a verse's recording: the text to read can be
 * edited, and model, language, voice, style and speed chosen from what the
 * speech server offers. The result plays here, in the dialog, and nowhere
 * else; the dialog stays open until "Done".
 *
 * Mount it only while it is open — every mount starts from the verse's text.
 */
export default function GenerateAudioDialog({
  open,
  onOpenChange,
  entityId,
  title,
  subtitle,
  onGenerated,
}: GenerateAudioDialogProps) {
  const id = useId();
  const appLanguage = useLanguageAtomValue();
  const invalidateEntities = useInvalidateEntities();
  const player = useAudioPlayerContext();
  const playerRef = useRef(player);
  playerRef.current = player;
  const [prefs, rememberPrefs] = useAudioPrefs();
  const options = useSpeechOptions();
  // read once per opening and never invalidated: what is typed here must
  // survive the entity refetches that follow a generation
  const source = useQuery({
    queryKey: ["verseSpeechSource", entityId],
    queryFn: () => fetchVerseSpeechSource(entityId),
    staleTime: Infinity,
    gcTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  const [text, setText] = useState("");
  const [choice, setChoice] = useState<SpeechChoice | null>(null);
  const [audioUrl, setAudioUrl] = useState("");
  const [preview, setPreview] = useState<Preview | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const previewRef = useRef<HTMLAudioElement>(null);

  // only one thing plays: the preview in here
  useEffect(() => {
    if (open) playerRef.current.pause();
  }, [open]);

  // the form is filled once, when the verse and the server's lists are in
  const initialised = useRef(false);
  useEffect(() => {
    if (initialised.current || !options.data || !source.data) return;
    initialised.current = true;
    const o = options.data;
    const lang = pickSpeechLanguage(o.languages, source.data.texts, appLanguage);
    setText(verseTextForSpeech(source.data.texts, lang));
    setChoice(initialSpeechChoice(o, lang, prefs));
    setAudioUrl(source.data.audio);
    setPreview(
      source.data.audio ? { url: source.data.audio, autoPlay: false } : null,
    );
  }, [options.data, source.data, appLanguage, prefs]);

  const generation = useMutation({
    mutationFn: async ({ model, voice, style, speed }: SpeechChoice) => {
      const result = await generateAudioForEntity(entityId, {
        text,
        model,
        voice,
        style: style || undefined,
        speed,
      });
      if (result.status === "error") throw new Error(result.error);
      return result.data.audio;
    },
    onMutate: () => {
      playerRef.current.pause();
      previewRef.current?.pause();
    },
    onSuccess: (url, used) => {
      setAudioUrl(url);
      // the file keeps its name: the version makes the browser fetch it anew
      setPreview({ url: `${url}?v=${Date.now()}`, autoPlay: true });
      rememberPrefs(used);
      toast.success("Audio generated");
      onGenerated?.(url);
      // the verse has (new) audio: lists must pick that up
      invalidateEntities();
    },
    onError: (error) => {
      console.error("Audio generation failed:", error);
      toast.error(error.message || "Failed to generate audio");
    },
  });

  const o = options.data;
  const texts = source.data?.texts;
  const onVerse = speechLangsOnVerse(texts);
  const language = choice?.language ?? "";
  const originalText = verseTextForSpeech(texts, language);
  const languageName =
    o?.languages.find((l) => l.code === language)?.name ?? language;
  const appLang = appLangForSpeech(language);

  const changeChoice = (next: SpeechChoice) => {
    if (next.language !== language) {
      const verseText = verseTextForSpeech(texts, next.language);
      if (verseText) setText(verseText);
    }
    setChoice(next);
  };

  const busy = generation.isPending;
  const loadError = options.error ?? source.error;
  const verseMissing = source.isSuccess && !source.data;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        // stays open while the server is still working on the recording
        if (!busy) onOpenChange(next);
      }}
    >
      <DialogContent
        // rendered in a portal, but clicks still bubble to the verse tile
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[calc(100dvh-1rem)] w-[calc(100vw-1rem)] max-w-2xl flex-col gap-4 overflow-y-auto p-4 sm:p-6"
      >
        <DialogHeader className="pr-6 text-left">
          <DialogTitle>
            {audioUrl ? "Modify & regenerate audio" : "Generate audio"}
          </DialogTitle>
          <DialogDescription className="line-clamp-2">
            {[subtitle, title].filter(Boolean).join(" — ")}
          </DialogDescription>
        </DialogHeader>

        {!o || !choice ? (
          <div className="flex min-h-40 flex-col items-center justify-center gap-3 text-sm text-muted-foreground">
            {loadError || verseMissing ? (
              <>
                <p role="alert">
                  {verseMissing
                    ? "This verse could not be found."
                    : "Could not load the verse or the speech options."}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    options.refetch();
                    source.refetch();
                  }}
                >
                  Try again
                </Button>
              </>
            ) : (
              <>
                <Spinner className="size-6" />
                <p>Loading speech options…</p>
              </>
            )}
          </div>
        ) : (
          <>
            {!o.live && (
              <div
                role="status"
                className="flex flex-wrap items-center justify-between gap-2 rounded-md border bg-muted/50 px-3 py-2 text-sm"
              >
                <span>
                  The speech server did not answer, so these are the standard
                  options. Generating may fail until it is back.
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={options.isFetching}
                  onClick={() => options.refetch()}
                >
                  {options.isFetching ? "Checking…" : "Retry"}
                </Button>
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor={`${id}-text`}>Text to read</Label>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="h-8"
                  disabled={busy || !originalText || text === originalText}
                  onClick={() => setText(originalText)}
                >
                  <RotateCcw className="size-3.5" /> Reset
                </Button>
              </div>
              <Textarea
                id={`${id}-text`}
                value={text}
                onChange={(e) => setText(e.target.value)}
                disabled={busy}
                rows={6}
                lang={language}
                className={cn(
                  "max-h-[40dvh] min-h-32 text-base leading-relaxed",
                  appLang &&
                    LANGUAGE_FONT_FAMILY[
                      appLang as keyof typeof LANGUAGE_FONT_FAMILY
                    ],
                )}
              />
              <p className="text-xs text-muted-foreground">
                {originalText
                  ? "Exactly this text is sent to the speech server. Edit it to fix how something is read."
                  : `This verse has no ${languageName} text. Type or paste what should be read.`}
              </p>
            </div>

            <SpeechChoiceFields
              options={o}
              value={choice}
              onChange={changeChoice}
              prefs={prefs}
              available={onVerse}
              disabled={busy}
            />

            <div className="flex min-h-14 flex-col justify-center gap-1.5">
              {busy ? (
                <div
                  role="status"
                  className="flex items-center gap-2 text-sm text-muted-foreground"
                >
                  <Spinner /> Generating audio… this can take a little while.
                </div>
              ) : preview ? (
                <>
                  <Label htmlFor={`${id}-preview`}>
                    {preview.autoPlay ? "New recording" : "Current recording"}
                  </Label>
                  <audio
                    id={`${id}-preview`}
                    key={preview.url}
                    ref={previewRef}
                    src={preview.url}
                    controls
                    autoPlay={preview.autoPlay}
                    className="h-10 w-full"
                  />
                </>
              ) : (
                <p className="text-sm text-muted-foreground">
                  This verse has no recording yet.
                </p>
              )}
              {generation.isError && !busy && (
                <p role="alert" className="text-sm text-destructive">
                  {generation.error.message}
                </p>
              )}
            </div>
          </>
        )}

        <DialogFooter className="flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:space-x-0">
          {audioUrl && (
            <Button
              type="button"
              variant="ghost"
              className="h-10 text-destructive hover:text-destructive sm:mr-auto"
              disabled={busy}
              onClick={() => setConfirmDelete(true)}
            >
              <Trash2 /> Delete Audio
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            className="h-10"
            disabled={busy}
            onClick={() => onOpenChange(false)}
          >
            Done
          </Button>
          <Button
            type="button"
            className="h-10"
            disabled={busy || !text.trim() || !choice?.voice}
            onClick={() => choice && generation.mutate(choice)}
          >
            {busy ? <Spinner /> : <AudioLines />}
            {audioUrl ? "Regenerate Audio" : "Generate Audio"}
          </Button>
        </DialogFooter>

        <DeleteAudioDialog
          open={confirmDelete}
          onOpenChange={setConfirmDelete}
          entityId={entityId}
          audioUrl={audioUrl}
          onDeleted={() => {
            setAudioUrl("");
            setPreview(null);
            generation.reset();
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
