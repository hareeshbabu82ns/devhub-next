import { mkdir, rename, unlink, writeFile } from "fs/promises";
import path from "path";
import { synthesizeLibrary, type SpeechRequest } from "@/lib/ai/speech";
import { resolveAssetPath } from "@/lib/assets/server";
import { assetUrl } from "@/lib/assets/shared";
import { db } from "@/lib/db";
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
  options: Omit<SpeechRequest, "format"> = {},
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

  const assetPath = generatedAudioPath(entityId);
  const filePath = resolveAssetPath(assetPath);
  await mkdir(path.dirname(filePath), { recursive: true });
  // written beside it first: nobody is ever served half a file
  const partial = `${filePath}.partial`;
  await writeFile(partial, audio);
  await rename(partial, filePath);

  const audioUrl = assetUrl(assetPath);
  await db.entity.update({
    where: { id: entityId },
    data: { audio: audioUrl },
  });
  return audioUrl;
}
