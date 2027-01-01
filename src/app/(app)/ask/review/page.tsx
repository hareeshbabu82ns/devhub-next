"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowLeft, Check, ExternalLink, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  approveAiAnnotation,
  listPendingAiAnnotations,
  rejectAiAnnotation,
} from "@/app/actions/ai-review-actions";

const REVIEW_KEY = ["ai-review", "pending"];

export default function AiReviewPage() {
  const queryClient = useQueryClient();

  const { data: items = [], isLoading, error } = useQuery({
    queryKey: REVIEW_KEY,
    queryFn: () => listPendingAiAnnotations(50),
  });

  const { mutate: approve, isPending: approving } = useMutation({
    mutationFn: (id: string) => approveAiAnnotation(id),
    onSuccess: () => {
      toast.success("Approved and kept");
      void queryClient.invalidateQueries({ queryKey: REVIEW_KEY });
    },
    onError: () => toast.error("Could not approve"),
  });

  const { mutate: reject, isPending: rejecting } = useMutation({
    mutationFn: (id: string) => rejectAiAnnotation(id),
    onSuccess: () => {
      toast.success("Annotation removed");
      void queryClient.invalidateQueries({ queryKey: REVIEW_KEY });
    },
    onError: () => toast.error("Could not remove"),
  });

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5 pb-10">
      <div>
        <Link
          href="/ask"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="size-4" />
          Back to Ask AI
        </Link>
      </div>

      <PageHeader
        eyebrow="AI Quality"
        title="Review Queue"
        subtitle="Verify AI-generated word-by-word notes and commentary summaries before relying on them."
        actions={
          <Badge variant="outline" className="tabular-nums">
            {items.length} pending
          </Badge>
        }
      />

      {isLoading ? (
        <div className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          Loading AI-generated notes…
        </div>
      ) : error ? (
        <p className="py-10 text-center text-sm text-destructive">
          Could not load review items.
        </p>
      ) : items.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center">
            <p className="font-display text-2xl">All caught up</p>
            <p className="mt-1 text-sm text-muted-foreground">
              There are no unreviewed AI-generated annotations right now.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-4">
          {items.map((item) => (
            <Card key={item.id}>
              <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-2 pb-2">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">{item.kind}</Badge>
                    <Badge variant="outline">{item.language}</Badge>
                    <span className="text-sm font-medium">{item.title}</span>
                  </div>
                  {item.versePreview && (
                    <p className="truncate font-serif text-sm italic text-muted-foreground">
                      {item.versePreview}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Button
                    size="sm"
                    className="h-8 gap-1"
                    disabled={approving || rejecting}
                    onClick={() => approve(item.id)}
                  >
                    <Check className="size-3.5" />
                    Approve
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 gap-1 text-destructive hover:text-destructive"
                    disabled={approving || rejecting}
                    onClick={() => reject(item.id)}
                  >
                    <Trash2 className="size-3.5" />
                    Delete
                  </Button>
                  <Button variant="ghost" size="icon" className="size-8" asChild>
                    <Link href={item.entityHref} title="Open verse to edit">
                      <ExternalLink className="size-3.5" />
                    </Link>
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="markdown-content max-h-64 overflow-y-auto rounded-md border bg-muted/30 p-3 text-sm leading-relaxed">
                  <Markdown remarkPlugins={[remarkGfm]}>{item.text}</Markdown>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
