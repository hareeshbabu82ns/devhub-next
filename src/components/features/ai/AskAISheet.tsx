"use client";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import AskAIChat from "./AskAIChat";

interface AskAISheetProps {
  scopeId?: string | null;
  scopeLabel?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** The AI question panel for a book, chapter or verse. */
export default function AskAISheet({
  scopeId,
  scopeLabel,
  open,
  onOpenChange,
}: AskAISheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      {/* full width on phones, a side panel on tablets and up */}
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-3 sm:max-w-xl"
      >
        <SheetHeader>
          <SheetTitle>Ask AI</SheetTitle>
          <SheetDescription className="sr-only">
            Ask a question about this content
          </SheetDescription>
        </SheetHeader>
        <AskAIChat scopeId={scopeId} scopeLabel={scopeLabel} />
      </SheetContent>
    </Sheet>
  );
}
