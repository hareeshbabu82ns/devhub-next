import AskAIChat from "@/components/features/ai/AskAIChat";
import RagIndexTrigger from "@/components/features/ai/RagIndexTrigger";
import { PageHeader } from "@/components/shared/page-header";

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
        actions={<RagIndexTrigger scopeId={null} />}
      />
      <AskAIChat draft={initialDraft} />
    </div>
  );
}
