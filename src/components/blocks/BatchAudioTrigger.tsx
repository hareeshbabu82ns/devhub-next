"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAudioPlayerContext } from "react-use-audio-player";
import { AudioLines, Loader2, Play, Square } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { useSpeechServers } from "@/components/inputs/SpeechFieldControls";
import { useLanguageAtomValue } from "@/hooks/use-config";
import { useInvalidateEntities } from "@/hooks/use-entity-invalidation";
import type { AudioJobInfo, AudioJobStatus } from "@/lib/audio/audio-job";
import { pickSpeechLanguage } from "@/lib/audio/speech-options";
import { paceOf } from "@/lib/audio/speech-pace";
import { StreamPlayer } from "@/lib/audio/stream-player";
import { verseTextForVoice } from "@/lib/reader";
import { splitForSpeech } from "@/lib/speech-text";
import SpeechChoiceFields, {
  initialSpeechChoice,
  useAudioPrefs,
  useSpeechOptions,
  type SpeechChoice,
} from "./SpeechChoiceFields";

const audioJobKey = (scopeId: string) => ["audioJob", scopeId];

const post = async (body: object) => {
  const response = await fetch("/api/ai/audio", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await response.json().catch(() => null);
  if (!response.ok) throw new Error(json?.error ?? "Request failed");
  return json;
};

const count = (n: number, one: string, many = `${one}s`) =>
  `${n.toLocaleString()} ${n === 1 ? one : many}`;

const percent = (job: AudioJobInfo) =>
  job.total > 0 ? Math.min(100, Math.round((job.done / job.total) * 100)) : 0;

/** Rough time left, once enough verses were read to tell. */
const timeLeft = (job: AudioJobInfo) => {
  const spoken = job.recorded + job.failed;
  if (spoken < 3) return null;
  const each = (Date.now() - new Date(job.startedAt).getTime()) / spoken;
  const minutes = Math.round((each * (job.total - job.done)) / 60000);
  if (minutes < 1) return "less than a minute left";
  return minutes < 60
    ? `about ${count(minutes, "minute")} left`
    : `about ${count(Math.round(minutes / 60), "hour")} left`;
};

const outcome = (job: AudioJobInfo) => {
  const counts = [
    `${count(job.recorded, "verse")} recorded`,
    job.skipped > 0 && `${job.skipped.toLocaleString()} already had audio`,
    job.missing > 0 && `${job.missing.toLocaleString()} without text to read`,
    job.failed > 0 && `${job.failed.toLocaleString()} failed`,
  ]
    .filter(Boolean)
    .join(", ");
  const when = new Date(job.finishedAt ?? job.startedAt).toLocaleString();
  if (job.status === "done") return `Finished ${when}: ${counts}.`;
  if (job.status === "cancelled") {
    return `Stopped ${when}: ${counts}. Start again to carry on from there.`;
  }
  return `Failed ${when}: ${job.error ?? "unknown error"} (${counts}.)`;
};

interface BatchAudioTriggerProps {
  /** The book or chapter whose verses are recorded */
  scopeId: string;
  scopeLabel?: string;
}

/**
 * Button and dialog that record a whole book or chapter in the background.
 * The dialog can be closed while it runs: the button keeps showing how far
 * it is, and the page refreshes when it ends.
 */
export default function BatchAudioTrigger({
  scopeId,
  scopeLabel,
}: BatchAudioTriggerProps) {
  const queryClient = useQueryClient();
  const invalidateEntities = useInvalidateEntities();
  const [open, setOpen] = useState(false);
  // set once a job was seen here, so progress is followed with the dialog shut
  const [watching, setWatching] = useState(false);
  const status = useQuery({
    queryKey: audioJobKey(scopeId),
    queryFn: async () => {
      const response = await fetch(`/api/ai/audio?scopeId=${scopeId}`);
      const json = await response.json().catch(() => null);
      if (!response.ok) throw new Error(json?.error ?? "Request failed");
      return json as AudioJobStatus;
    },
    enabled: open || watching,
    refetchInterval: (query) => (query.state.data?.running ? 2000 : false),
  });

  const running = status.data?.running ?? null;
  const here = running?.scopeId === scopeId ? running : null;
  const last = status.data?.last ?? null;
  const followed = useRef<string | null>(null);
  useEffect(() => {
    if (here) {
      followed.current = here.id;
      setWatching(true);
      return;
    }
    if (!followed.current || last?.id !== followed.current) return;
    followed.current = null;
    setWatching(false);
    invalidateEntities();
    if (last.status === "failed") toast.error(outcome(last));
    else toast.success(outcome(last));
  }, [here, last, invalidateEntities]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          size={here ? "default" : "icon"}
          variant="outline"
          title="Generate audio for every verse"
          aria-label={
            here
              ? `Generating audio, ${percent(here)}% done`
              : "Generate audio for every verse"
          }
        >
          {here ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span className="tabular-nums">{percent(here)}%</span>
            </>
          ) : (
            <AudioLines className="size-4" />
          )}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Generate audio</DialogTitle>
          <DialogDescription>
            Records every verse of {scopeLabel ?? "this content"}, one after
            another.
          </DialogDescription>
        </DialogHeader>
        {status.data ? (
          <BatchAudioPanel
            scopeId={scopeId}
            status={status.data}
            onChanged={() =>
              queryClient.invalidateQueries({ queryKey: audioJobKey(scopeId) })
            }
          />
        ) : status.error ? (
          <p role="alert" className="text-sm text-destructive">
            {status.error.message}
          </p>
        ) : (
          <p className="flex items-center gap-2 py-6 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" /> Checking…
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}

function BatchAudioPanel({
  scopeId,
  status,
  onChanged,
}: {
  scopeId: string;
  status: AudioJobStatus;
  onChanged: () => void;
}) {
  const cancel = useMutation({
    mutationFn: (jobId: string) => post({ action: "cancel", jobId }),
    onSuccess: onChanged,
    onError: (e) => toast.error(e.message),
  });
  const { running, last } = status;

  if (running) {
    const left = timeLeft(running);
    return (
      <div className="flex flex-col gap-3 text-sm" aria-live="polite">
        <p className="font-medium">
          {running.scopeId === scopeId
            ? "Recording"
            : `Recording “${running.scopeTitle}”`}{" "}
          with {running.voice}
        </p>
        <Progress value={percent(running)} />
        <p className="break-words text-muted-foreground">
          {running.done.toLocaleString()} of{" "}
          {count(running.total, "verse")}
          {left ? ` · ${left}` : ""}
          {running.failed > 0 ? ` · ${running.failed} failed` : ""}
          {running.message ? ` · ${running.message}` : ""}
        </p>
        <p className="text-muted-foreground">
          {running.scopeId === scopeId
            ? "You can close this and keep reading; verses get their audio as they are finished."
            : "One recording runs at a time. This one has to finish or be stopped before another can start."}
        </p>
        <Problems job={running} />
        <Button
          type="button"
          variant="outline"
          className="h-10 self-start"
          disabled={cancel.isPending}
          onClick={() => cancel.mutate(running.id)}
        >
          Stop
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 text-sm">
      <div className="flex flex-col gap-1.5">
        <p>
          {status.withAudio.toLocaleString()} of{" "}
          {count(status.verses, "verse")} have audio.
        </p>
        <Progress
          value={
            status.verses > 0 ? (status.withAudio / status.verses) * 100 : 0
          }
        />
      </div>
      {last && (
        <>
          <p className="text-muted-foreground">Last time: {outcome(last)}</p>
          <Problems job={last} />
        </>
      )}
      <BatchAudioForm scopeId={scopeId} status={status} onStarted={onChanged} />
    </div>
  );
}

function BatchAudioForm({
  scopeId,
  status,
  onStarted,
}: {
  scopeId: string;
  status: AudioJobStatus;
  onStarted: () => void;
}) {
  const appLanguage = useLanguageAtomValue();
  const servers = useSpeechServers();
  const options = useSpeechOptions();
  const [prefs, remember] = useAudioPrefs();
  const [edited, setEdited] = useState<SpeechChoice | null>(null);
  const [overwrite, setOverwrite] = useState(false);

  const o = options.data;
  // follows the remembered settings until something is changed here
  const choice =
    edited ??
    (o
      ? initialSpeechChoice(
          o,
          pickSpeechLanguage(o.languages, status.sample, appLanguage),
          prefs,
        )
      : null);

  const start = useMutation({
    mutationFn: (value: SpeechChoice) =>
      post({ action: "start", scopeId, overwrite, ...value }),
    onSuccess: (_, value) => {
      remember(value);
      onStarted();
    },
    onError: (e) => toast.error(e.message),
  });

  if (!o || !choice) {
    return options.error ? (
      <p role="alert" className="text-destructive">
        Could not load the speech options.
      </p>
    ) : (
      <p className="flex items-center gap-2 text-muted-foreground">
        <Loader2 className="size-4 animate-spin" /> Loading voices…
      </p>
    );
  }

  const waiting = overwrite ? status.verses : status.verses - status.withAudio;
  const sample = verseTextForVoice(status.sample, choice.language);

  return (
    <>
      <SpeechChoiceFields
        options={o}
        value={choice}
        onChange={setEdited}
        prefs={prefs}
        available={new Set(status.languages)}
        disabled={start.isPending}
      />
      <label className="flex items-start gap-3">
        <Checkbox
          className="mt-0.5"
          checked={overwrite}
          onCheckedChange={(v) => setOverwrite(v === true)}
        />
        <span>
          <span className="font-medium">Record everything again</span>
          <span className="block text-muted-foreground">
            Otherwise only verses without audio are recorded. This replaces
            the audio of every verse, including recordings you attached
            yourself (their files stay in Assets).
          </span>
        </span>
      </label>
      {!o.live && (
        <p role="status" className="rounded-md border bg-muted/50 px-3 py-2">
          The speech server did not answer, so these are the standard options.
          Recording may fail until it is back.
        </p>
      )}
      {!servers.speak && (
        <p role="status" className="rounded-md border bg-muted/50 px-3 py-2">
          No speech server is set up (TTS_UTILS_URL).
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <VoicePreview text={sample} choice={choice} />
        <Button
          type="button"
          className="ml-auto h-10"
          disabled={
            start.isPending || waiting === 0 || !choice.voice || !servers.speak
          }
          onClick={() => start.mutate(choice)}
        >
          {start.isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <AudioLines className="size-4" />
          )}
          {waiting === 0
            ? "Everything is recorded"
            : `Record ${count(waiting, "verse")}`}
        </Button>
      </div>
    </>
  );
}

/** Reads the first verse with the chosen voice; nothing is saved. */
function VoicePreview({
  text,
  choice,
}: {
  text: string;
  choice: SpeechChoice;
}) {
  const player = useAudioPlayerContext();
  const [playing, setPlaying] = useState(false);
  const output = useRef<StreamPlayer | null>(null);
  const abort = useRef<AbortController | null>(null);

  const stop = () => {
    abort.current?.abort();
    output.current?.stop();
    setPlaying(false);
  };
  useEffect(
    () => () => {
      abort.current?.abort();
      output.current?.close();
      output.current = null;
    },
    [],
  );

  const play = async () => {
    stop();
    if (player.isPlaying) player.pause();
    const speaker = (output.current ??= new StreamPlayer());
    speaker.unlock();
    const controller = new AbortController();
    abort.current = controller;
    setPlaying(true);
    // the opening is enough to judge a voice by
    const opening = splitForSpeech(text)[0];
    const askedAt = performance.now();
    try {
      const response = await fetch("/api/ai/speak", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: opening,
          voice: choice.voice,
          model: choice.model,
          style: choice.style || undefined,
          speed: choice.speed,
          stream: true,
        }),
        signal: controller.signal,
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.error ?? "The preview failed");
      }
      await speaker.play(response, controller.signal, {
        askedAt,
        chars: opening.length,
        pace: paceOf(`${choice.model} ${choice.voice} ${choice.speed}`),
      });
      await speaker.drained();
    } catch (error) {
      if (!controller.signal.aborted) {
        toast.error(
          error instanceof Error ? error.message : "The preview failed",
        );
      }
    } finally {
      if (abort.current === controller) setPlaying(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      className="h-10"
      disabled={!text || !choice.voice}
      title={
        text
          ? "Hear the first verse in this voice"
          : "The first verse has no text in this language"
      }
      onClick={playing ? stop : play}
    >
      {playing ? <Square className="size-4" /> : <Play className="size-4" />}
      {playing ? "Stop" : "Try the voice"}
    </Button>
  );
}

function Problems({ job }: { job: AudioJobInfo }) {
  if (job.problems.length === 0) return null;
  return (
    <details className="rounded-md border px-3 py-2">
      <summary className="cursor-pointer">
        {count(job.failed, "verse")} could not be recorded
      </summary>
      <ul className="mt-2 flex max-h-48 flex-col gap-1.5 overflow-y-auto">
        {job.problems.map((problem) => (
          <li key={problem.entityId}>
            <Link
              href={`/entities/${problem.entityId}`}
              className="underline-offset-2 hover:underline"
            >
              {problem.reference}
            </Link>
            <span className="block text-muted-foreground">{problem.error}</span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-muted-foreground">
        Start again to retry them.
      </p>
    </details>
  );
}
