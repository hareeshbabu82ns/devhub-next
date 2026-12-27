import { randomUUID } from "crypto";
import { mkdir, rename, unlink, writeFile } from "fs/promises";
import path from "path";
import { synthesizeLibrary, type SpeechRequest } from "@/lib/ai/speech";
import { resolveAssetPath } from "@/lib/assets/server";
import { assetUrl } from "@/lib/assets/shared";
import { db } from "@/lib/db";
import { verseTextToRecord } from "@/lib/reader";
import { hasIndicScript } from "@/lib/speech-text";
import { SPEECH_SPEEDS } from "./speech-options";

/** The speech server reads at most this much in one go. */
export const MAX_VERSE_SPEECH_CHARS = 5000;

/** Where a verse's generated recording is kept. */
const generatedAudioPath = (entityId: string) => `audios/${entityId}.wav`;

export const clampSpeechSpeed = (speed?: number) =>
  speed !== undefined && Number.isFinite(speed)
    ? Math.min(
        Math.max(speed, SPEECH_SPEEDS[0]),
        SPEECH_SPEEDS[SPEECH_SPEEDS.length - 1],
      )
    : undefined;

export async function removeGeneratedAudio(entityId: string) {
  try {
    await unlink(resolveAssetPath(generatedAudioPath(entityId)));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
}

/**
 * Reads `text` aloud and saves the recording on the verse as
 * `audios/[entityId].wav`; returns its URL. An earlier recording stays in
 * place until the new one is complete, so a failure never loses audio.
 */
export async function recordVerse(
  entityId: string,
  text: string,
  {
    onlyIfMissing,
    ...options
  }: Omit<SpeechRequest, "format"> & {
    /** Leaves a recording alone that was added in the meantime */
    onlyIfMissing?: boolean;
  } = {},
  signal?: AbortSignal,
): Promise<string> {
  const input = text.trim();
  if (!input) throw new Error("There is no text to read");
  if (input.length > MAX_VERSE_SPEECH_CHARS) {
    throw new Error("The text is too long to read in one go");
  }
  const { audio } = await synthesizeLibrary(
    input,
    {
      model: options.model?.trim() || undefined,
      voice: options.voice?.trim() || undefined,
      style: options.style?.trim() || undefined,
      speed: clampSpeechSpeed(options.speed),
      format: "wav",
    },
    signal,
  );

  if (onlyIfMissing) {
    const verse = await db.entity.findUnique({
      where: { id: entityId },
      select: { audio: true },
    });
    if (verse?.audio) return verse.audio;
  }

  const assetPath = generatedAudioPath(entityId);
  const filePath = resolveAssetPath(assetPath);
  await mkdir(path.dirname(filePath), { recursive: true });
  // written beside it first: nobody is ever served half a file, and two
  // recordings of the same verse at once do not write into each other
  const partial = `${filePath}.${randomUUID()}.partial`;
  await writeFile(partial, audio);
  await rename(partial, filePath);

  const audioUrl = assetUrl(assetPath);
  await db.entity.update({
    where: { id: entityId },
    data: { audio: audioUrl },
  });
  return audioUrl;
}

export type VoiceChoice = { model: string; voice: string };

/** Longer than any verse takes, so only a hung server gets there. */
export const VERSE_TIMEOUT_MS = 5 * 60 * 1000;

/**
 * The verse's recording, made now if it has none: this is how reading aloud
 * leaves recordings behind. `verse` is the voice chosen for verses ("" for
 * none), `other` the one for all other texts.
 */
export async function ensureRecording(
  entityId: string,
  {
    language,
    verse,
    other,
  }: { language: string; verse: VoiceChoice; other: VoiceChoice },
  signal: AbortSignal,
): Promise<string> {
  const entity = await db.entity.findUnique({
    where: { id: entityId },
    select: { text: true, audio: true },
  });
  if (!entity) throw new Error("This verse no longer exists");
  if (entity.audio) return entity.audio;
  const text = verseTextToRecord(entity.text, language);
  const voice = verse.model && hasIndicScript(text) ? verse : other;
  return recordVerse(
    entityId,
    text,
    { ...voice, onlyIfMissing: true },
    AbortSignal.any([signal, AbortSignal.timeout(VERSE_TIMEOUT_MS)]),
  );
}
