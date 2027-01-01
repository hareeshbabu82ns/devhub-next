import Link from "next/link";
import { ClipboardCheck } from "lucide-react";
import AskAIChat from "@/components/features/ai/AskAIChat";
import RagIndexTrigger from "@/components/features/ai/RagIndexTrigger";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Ask AI" };

export default async function AskPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const initialDraft = q?.trim() ? { text: q.trim(), at: 1 } : null;

  return (
    <div className="mx-auto flex h-[calc(100dvh_-_theme(spacing.24))] w-full max-w-3xl flex-col gap-2">
      <PageHeader
        compact
        rule
        eyebrow="Assistant"
        title="Ask AI"
        actions={
          <>
            <Button variant="outline" size="sm" className="gap-1.5" asChild>
              <Link href="/ask/review">
                <ClipboardCheck className="size-4" />
                Review Queue
              </Link>
            </Button>
            <RagIndexTrigger scopeId={null} />
          </>
        }
      />
      <AskAIChat draft={initialDraft} />
    </div>
  );
}
