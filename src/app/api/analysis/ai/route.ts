import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { requireAiConfig } from "@/lib/ai/providers";
import {
  chooseWordMeanings,
  streamSanskritStudy,
  streamSlokamSynthesis,
  STUDY_TASKS,
  suggestUnknownWord,
} from "@/lib/ai/slokam-synthesis";
import { verseTranslations } from "@/lib/slokam-analysis/library";
import { slokamAnalysisDocSchema } from "@/lib/slokam-analysis/types";

export const maxDuration = 120;

const modelSchema = z
  .object({
    providerId: z.string().min(1).max(64),
    model: z.string().min(1).max(200),
  })
  .nullable()
  .optional();

const RequestSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("synthesize"),
    doc: slokamAnalysisDocSchema,
    model: modelSchema,
  }),
  z.object({
    action: z.literal("word"),
    word: z.string().min(1).max(300),
    verseText: z.string().min(1).max(10_000),
    meaningLanguage: z.string().min(1).max(16),
    model: modelSchema,
  }),
  z.object({
    action: z.literal("choose"),
    doc: slokamAnalysisDocSchema,
    entityId: z.string().regex(/^[a-f0-9]{24}$/i).optional(),
    model: modelSchema,
  }),
  z.object({
    action: z.literal("study"),
    task: z.enum(STUDY_TASKS),
    text: z.string().trim().min(1).max(4000),
    question: z.string().trim().max(1000).optional(),
    language: z.string().min(1).max(16),
    model: modelSchema,
  }),
]);

/**
 * On-click AI for the Ślokam Analysis Studio and Classic Lab. Every action
 * takes the model the reader picked:
 *   - `synthesize`: streams a translation grounded in the active analysis doc
 *   - `choose`: the meaning of every word in this verse, and the prose order
 *   - `word`: split, root and gloss for one unknown word
 *   - `study`: streams an answer about a piece of text
 */
export async function POST(request: NextRequest) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const parsed = RequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const body = parsed.data;

  try {
    const config = await requireAiConfig(body.model, userId);

    if (body.action === "word") {
      const suggestion = await suggestUnknownWord(
        config,
        {
          word: body.word,
          verseText: body.verseText,
          meaningLanguage: body.meaningLanguage,
        },
        request.signal,
      );
      return NextResponse.json({ model: config.label, suggestion });
    }

    if (body.action === "choose") {
      const choices = await chooseWordMeanings(
        config,
        {
          doc: body.doc,
          translations: body.entityId
            ? await verseTranslations(body.entityId, body.doc.meaningLanguage)
            : [],
        },
        request.signal,
      );
      return NextResponse.json({ model: config.label, ...choices });
    }

    const answer =
      body.action === "study"
        ? streamSanskritStudy(config, body, request.signal)
        : streamSlokamSynthesis(config, body.doc, request.signal);

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const send = (payload: Record<string, unknown>) => {
          if (request.signal.aborted) return;
          controller.enqueue(encoder.encode(`${JSON.stringify(payload)}\n`));
        };
        try {
          send({ type: "meta", model: config.label });
          for await (const delta of answer) {
            send({ type: "delta", text: delta });
          }
          send({ type: "done" });
        } catch (err) {
          if (!request.signal.aborted) {
            send({
              type: "error",
              error: err instanceof Error ? err.message : "AI request failed",
            });
          }
        } finally {
          controller.close();
        }
      },
    });
    return new Response(stream, {
      headers: {
        "Content-Type": "application/x-ndjson; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    if (request.signal.aborted) return new Response(null, { status: 499 });
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "AI request failed" },
      { status: 409 },
    );
  }
}
