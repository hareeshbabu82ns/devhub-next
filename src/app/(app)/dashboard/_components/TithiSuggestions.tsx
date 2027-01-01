"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { usePanchangam } from "@/hooks/use-panchangam";
import { useLanguageAtomValue } from "@/hooks/use-config";
import type { GlobalSearchResults } from "@/lib/global-search-types";
import { getDevotionalSuggestion } from "@/lib/panchangam/devotional-suggestions";

export default function TithiSuggestions() {
  const { data } = usePanchangam();
  const language = useLanguageAtomValue();
  const info = data?.consizeInfo;

  const suggestion = info ? getDevotionalSuggestion(info) : null;
  const searchTerm = suggestion?.searchTerm ?? "";

  const { data: matches } = useQuery({
    queryKey: ["tithi-suggestions", searchTerm, language],
    queryFn: async () => {
      const url = `/api/search?q=${encodeURIComponent(searchTerm)}&lang=${encodeURIComponent(language)}`;
      const res = await fetch(url);
      if (!res.ok) return [];
      const body = (await res.json()) as GlobalSearchResults;
      return body.entities.slice(0, 4);
    },
    enabled: searchTerm.length >= 2,
    staleTime: 5 * 60_000,
    retry: false,
  });

  if (!suggestion) return null;

  return (
    <Card className="border-primary/25 bg-card/70 shadow-sm">
      <CardContent className="flex flex-col gap-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="border-primary/40 text-primary">
                {suggestion.badge}
              </Badge>
              {info?.day?.panchang?.nakshatraToday?.name && (
                <span className="text-xs text-muted-foreground">
                  {info.day.panchang.nakshatraToday.name}
                </span>
              )}
            </div>
            <h2 className="font-display text-xl leading-snug sm:text-2xl">
              {suggestion.title}
            </h2>
            <p className="font-serif text-sm italic text-muted-foreground">
              {suggestion.reason}
            </p>
            {suggestion.tags.length > 1 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {suggestion.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/entities?search=${encodeURIComponent(tag)}`}
                    className="rounded-full border border-border/70 bg-background/60 px-2.5 py-0.5 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                  >
                    {tag}
                  </Link>
                ))}
              </div>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <Button variant="outline" size="sm" className="h-8 gap-1.5" asChild>
              <Link href={`/entities?search=${encodeURIComponent(suggestion.searchTerm)}`}>
                <BookOpen className="size-3.5" />
                Browse {suggestion.deity}
              </Link>
            </Button>
            <Button variant="ghost" size="sm" className="h-8 gap-1.5" asChild>
              <Link href={`/ask?q=${encodeURIComponent(suggestion.aiPrompt)}`}>
                <Sparkles className="size-3.5 text-primary" />
                Ask AI
              </Link>
            </Button>
          </div>
        </div>

        {matches && matches.length > 0 && (
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {matches.map((item) => (
              <Link
                key={item.id}
                href={item.readHref ?? item.href}
                className="flex min-w-0 flex-col rounded-md border border-border/60 bg-background/60 px-3 py-2 transition-colors hover:border-primary/40 hover:bg-accent/50"
              >
                <span className="truncate text-sm font-medium">
                  {item.title}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  {item.typeLabel}
                </span>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
