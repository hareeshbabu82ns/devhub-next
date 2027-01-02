"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { PlusIcon, SearchIcon } from "lucide-react";
import { toast } from "sonner";
import {
  findWordInLibraryAction,
  searchServiceDictionaryAction,
  searchWordDictionaryAction,
  type ActionResult,
} from "@/app/(app)/entities/analysis-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  editScheme,
  scriptFont,
  toDisplayScript,
  typedToDevanagari,
} from "@/lib/slokam-analysis/source";
import type { WordAnalysis, WordGloss } from "@/lib/slokam-analysis/types";
import { cn } from "@/lib/utils";
import useAnalysisStore from "./analysis-store";
import { GrammarTags, Sanskrit } from "./studio-parts";

const SOURCES = [
  { value: "devhub", label: "Dictionaries" },
  { value: "service", label: "Service" },
  { value: "library", label: "Library" },
] as const;
type Source = (typeof SOURCES)[number]["value"];

const MAX_TERMS = 6;

async function dataOf<T>(result: Promise<ActionResult<T>>): Promise<T> {
  const res = await result;
  if (res.status === "error") throw new Error(res.error);
  return res.data;
}

/** The word, its stems and the members of the compound: all worth a look-up. */
const termsOf = (word: WordAnalysis) =>
  [
    ...new Set([
      word.surface,
      ...word.readings.flatMap((r) => [
        r.stem,
        ...(r.compoundParts ?? []).map((p) => p.stem),
      ]),
    ]),
  ]
    .filter(Boolean)
    .slice(0, MAX_TERMS);

/** Searches the dictionaries and the library, and takes meanings from there. */
export default function WordLookup({
  word,
  entityId,
}: {
  word: WordAnalysis;
  entityId: string;
}) {
  const doc = useAnalysisStore((s) => s.doc);
  const [source, setSource] = useState<Source>("devhub");
  const [term, setTerm] = useState(word.surface);
  const [typed, setTyped] = useState("");
  if (!doc) return null;
  const script = editScheme(doc.displayScheme);

  return (
    <div className="space-y-3">
      <ToggleGroup
        type="single"
        variant="outline"
        size="sm"
        value={source}
        onValueChange={(v) => v && setSource(v as Source)}
        aria-label="Where to look"
        className="grid grid-cols-3"
      >
        {SOURCES.map((s) => (
          <ToggleGroupItem key={s.value} value={s.value}>
            {s.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const next = typedToDevanagari(typed, script);
          if (next) setTerm(next);
        }}
      >
        <Input
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          aria-label="Another word to look up"
          placeholder={toDisplayScript(term, doc.sourceLanguage, script)}
          className={cn("min-w-0 flex-1", scriptFont(script))}
        />
        <Button type="submit" variant="outline" disabled={!typed.trim()}>
          <SearchIcon />
          Search
        </Button>
      </form>
      <div className="flex flex-wrap gap-1.5">
        {termsOf(word).map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={t === term}
            onClick={() => {
              setTerm(t);
              setTyped("");
            }}
            className={cn(
              "rounded-full border px-2.5 py-0.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              t === term
                ? "border-primary bg-primary/10"
                : "hover:border-primary/50",
            )}
          >
            <Sanskrit>{t}</Sanskrit>
          </button>
        ))}
      </div>
      {source === "library" ? (
        <LibraryResults word={word} term={term} entityId={entityId} />
      ) : (
        <DictionaryResults
          key={source}
          word={word}
          term={term}
          source={source}
        />
      )}
    </div>
  );
}

function Waiting({ error, empty }: { error: Error | null; empty: boolean }) {
  if (error) {
    return (
      <p className="text-sm text-destructive" role="alert">
        {error.message}
      </p>
    );
  }
  return empty ? (
    <p className="text-sm text-muted-foreground">Nothing found.</p>
  ) : (
    <p className="flex items-center gap-2 text-sm text-muted-foreground">
      <Spinner /> Searching…
    </p>
  );
}

function DictionaryResults({
  word,
  term,
  source,
}: {
  word: WordAnalysis;
  term: string;
  source: "devhub" | "service";
}) {
  const { data, error } = useQuery({
    queryKey: ["slokam-dictionary", source, term],
    queryFn: () =>
      source === "service"
        ? dataOf(
            searchServiceDictionaryAction({
              query: term,
              sourceLanguage: "SAN",
              limit: 6,
            }),
          )
        : dataOf(
            searchWordDictionaryAction({
              query: term,
              sourceLanguage: "SAN",
              limit: 8,
            }),
          ),
    staleTime: Infinity,
    retry: false,
  });
  if (!data?.length) return <Waiting error={error} empty={!!data} />;
  return (
    <ul className="divide-y">
      {data.map((entry) => (
        <li key={entry.id} className="space-y-1.5 py-3 first:pt-0">
          <p className="flex items-baseline justify-between gap-2">
            <Sanskrit className="font-semibold">{entry.word}</Sanskrit>
            <span className="text-xs text-muted-foreground">{entry.origin}</span>
          </p>
          <Glosses word={word} glosses={entry.glossChips} />
          <Description text={entry.description.replace(/[*_`]/g, "")} />
        </li>
      ))}
    </ul>
  );
}

function Description({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  if (!text) return null;
  const long = text.length > 160;
  return (
    <div className="text-sm text-muted-foreground">
      <p className={cn(!open && long && "line-clamp-3")}>{text}</p>
      {long && (
        <Button
          variant="link"
          size="sm"
          className="h-auto p-0"
          onClick={() => setOpen(!open)}
        >
          {open ? "Less" : "Whole entry"}
        </Button>
      )}
    </div>
  );
}

function Glosses({
  word,
  glosses,
}: {
  word: WordAnalysis;
  glosses: WordGloss[];
}) {
  const addGloss = useAnalysisStore((s) => s.addGloss);
  const toggleGloss = useAnalysisStore((s) => s.toggleGloss);
  if (glosses.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {glosses.map((gloss) => (
        <Button
          key={gloss.id}
          size="sm"
          variant="secondary"
          className="h-auto min-h-7 whitespace-normal px-2 py-1 text-left"
          disabled={word.locked}
          onClick={() => {
            const known = word.glosses.find(
              (g) => g.text === gloss.text && g.language === gloss.language,
            );
            if (!known) addGloss(word.id, gloss);
            else if (!word.chosen.glossIds.includes(known.id)) {
              toggleGloss(word.id, known.id);
            }
            toast.success(`“${gloss.text}” is the meaning now`);
          }}
        >
          <PlusIcon />
          {gloss.text}
        </Button>
      ))}
    </div>
  );
}

function LibraryResults({
  word,
  term,
  entityId,
}: {
  word: WordAnalysis;
  term: string;
  entityId: string;
}) {
  const { data, error } = useQuery({
    queryKey: ["slokam-library", entityId, term],
    queryFn: () =>
      dataOf(
        findWordInLibraryAction({
          word: term,
          sourceLanguage: "SAN",
          entityId,
        }),
      ),
    staleTime: Infinity,
    retry: false,
  });
  if (!data || data.uses.length + data.verses.length === 0) {
    return <Waiting error={error} empty={!!data} />;
  }
  return (
    <div className="space-y-5">
      {data.uses.length > 0 && (
        <section className="space-y-2">
          <h4 className="text-sm font-medium">Explained in other verses</h4>
          <ul className="space-y-2.5">
            {data.uses.map((use, i) => (
              <li key={i} className="space-y-1">
                <p className="text-xs text-muted-foreground">
                  {use.entityId ? (
                    <a
                      href={`/entities/${use.entityId}`}
                      target="_blank"
                      rel="noreferrer"
                      className="underline underline-offset-4"
                    >
                      {use.work}
                    </a>
                  ) : (
                    use.work
                  )}
                  {!!use.readings[0]?.tags.length && (
                    <>
                      {" · "}
                      <GrammarTags tags={use.readings[0].tags} />
                    </>
                  )}
                </p>
                <Glosses word={word} glosses={use.glosses} />
              </li>
            ))}
          </ul>
        </section>
      )}
      {data.verses.length > 0 && (
        <section className="space-y-2">
          <h4 className="text-sm font-medium">Verses with this word</h4>
          <ul className="space-y-3">
            {data.verses.map((verse) => (
              <li key={verse.entityId} className="space-y-1 text-sm">
                <a
                  href={`/entities/${verse.entityId}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-muted-foreground underline underline-offset-4"
                >
                  {verse.reference}
                </a>
                <p className="line-clamp-3">
                  <Sanskrit>{verse.text}</Sanskrit>
                </p>
                {verse.meaning && (
                  <p className="line-clamp-2 text-muted-foreground">
                    {verse.meaning}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
