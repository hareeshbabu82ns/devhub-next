import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import {
  audioJobStatus,
  cancelAudioJob,
  startAudioJob,
} from "@/lib/audio/audio-job";

const objectId = z.string().regex(/^[0-9a-f]{24}$/i);
const name = z.string().trim().min(1).max(64);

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
    await cancelAudioJob(parsed.data.jobId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    // configuration and "already running" problems are the user's to read
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Request failed" },
      { status: 409 },
    );
  }
}
