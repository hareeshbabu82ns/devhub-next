import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import {
  audioJobStatus,
  cancelAudioJob,
  startAudioJob,
} from "@/lib/audio/audio-job";
import { ensureRecording } from "@/lib/audio/verse-audio";

const objectId = z.string().regex(/^[0-9a-f]{24}$/i);
const name = z.string().trim().min(1).max(64);
/** "" leaves model and voice to the speech server */
const voice = z.object({
  model: z.string().trim().max(64),
  voice: z.string().trim().max(64),
});

const ActionSchema = z.discriminatedUnion("action", [
  // a book or chapter: records its verses in the background
  z.object({
    action: z.literal("start"),
    scopeId: objectId,
    language: z.string().regex(/^[a-z]{2,3}$/),
    voice: name,
    model: name,
    style: z.string().trim().max(64).default(""),
    speed: z.number().min(0.5).max(2).default(1),
    overwrite: z.boolean().default(false),
  }),
  z.object({ action: z.literal("cancel"), jobId: objectId }),
  // one verse that is about to be heard: records it if it has no recording
  z.object({
    action: z.literal("verse"),
    entityId: objectId,
    language: z.string().max(16),
    verse: voice,
    other: voice,
  }),
]);

/** The audio job running now and the last one of `?scopeId=`. */
export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const scopeId = objectId.safeParse(
    request.nextUrl.searchParams.get("scopeId"),
  );
  if (!scopeId.success) {
    return NextResponse.json({ error: "Invalid scope" }, { status: 400 });
  }
  try {
    return NextResponse.json(await audioJobStatus(scopeId.data));
  } catch (error) {
    console.error("Audio job status failed:", error);
    return NextResponse.json({ error: "Request failed" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const parsed = ActionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  try {
    if (parsed.data.action === "start") {
      const { action: _action, scopeId, ...options } = parsed.data;
      return NextResponse.json({
        jobId: await startAudioJob(scopeId, options, userId),
      });
    }
    if (parsed.data.action === "verse") {
      const { action: _action, entityId, ...reading } = parsed.data;
      return NextResponse.json({
        audio: await ensureRecording(entityId, reading, request.signal),
      });
    }
    await cancelAudioJob(parsed.data.jobId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (request.signal.aborted) return new Response(null, { status: 499 });
    console.error(`Audio request (${parsed.data.action}) failed:`, error);
    // configuration and "already running" problems are the user's to read
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Request failed" },
      { status: 409 },
    );
  }
}
