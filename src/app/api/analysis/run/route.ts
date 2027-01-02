import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { quickLookupWords } from "@/lib/dictionary/lookup-service";
import { dictionarySpelling } from "@/lib/sanscript/search-terms";
import { findWordUses } from "@/lib/slokam-analysis/library";
import {
  resolveWordCascade,
  type WordResolverDeps,
} from "@/lib/slokam-analysis/resolve";
import {
  queryDhatus,
  queryLanguageTags,
  queryPreSegmentedParse,
  querySandhiJoins,
  querySandhiSplits,
  queryServiceDictionary,
  querySplitPairs,
} from "@/lib/slokam-analysis/sanskrit-client";
import { toDevanagariQuery } from "@/lib/slokam-analysis/source";
import { joinedForms, wordSplitOptions } from "@/lib/slokam-analysis/word-forms";
import { TransliterationScheme } from "@/types/sanscript";

export const maxDuration = 120;

const LineSchema = z.object({
  id: z.string().min(1).max(64),
  text: z.string().min(1).max(2000),
});

const WordReqSchema = z.object({
  id: z.string().min(1).max(120),
  surface: z.string().min(1).max(300),
  existingReadings: z
    .array(
      z.object({
        id: z.string(),
        stem: z.string(),
        isRoot: z.boolean(),
        tags: z.array(z.string()),
        origin: z.enum(["imported", "service", "devhub", "ai", "manual"]),
        // the parts of a compound are looked up one by one
        compoundParts: z
          .array(
            z.object({
              stem: z.string(),
              isRoot: z.boolean(),
              tags: z.array(z.string()),
            }),
          )
          .optional(),
      }),
    )
    .optional(),
  existingGlosses: z
    .array(
      z.object({
        id: z.string(),
        text: z.string(),
        language: z.string(),
        origin: z.enum(["imported", "service", "devhub", "ai", "manual"]),
        entryId: z.string().optional(),
        dict: z.string().optional(),
      }),
    )
    .optional(),
});

const RequestSchema = z.discriminatedUnion("mode", [
  z.object({
    mode: z.literal("splits"),
    sourceLanguage: z.string().min(1).max(16),
    lines: z.array(LineSchema).min(1).max(40),
    limit: z.number().int().min(1).max(10).optional().default(5),
  }),
  z.object({
    mode: z.literal("parse"),
    sourceLanguage: z.string().min(1).max(16),
    words: z
      .array(z.object({ id: z.string().min(1), surface: z.string().min(1) }))
      .min(1)
      .max(200),
  }),
  z.object({
    mode: z.literal("words"),
    sourceLanguage: z.string().min(1).max(16),
    words: z.array(WordReqSchema).min(1).max(100),
  }),
  z.object({
    mode: z.literal("join"),
    sourceLanguage: z.string().min(1).max(16),
    words: z.array(z.string().min(1).max(300)).min(2).max(20),
  }),
  z.object({
    mode: z.literal("word-splits"),
    sourceLanguage: z.string().min(1).max(16),
    word: z.string().min(1).max(300),
  }),
]);

const DEVANAGARI_IO = {
  schemeFrom: TransliterationScheme.DEVANAGARI,
  schemeTo: TransliterationScheme.DEVANAGARI,
};

/** Says what to do when the Sanskrit service is slow or cannot be reached. */
function serviceError(err: unknown): Error {
  if (err instanceof Error && err.name === "TimeoutError") {
    return new Error("The Sanskrit service took too long. Try again.");
  }
  if (err instanceof TypeError) {
    return new Error("The Sanskrit service could not be reached.");
  }
  return err instanceof Error ? err : new Error(String(err));
}

function makeDeps(signal: AbortSignal): WordResolverDeps {
  return {
    getTags: (devWord) =>
      queryLanguageTags(
        {
          text: devWord,
          schemeFrom: TransliterationScheme.DEVANAGARI,
          schemeTo: TransliterationScheme.DEVANAGARI,
        },
        { signal },
      ),
    lookupDhatu: (devRoot) =>
      queryDhatus(
        {
          dhatu: devRoot,
          schemeFrom: TransliterationScheme.DEVANAGARI,
          schemeTo: TransliterationScheme.DEVANAGARI,
        },
        { signal },
      ),
    // Always Devanagari + mode "all": avoids loose-ITRANS & Latin meaning fallback
    quickDict: async (devTerm, limit) => {
      const hits = await quickLookupWords(dictionarySpelling(devTerm), limit, "all");
      return hits.map((h) => ({
        id: h.id,
        origin: h.origin,
        word:
          h.word.find((w) => w.language === "SAN")?.value ??
          h.word[0]?.value ??
          "",
        description:
          h.description.find((d) => d.language === "ENG")?.value ??
          h.description[0]?.value ??
          "",
      }));
    },
    serviceDict: (devTerm, origins, limit) =>
      queryServiceDictionary(
        {
          search: devTerm,
          searchScheme: TransliterationScheme.DEVANAGARI,
          outputScheme: TransliterationScheme.DEVANAGARI,
          origin: origins,
          limit,
        },
        { signal },
      ),
    splitPairs: (devWord) =>
      querySplitPairs(
        {
          text: devWord,
          schemeFrom: TransliterationScheme.DEVANAGARI,
          schemeTo: TransliterationScheme.DEVANAGARI,
          validOnly: true,
        },
        { signal },
      ),
  };
}

/**
 * Streaming NDJSON route handler for Ślokam Analysis pipelines.
 * Runs outside Next.js's sequential Server Action queue so autosave and quick
 * dictionary lookups never block behind a slow split/parse/resolve run.
 */
export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const parsed = RequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request" },
      { status: 400 },
    );
  }
  const body = parsed.data;
  const signal = request.signal;
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (payload: Record<string, unknown>) => {
        if (signal.aborted) return;
        controller.enqueue(encoder.encode(`${JSON.stringify(payload)}\n`));
      };
      try {
        if (body.mode === "splits") {
          for (const line of body.lines) {
            if (signal.aborted) break;
            const devLine = toDevanagariQuery(line.text, body.sourceLanguage);
            try {
              const splits = await querySandhiSplits(
                {
                  text: devLine,
                  schemeFrom: TransliterationScheme.DEVANAGARI,
                  schemeTo: TransliterationScheme.DEVANAGARI,
                  limit: body.limit,
                },
                { signal },
              );
              send({
                type: "line-splits",
                lineId: line.id,
                candidates: splits.filter((s) => s.length > 0),
              });
            } catch (err) {
              send({
                type: "line-error",
                lineId: line.id,
                error: err instanceof Error ? err.message : String(err),
              });
            }
          }
        } else if (body.mode === "parse") {
          const joined = body.words
            .map((w) => toDevanagariQuery(w.surface, body.sourceLanguage))
            .filter(Boolean)
            .join(" ");
          try {
            const result = await queryPreSegmentedParse(
              {
                text: joined,
                schemeFrom: TransliterationScheme.DEVANAGARI,
                schemeTo: TransliterationScheme.DEVANAGARI,
              },
              { signal },
            );
            const relations: Array<{ from: string; to: string; label: string }> = [];
            const graph = result?.analysis?.[0]?.graph ?? [];
            for (const item of graph) {
              const toIdx = item.node?.index;
              const fromIdx = item.predecessor?.index;
              if (
                fromIdx === undefined ||
                toIdx === undefined ||
                fromIdx === toIdx ||
                !body.words[fromIdx] ||
                !body.words[toIdx]
              ) {
                continue;
              }
              relations.push({
                from: body.words[fromIdx].id,
                to: body.words[toIdx].id,
                label: item.relation ?? "related",
              });
            }
            send({
              type: "parse",
              status: result?.status ?? "NO_PARSE",
              relations,
            });
          } catch (err) {
            if (signal.aborted) return;
            const isTimeout =
              err instanceof Error &&
              (err.name === "TimeoutError" || /timeout|aborted/i.test(err.message));
            if (isTimeout) {
              send({ type: "parse", status: "TIMEOUT", relations: [] });
            } else {
              throw err;
            }
          }
        } else if (body.mode === "join") {
          try {
            const joins = await querySandhiJoins(
              {
                words: body.words.map((w) =>
                  toDevanagariQuery(w, body.sourceLanguage),
                ),
                ...DEVANAGARI_IO,
              },
              { signal },
            );
            send({ type: "joins", forms: joinedForms(joins) });
          } catch (err) {
            throw serviceError(err);
          }
        } else if (body.mode === "word-splits") {
          const text = toDevanagariQuery(body.word, body.sourceLanguage);
          const [splits, pairs] = await Promise.allSettled([
            querySandhiSplits({ text, ...DEVANAGARI_IO, limit: 10 }, { signal }),
            querySplitPairs({ text, ...DEVANAGARI_IO, validOnly: true }, { signal }),
          ]);
          // One of the two is enough to offer a choice
          if (splits.status === "rejected" && pairs.status === "rejected") {
            throw serviceError(splits.reason);
          }
          send({
            type: "word-splits",
            options: wordSplitOptions(
              splits.status === "fulfilled" ? splits.value : [],
              pairs.status === "fulfilled" ? pairs.value : [],
            ),
          });
        } else {
          // Bounded concurrency (3 words at a time) to stream results quickly
          const deps = makeDeps(signal);
          // Words explained by hand in other imported verses, found in one go
          const uses = findWordUses(
            body.words.map((w) =>
              toDevanagariQuery(w.surface, body.sourceLanguage),
            ),
          ).catch((err) => {
            console.warn("[analysis] library word search failed:", err);
            return null;
          });
          const queue = [...body.words];
          const worker = async () => {
            while (queue.length > 0 && !signal.aborted) {
              const word = queue.shift()!;
              const patch = await resolveWordCascade({
                wordId: word.id,
                surface: word.surface,
                sourceLanguage: body.sourceLanguage,
                existingReadings: word.existingReadings,
                existingGlosses: word.existingGlosses,
                deps,
              });
              const known =
                (await uses)?.get(
                  toDevanagariQuery(word.surface, body.sourceLanguage),
                ) ?? [];
              send({
                type: "word",
                wordId: word.id,
                ...patch,
                // what a person wrote comes before what was looked up
                readings: [...known.flatMap((u) => u.readings), ...patch.readings],
                glosses: [...known.flatMap((u) => u.glosses), ...patch.glosses],
              });
            }
          };
          await Promise.all([worker(), worker(), worker()]);
        }
        send({ type: "done" });
      } catch (err) {
        if (!signal.aborted) {
          send({
            type: "error",
            error: err instanceof Error ? err.message : String(err),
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
}
