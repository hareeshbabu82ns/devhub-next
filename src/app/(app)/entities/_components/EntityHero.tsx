"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, Plus } from "lucide-react";
import { fetchReadingPlace } from "@/app/actions/reading-actions";
import EntityPlayButton from "@/components/blocks/EntityPlayButton";
import { Artwork, hasArtwork } from "@/components/blocks/image-tiles";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import OptimizedImage from "@/components/utils/optimized-image";
import { useLanguageAtomValue } from "@/hooks/use-config";
import { entityTypeLabel, entityTypeName } from "@/lib/entity-types";
import { cn } from "@/lib/utils";
import { TileModel } from "@/types/entities";
import { fontOf, pathTitle } from "../[entityId]/read/titles";

interface EntityHeroProps {
  model: TileModel;
  /** What it is made of, e.g. chapters. */
  childType?: string;
  /** Opens the form for adding to it; none for a verse. */
  onAdd?: () => void;
}

/**
 * The opening of a god, a book or a chapter: its picture, its title, and the
 * two things to do here, read and listen.
 */
export default function EntityHero({
  model,
  childType,
  onAdd,
}: EntityHeroProps) {
  const language = useLanguageAtomValue();
  const [viewing, setViewing] = useState(false);
  const { data: place } = useQuery({
    queryKey: ["reading", "place", model.id],
    queryFn: () => fetchReadingPlace(model.id),
    enabled: !!onAdd,
  });

  const count = model.childrenCount ?? 0;
  const art = hasArtwork(model.src);
  const chapter = place?.resumable ? pathTitle(place.path, language) : "";
  // under a god or an author are books of all kinds, so only their number
  const parts =
    childType && !["GOD", "AUTHOR"].includes(model.type)
      ? `${count} ${entityTypeName(childType, language)}`
      : count;
  const details = [model.subTitle, count > 0 && parts].filter(Boolean);

  return (
    <section
      className={cn(
        "relative isolate mt-1 grid gap-4 pb-2",
        art &&
          "grid-cols-[auto_minmax(0,1fr)] @2xl/main-content:grid-rows-[1fr_auto] @2xl/main-content:gap-x-8 @2xl/main-content:gap-y-5",
      )}
    >
      {art && (
        <>
          {/* the colours of the picture, faintly behind the text */}
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-x-2 -top-14 bottom-0 -z-10 overflow-hidden opacity-20 mask-t-from-70% mask-b-from-40% dark:opacity-30"
          >
            <Artwork
              src={model.src}
              alt=""
              sizes="64px"
              eager
              className="scale-125 blur-3xl"
            />
          </div>
          <button
            type="button"
            onClick={() => setViewing(true)}
            title="See the whole picture"
            aria-label={`See the whole picture of ${model.title}`}
            className="relative aspect-4/5 w-36 cursor-zoom-in overflow-hidden rounded-xl bg-card shadow-lg ring-1 ring-border/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring xs:w-44 @2xl/main-content:row-span-2 @2xl/main-content:w-56 @5xl/main-content:w-64"
          >
            <Artwork
              src={model.src}
              alt=""
              sizes="(min-width: 640px) 256px, 176px"
              eager
            />
          </button>
        </>
      )}
      <div className="min-w-0 self-end">
        <h1
          className={cn(
            // padded: the marks above and below the line would be cut off
            "line-clamp-5 py-1 text-2xl leading-normal [overflow-wrap:anywhere] @2xl/main-content:text-4xl @2xl/main-content:leading-normal",
            fontOf(language) || "font-display",
          )}
        >
          {model.title}
        </h1>
        <p className="mt-0.5 text-sm text-primary @2xl/main-content:text-base">
          {details.join(" · ")}
        </p>
        {place?.resumable && (
          <p className="mt-2 text-sm text-muted-foreground">
            You stopped at{" "}
            {chapter && (
              <span className={cn("break-words", fontOf(language))}>
                {chapter},{" "}
              </span>
            )}
            <span className="whitespace-nowrap">
              verse {place.number} of {place.count}
            </span>
          </p>
        )}
      </div>
      {onAdd && (
        <div
          className={cn(
            "flex gap-3 *:flex-1 @2xl/main-content:*:flex-none",
            art &&
              "col-span-full @2xl/main-content:col-span-1 @2xl/main-content:col-start-2",
          )}
        >
          {count > 0 ? (
            <>
              <Button className="h-11 px-6" asChild>
                <Link href={`/entities/${model.id}/read`}>
                  <BookOpen className="size-4" />
                  {place?.resumable ? "Resume" : "Read"}
                </Link>
              </Button>
              <EntityPlayButton
                entityId={model.id}
                label={entityTypeLabel(model.type).toLowerCase()}
              />
            </>
          ) : (
            <Button className="h-11 px-6" onClick={onAdd}>
              <Plus className="size-4" /> Add content
            </Button>
          )}
        </div>
      )}
      <Dialog open={viewing} onOpenChange={setViewing}>
        {/* the picture as large as the screen allows; a tap closes it */}
        <DialogContent
          className="block h-dvh max-w-none cursor-zoom-out border-0 bg-black/85 p-0 shadow-none sm:rounded-none [&>button]:right-3 [&>button]:top-3 [&>button]:flex [&>button]:size-10 [&>button]:items-center [&>button]:justify-center [&>button]:rounded-full [&>button]:bg-black/60 [&>button]:text-white"
          onClick={() => setViewing(false)}
        >
          <DialogTitle className="sr-only">{model.title}</DialogTitle>
          <DialogDescription className="sr-only">
            The whole picture
          </DialogDescription>
          <div className="absolute inset-x-2 inset-y-16 sm:inset-x-16 sm:inset-y-6">
            <OptimizedImage
              src={model.src}
              alt={model.title}
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
