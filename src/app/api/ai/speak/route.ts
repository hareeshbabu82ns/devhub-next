import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import {
  speechStatus,
  streamLibrary,
  synthesizeSpeech,
} from "@/lib/ai/speech";

const SpeakSchema = z.object({
  // the client sends one sentence or paragraph at a time
  text: z.string().trim().min(1).max(1500),
  // voice and model on the speech server; unset uses its defaults
  voice: z
    .string()
    // voices can be metres with diacritics: "anuṣṭubh"
    .regex(/^[\p{L}\p{M}\p{N}_ .-]{1,64}$/u)
    .optional(),
  model: z
    .string()
    .regex(/^[\w.:-]{1,64}$/)
    .optional(),
  // delivery style, e.g. "NEUTRAL" or "children's stories"
  style: z.string().trim().max(64).optional(),
  speed: z.number().min(0.5).max(2).optional(),
  // send the audio on while the server is still speaking
  stream: z.boolean().optional(),
});

/** Which speech servers there are, for fields that can talk and listen. */
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(speechStatus());
}

/**
 * Reads a piece of an answer aloud with the speech server. On failure the
 * client uses the browser's voices instead.
 */
export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const parsed = SpeakSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const { text, stream, ...options } = parsed.data;
  try {
    if (stream) {
      const audio = await streamLibrary(
        // line breaks stay: they are the lines of a verse
        text.replace(/[^\S\n]+/g, " "),
        options,
        request.signal,
      );
      return new Response(audio.body, {
        headers: {
          "Content-Type": audio.contentType,
          "Cache-Control": "no-store",
          // keep reverse proxies (nginx) from collecting it first
          "X-Accel-Buffering": "no",
        },
      });
    }
    const { body, contentType } = await synthesizeSpeech(
      text,
      options,
      request.signal,
    );
    return new Response(body as BodyInit, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    if (request.signal.aborted) return new Response(null, { status: 499 });
    console.error("Speech synthesis failed:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Speech failed" },
      { status: 502 },
    );
  }
}
