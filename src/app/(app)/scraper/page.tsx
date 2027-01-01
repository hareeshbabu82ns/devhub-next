"use client";

import { PageHeader } from "@/components/shared/page-header";
import { ScraperLayout } from "./_components/scraper-layout";

export default function ScraperPage() {
  return (
    <div className="flex flex-col w-full space-y-4">
      <PageHeader
        eyebrow="Library"
        title="Data Scraper"
        subtitle="Extract content from various sources and create entities in the database."
      />
      <ScraperLayout />
    </div>
  );
}
