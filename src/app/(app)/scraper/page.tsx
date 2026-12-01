"use client";

import { ScraperLayout } from "./_components/scraper-layout";

export default function ScraperPage() {
  return (
    <div className="flex flex-col w-full space-y-4">
      <div className="flex flex-col space-y-2">
        <div className="text-eyebrow">Library</div>
        <h1 className="text-4xl font-semibold tracking-tight">Data Scraper</h1>
        <p className="font-serif italic text-muted-foreground text-lg">
          Extract content from various sources and create entities in the
          database.
        </p>
      </div>
      <hr className="rule-gilt" />
      <ScraperLayout />
    </div>
  );
}
