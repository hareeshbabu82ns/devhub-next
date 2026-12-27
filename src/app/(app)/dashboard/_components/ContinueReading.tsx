"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { BookOpen } from "lucide-react";
import { fetchRecentBooks } from "@/app/actions/reading-actions";
import { Skeleton } from "@/components/ui/skeleton";
import OptimizedImage from "@/components/utils/optimized-image";
import { useLanguageAtomValue } from "@/hooks/use-config";
import { ENTITY_DEFAULT_IMAGE_THUMBNAIL } from "@/lib/constants";
import { readableText } from "@/lib/reader";
import type { RecentBook } from "@/lib/reading-place";
import { cn } from "@/lib/utils";
import {
  fontOf,
  oneLine,
  pathTitle,
} from "../../entities/[entityId]/read/titles";

/** The books read last, each opening where reading stopped. */
const ContinueReading = () => {
  const language = useLanguageAtomValue();
  const { data: books, isLoading } = useQuery({
    queryKey: ["reading", "recent"],
    queryFn: () => fetchRecentBooks(),
    retry: 1,
  });
  // nothing read yet, or not available: the page does without it
  if (!isLoading && !books?.length) return null;

  return (
    <section aria-labelledby="continue-reading" className="space-y-2 pt-1">
      <h2
        id="continue-reading"
        className="px-1 font-sans text-base font-medium sm:text-lg"
      >
        Continue reading
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {books
          ? books.map((book) => (
              // on a phone the latest three, or the rest is far down
              <li key={book.id} className="min-w-0 max-sm:nth-[n+4]:hidden">
                <BookCard book={book} language={language} />
              </li>
            ))
          : [1, 2, 3].map((i) => (
              <li key={i}>
                <Skeleton className="h-20 rounded-xl" />
              </li>
            ))}
      </ul>
    </section>
  );
};

function BookCard({ book, language }: { book: RecentBook; language: string }) {
  const title = oneLine(readableText(book.title, language));
  const chapter = pathTitle(book.path, language);
  const finished = book.progress === 1;
  const image =
    book.thumbnail !== ENTITY_DEFAULT_IMAGE_THUMBNAIL && book.thumbnail;
  return (
    <Link
      href={`/entities/${book.id}/read`}
      title={finished ? "Read again from the beginning" : "Go on reading"}
      className="relative flex h-20 items-center gap-3 overflow-hidden rounded-xl border border-border/40 bg-background/60 px-3 shadow-sm backdrop-blur-md transition-colors hover:border-primary/40 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-md bg-primary/10 text-primary">
        {image ? (
          <OptimizedImage
            src={image}
            alt=""
            width={96}
            height={96}
            className="size-full object-cover"
          />
        ) : (
          <BookOpen className="size-5" aria-hidden />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className={cn("block truncate font-medium", fontOf(language))}>
          {title}
        </span>
        <span className="flex text-sm text-muted-foreground">
          {finished ? (
            "Finished"
          ) : (
            <>
              {chapter && (
                <span className={cn("truncate", fontOf(language))}>
                  {chapter}
                </span>
              )}
              <span className="shrink-0 whitespace-pre tabular-nums">
                {chapter ? " · verse" : "Verse"} {book.number} of {book.count}
              </span>
            </>
          )}
        </span>
      </span>
      {book.progress !== null && (
        <span
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-0.5 bg-primary/15"
        >
          <span
            className="block h-full bg-primary"
            style={{ width: `${book.progress * 100}%` }}
          />
        </span>
      )}
    </Link>
  );
}

export default ContinueReading;
