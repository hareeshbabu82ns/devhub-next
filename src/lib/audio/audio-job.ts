import { db } from "@/lib/db";
import { entityChildTypes } from "@/lib/entity-types";
import {
  childIds,
  CONTAINER_TYPES,
  containerIdsUnder,
  countChildren,
  entityTitle,
  PASSAGE_SELECT,
  withReferences,
} from "@/lib/ai/retrieval";
import { speechStatus } from "@/lib/ai/speech";
import { verseTextForVoice } from "@/lib/reader";
import { speechLangsOnVerse, type LanguageText } from "./speech-options";
import { clampSpeechSpeed, recordVerse } from "./verse-audio";

/**
 * "Generate audio" for a whole book or chapter: reads its verses aloud one by
 * one and saves each recording. Runs in this server process like Fill with
 * AI; progress is kept in `AudioJob`, so the dialog can be closed and any
 * browser can follow or stop it. Only verses without a recording are read
 * unless asked otherwise, so starting again carries on where it stopped.
 */

export type AudioJobOptions = {
  /** Language of the speech server, e.g. "te" */
  language: string;
  voice: string;
  model: string;
  style: string;
  speed: number;
  overwrite: boolean;
};

export type AudioJobProblem = {
  entityId: string;
  /** "Book › Chapter › 14" */
  reference: string;
  error: string;
};

export type AudioJobInfo = AudioJobOptions & {
  id: string;
  scopeId: string;
  scopeTitle: string;
  status: "queued" | "running" | "done" | "failed" | "cancelled";
  total: number;
  done: number;
  recorded: number;
  skipped: number;
  missing: number;
  failed: number;
  problems: AudioJobProblem[];
  message: string;
  error: string | null;
  startedAt: string;
  finishedAt: string | null;
};

export type AudioJobStatus = {
  /** The job in progress, whatever its scope */
  running: AudioJobInfo | null;
  /** The most recent job of this scope */
  last: AudioJobInfo | null;
  /** Verses in this scope, and how many of them have a recording */
  verses: number;
  withAudio: number;
  /** The first verse, to try a voice on */
  sample: LanguageText[];
  /** Speech languages the first verse has text in */
  languages: string[];
};

const STALE_JOB_MS = 3 * 60 * 1000;
const HEARTBEAT_EVERY_MS = 20 * 1000;
/** A long verse on a slow machine still fits; a hung server does not. */
const VERSE_TIMEOUT_MS = 5 * 60 * 1000;
const MAX_CONSECUTIVE_FAILURES = 5;
const MAX_PROBLEMS = 50;

const globalForJobs = globalThis as unknown as {
  audioJobAborts?: Map<string, AbortController>;
};
const aborts = (globalForJobs.audioJobAborts ??= new Map());

class JobCancelled extends Error {}

type Run = {
  id: string;
  options: AudioJobOptions;
  userId: string;
  signal: AbortSignal;
  counters: {
    done: number;
    recorded: number;
    skipped: number;
    missing: number;
    failed: number;
    message: string;
  };
  problems: AudioJobProblem[];
  consecutiveFailures: number;
};

async function flush(run: Run) {
  const job = await db.audioJob.update({
    where: { id: run.id },
    data: {
      ...run.counters,
      problems: run.problems,
      heartbeatAt: new Date(),
    },
    select: { cancel: true },
  });
  if (job.cancel || run.signal.aborted) throw new JobCancelled();
}

async function recordContainer(run: Run, containerId: string) {
  const rows = await db.entity.findMany({
    where: { id: { in: await childIds([containerId], true) } },
    orderBy: [{ order: "asc" }, { id: "asc" }],
    select: { ...PASSAGE_SELECT, audio: true },
  });
  if (rows.length === 0) return;

  const waiting = rows.filter((row) => run.options.overwrite || !row.audio);
  const already = rows.length - waiting.length;
  run.counters.skipped += already;
  run.counters.done += already;
  if (waiting.length === 0) return flush(run);
  const passages = await withReferences(waiting, run.userId);

  for (const [i, row] of waiting.entries()) {
    const { reference } = passages[i];
    const text = verseTextForVoice(row.text, run.options.language);
    if (!text) {
      run.counters.missing++;
      run.counters.done++;
      continue;
    }
    run.counters.message = reference;
    await flush(run);
    try {
      await recordVerse(
        row.id,
        text,
        run.options,
        AbortSignal.any([run.signal, AbortSignal.timeout(VERSE_TIMEOUT_MS)]),
      );
      run.counters.recorded++;
      run.consecutiveFailures = 0;
    } catch (cause) {
      if (run.signal.aborted) throw new JobCancelled();
      const error =
        cause instanceof Error && cause.name === "TimeoutError"
          ? "The speech server took too long"
          : cause instanceof Error
            ? cause.message
            : "The recording failed";
      run.counters.failed++;
      if (run.problems.length < MAX_PROBLEMS) {
        run.problems.push({ entityId: row.id, reference, error });
      }
      // verse after verse failing means the server is down, not the verses
      if (++run.consecutiveFailures >= MAX_CONSECUTIVE_FAILURES) {
        throw new Error(
          `Stopped after ${MAX_CONSECUTIVE_FAILURES} verses in a row failed: ${error}`,
        );
      }
    }
    run.counters.done++;
  }
  await flush(run);
}

async function execute(run: Run, scopeId: string) {
  let status = "done";
  let error: string | null = null;
  const heartbeat = setInterval(() => {
    db.audioJob
      .update({
        where: { id: run.id },
        data: { heartbeatAt: new Date() },
        select: { cancel: true },
      })
      .then((job) => {
        if (job.cancel) aborts.get(run.id)?.abort();
      })
      .catch(() => undefined);
  }, HEARTBEAT_EVERY_MS);
  try {
    const containers = await containerIdsUnder(scopeId);
    await db.audioJob.update({
      where: { id: run.id },
      data: {
        status: "running",
        total: await countChildren(containers, true),
      },
    });
    for (const containerId of containers) {
      await recordContainer(run, containerId);
    }
  } catch (cause) {
    if (cause instanceof JobCancelled || run.signal.aborted) {
      status = "cancelled";
    } else {
      status = "failed";
      error = cause instanceof Error ? cause.message : "The job failed";
      console.error("Audio job failed:", cause);
    }
  } finally {
    clearInterval(heartbeat);
    aborts.delete(run.id);
    await db.audioJob
      .update({
        where: { id: run.id },
        data: {
          ...run.counters,
          problems: run.problems,
          status,
          error,
          message: "",
          heartbeatAt: new Date(),
          finishedAt: new Date(),
        },
      })
      .catch((e) => console.error("Could not record the audio job result:", e));
  }
}

/** Marks jobs whose server went away, and returns the one still running. */
async function liveAudioJob() {
  const active = await db.audioJob.findMany({
    where: { status: { in: ["queued", "running"] } },
    orderBy: { startedAt: "desc" },
  });
  let live: (typeof active)[number] | null = null;
  for (const job of active) {
    if (!live && Date.now() - job.heartbeatAt.getTime() < STALE_JOB_MS) {
      live = job;
      continue;
    }
    await db.audioJob.update({
      where: { id: job.id },
      data: {
        status: "failed",
        error:
          "Interrupted (the server restarted). Start it again: verses already recorded are skipped.",
        finishedAt: new Date(),
      },
    });
  }
  return live;
}

/** Starts a job in the background and returns its id. */
export async function startAudioJob(
  scopeId: string,
  options: AudioJobOptions,
  userId: string,
): Promise<string> {
  if (!speechStatus().speak) {
    throw new Error("No text-to-speech server is configured (TTS_UTILS_URL)");
  }
  const running = await liveAudioJob();
  if (running) {
    throw new Error(
      `Audio is already being generated (${running.scopeTitle}). Wait for it to finish or stop it.`,
    );
  }
  const scope = await db.entity.findUnique({
    where: { id: scopeId },
    select: { text: true, type: true },
  });
  if (!scope) throw new Error("The selected content no longer exists");
  if (entityChildTypes(scope.type).length === 0) {
    throw new Error("Open the verse and generate its audio there.");
  }

  const settled = { ...options, speed: clampSpeechSpeed(options.speed) ?? 1 };
  const job = await db.audioJob.create({
    data: {
      scopeId,
      scopeTitle: entityTitle(scope.text),
      userId,
      status: "queued",
      problems: [],
      ...settled,
    },
  });
  const controller = new AbortController();
  aborts.set(job.id, controller);
  // not awaited: the request returns and the job carries on in this process
  void execute(
    {
      id: job.id,
      options: settled,
      userId,
      signal: controller.signal,
      counters: {
        done: 0,
        recorded: 0,
        skipped: 0,
        missing: 0,
        failed: 0,
        message: "",
      },
      problems: [],
      consecutiveFailures: 0,
    },
    scopeId,
  );
  return job.id;
}

export async function cancelAudioJob(jobId: string) {
  await db.audioJob.updateMany({
    where: { id: jobId, status: { in: ["queued", "running"] } },
    data: { cancel: true },
  });
  aborts.get(jobId)?.abort();
}

type JobRow = NonNullable<Awaited<ReturnType<typeof liveAudioJob>>>;

const jobInfo = (job: JobRow): AudioJobInfo => ({
  id: job.id,
  scopeId: job.scopeId,
  scopeTitle: job.scopeTitle,
  status: job.status as AudioJobInfo["status"],
  language: job.language,
  voice: job.voice,
  model: job.model,
  style: job.style,
  speed: job.speed,
  overwrite: job.overwrite,
  total: job.total,
  done: job.done,
  recorded: job.recorded,
  skipped: job.skipped,
  missing: job.missing,
  failed: job.failed,
  problems: job.problems,
  message: job.message ?? "",
  error: job.error,
  startedAt: job.startedAt.toISOString(),
  finishedAt: job.finishedAt?.toISOString() ?? null,
});

/** Verses directly in the containers; see `countChildren` on why it is raw. */
const versesIn = (containerIds: string[]) => ({
  parents: { $in: containerIds.map((id) => ({ $oid: id })) },
  type: { $nin: CONTAINER_TYPES },
});

async function countWithAudio(containerIds: string[]) {
  const result = (await db.entity.aggregateRaw({
    pipeline: [
      { $match: { ...versesIn(containerIds), audio: { $gt: "" } } },
      { $count: "n" },
    ],
  })) as unknown as { n: number }[];
  return result[0]?.n ?? 0;
}

async function firstVerse(containerIds: string[]) {
  const result = (await db.entity.aggregateRaw({
    pipeline: [
      { $match: versesIn(containerIds) },
      { $sort: { order: 1, _id: 1 } },
      { $limit: 1 },
      { $project: { _id: 1 } },
    ],
  })) as unknown as { _id: { $oid: string } }[];
  return result[0]
    ? db.entity.findUnique({
        where: { id: result[0]._id.$oid },
        select: { text: true },
      })
    : null;
}

export async function audioJobStatus(scopeId: string): Promise<AudioJobStatus> {
  const [running, last] = await Promise.all([
    liveAudioJob(),
    db.audioJob.findFirst({
      where: { scopeId, finishedAt: { not: null } },
      orderBy: { startedAt: "desc" },
    }),
  ]);
  const jobs = {
    running: running ? jobInfo(running) : null,
    last: last ? jobInfo(last) : null,
  };
  // asked every two seconds while a job runs, and only the job is shown then
  if (running) {
    return { ...jobs, verses: 0, withAudio: 0, sample: [], languages: [] };
  }
  const containers = await containerIdsUnder(scopeId);
  const [verses, withAudio, sample] = await Promise.all([
    countChildren(containers, true),
    countWithAudio(containers),
    firstVerse(containers),
  ]);
  return {
    ...jobs,
    verses,
    withAudio,
    sample: (sample?.text ?? []).map(({ language, value }) => ({
      language,
      value,
    })),
    languages: [...speechLangsOnVerse(sample?.text)],
  };
}
