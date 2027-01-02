"use client";

import { useState, type ReactNode } from "react";
import { MergeIcon, ScissorsIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import {
  editScheme,
  scriptFont,
  typedToDevanagari,
  writeAsOneWord,
} from "@/lib/slokam-analysis/source";
import type { WordAnalysis } from "@/lib/slokam-analysis/types";
import { toggleMergeRange } from "@/lib/slokam-analysis/word-forms";
import { cn } from "@/lib/utils";
import useAnalysisStore from "./analysis-store";
import { Sanskrit } from "./studio-parts";
import type { SplitJoin } from "./use-split-join";

/** One result to take: a joined form, or the parts of a split. */
function Choice({
  children,
  note,
  onClick,
}: {
  children: ReactNode;
  note?: string;
  onClick: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className="flex w-full items-center justify-between gap-2 rounded-md border px-3 py-2 text-left transition-colors hover:border-primary hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="min-w-0 text-base">{children}</span>
        {note && (
          <span className="shrink-0 text-xs text-muted-foreground">{note}</span>
        )}
      </button>
    </li>
  );
}

function TypedForm({
  label,
  button,
  onSubmit,
}: {
  label: string;
  button: string;
  /** Gets the typed words in Devanagari */
  onSubmit: (words: string[]) => void;
}) {
  const scheme = useAnalysisStore((s) => s.doc?.displayScheme);
  const [typed, setTyped] = useState("");
  if (!scheme) return null;
  const words = typed
    .split(/[\s+]+/)
    .map((w) => typedToDevanagari(w, editScheme(scheme)))
    .filter(Boolean);
  return (
    <form
      className="flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (words.length > 0) onSubmit(words);
      }}
    >
      <Input
        value={typed}
        onChange={(e) => setTyped(e.target.value)}
        aria-label={label}
        placeholder={label}
        className={cn("min-w-0 flex-1", typed && scriptFont(scheme))}
      />
      <Button type="submit" variant="outline" disabled={words.length === 0}>
        {button}
      </Button>
    </form>
  );
}

/** Joining the word with its neighbours, and taking it apart. */
export default function WordSplitJoin({
  word,
  tool,
  aiParts,
}: {
  word: WordAnalysis;
  tool: SplitJoin;
  /** Parts an AI model named for this word */
  aiParts: string[];
}) {
  const doc = useAnalysisStore((s) => s.doc);
  const picked = useAnalysisStore((s) => s.joinIds);
  const setJoinIds = useAnalysisStore((s) => s.setJoinIds);
  if (!doc) return null;

  if (word.locked) {
    return (
      <p className="text-sm text-muted-foreground">
        This word is locked. Unlock it to join or split it.
      </p>
    );
  }

  const { joins, splits } = tool;
  const lineWordIds = doc.activeWordIds.filter(
    (id) => doc.words[id]?.lineId === word.lineId,
  );
  const joinIds = picked.includes(word.id) ? picked : [word.id];
  const lockedOne = joinIds.some((id) => doc.words[id]?.locked);
  const together = writeAsOneWord(
    joinIds.map((id) => doc.words[id]?.surface ?? "").join(" "),
  );
  const joinAnswered = !!joins.found || !!joins.error;

  const options = [
    ...(splits.found ?? []).map((parts) => ({ parts, note: "" })),
    ...(word.suggestedSplit ?? []).map((parts) => ({ parts, note: "" })),
    ...(aiParts.length > 1 ? [{ parts: aiParts, note: "AI" }] : []),
  ].filter(
    ({ parts }, i, all) =>
      all.findIndex((o) => o.parts.join(" ") === parts.join(" ")) === i,
  );

  const joining = joinIds.length > 1;

  return (
    <div className="flex flex-col gap-6">
      <section className="space-y-2.5">
        <h4 className="text-sm font-medium">Split this word</h4>
        <Button
          variant="outline"
          size="sm"
          disabled={splits.loading}
          onClick={tool.findSplits}
        >
          {splits.loading ? <Spinner /> : <ScissorsIcon />}
          Find splits
        </Button>
        {splits.error && (
          <p className="text-sm text-destructive" role="alert">
            {splits.error}
          </p>
        )}
        {options.length > 0 ? (
          <>
            <p className="text-xs text-muted-foreground">
              Tap a split to put its parts in place of the word.
            </p>
            <ul className="space-y-1.5">
              {options.map(({ parts, note }) => (
                <Choice
                  key={parts.join(" ")}
                  note={note}
                  onClick={() => tool.split(parts)}
                >
                  <Sanskrit>{parts.join(" + ")}</Sanskrit>
                </Choice>
              ))}
            </ul>
          </>
        ) : (
          splits.found && (
            <p className="text-sm text-muted-foreground">
              The service knows no split. Type the parts below.
            </p>
          )
        )}
        <TypedForm
          label="Parts, with a space between"
          button="Split"
          onSubmit={(parts) => parts.length > 1 && tool.split(parts)}
        />
      </section>

      {lineWordIds.length > 1 && (
        // what the reader is doing now comes first
        <section className={cn("space-y-2.5", joining && "order-first")}>
          <h4 className="text-sm font-medium">Join with its neighbours</h4>
          <div className="flex flex-wrap gap-1.5">
            {lineWordIds.map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={joinIds.includes(id)}
                aria-disabled={id === word.id}
                onClick={() =>
                  id !== word.id &&
                  setJoinIds(toggleMergeRange(lineWordIds, word.id, joinIds, id))
                }
                className={cn(
                  "rounded-md border px-2 py-1 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  joinIds.includes(id)
                    ? "border-primary bg-primary/10"
                    : "hover:border-primary/50",
                )}
              >
                <Sanskrit>{doc.words[id].surface}</Sanskrit>
              </button>
            ))}
          </div>
          <Button
            variant="outline"
            size="sm"
            disabled={!joining || lockedOne || joins.loading}
            onClick={() => tool.findJoins(joinIds)}
          >
            {joins.loading ? <Spinner /> : <MergeIcon />}
            {joining ? `Join ${joinIds.length} words` : "Tap the words to join"}
          </Button>
          {lockedOne && (
            <p className="text-sm text-muted-foreground">
              One of these words is locked.
            </p>
          )}
          {joins.error && (
            <p className="text-sm text-destructive" role="alert">
              {joins.error}
            </p>
          )}
          {joinAnswered && joining && (
            <>
              <p className="text-xs text-muted-foreground">
                {joins.found?.length
                  ? "Tap the form that is right here."
                  : "The service gave no joined form. Write the words together, or type the form."}
              </p>
              <ul className="space-y-1.5">
                {(joins.found ?? []).map((form) => (
                  <Choice key={form} onClick={() => tool.join(joinIds, form)}>
                    <Sanskrit>{form}</Sanskrit>
                  </Choice>
                ))}
                {!joins.found?.includes(together) && (
                  <Choice
                    note="Written together"
                    onClick={() => tool.join(joinIds, together)}
                  >
                    <Sanskrit>{together}</Sanskrit>
                  </Choice>
                )}
              </ul>
              <TypedForm
                label="Or type the joined form"
                button="Join"
                onSubmit={(words) => tool.join(joinIds, words.join(""))}
              />
            </>
          )}
        </section>
      )}
    </div>
  );
}
