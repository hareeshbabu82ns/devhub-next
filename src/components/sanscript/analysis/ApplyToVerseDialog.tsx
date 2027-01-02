"use client";

import { useState } from "react";
import { AlertTriangleIcon } from "lucide-react";
import { toast } from "sonner";
import { applyToVerseAction } from "@/app/(app)/entities/analysis-actions";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { glossLanguageMismatch } from "@/lib/slokam-analysis/compose";
import { isMeaningStale } from "@/lib/slokam-analysis/hash";
import type {
  BranchSummary,
  SlokamAnalysisDoc,
  VersionSummary,
} from "@/lib/slokam-analysis/types";
import useAnalysisStore from "./analysis-store";
import { languageLabel } from "./studio-parts";

export default function ApplyToVerseDialog({
  open,
  onOpenChange,
  entityMeanings,
  withBranch,
  onApplied,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entityMeanings: Array<{ language: string; value: string }>;
  /** Calls back with the open branch once earlier saves have ended */
  withBranch: <T>(
    work: (branch: BranchSummary) => Promise<T>,
  ) => Promise<T | null>;
  onApplied: (
    result: {
      branch: BranchSummary;
      version: VersionSummary;
      updatedMeanings: Array<{ language: string; value: string }>;
    },
    appliedDoc: SlokamAnalysisDoc,
  ) => void;
}) {
  const doc = useAnalysisStore((s) => s.doc);
  const mismatch = doc ? glossLanguageMismatch(doc) : null;
  const polished = doc?.meaning.polishedText.trim() ?? "";
  // Never propose an English literal draft under another target language (e.g. Telugu)!
  const canApplyMeaning = Boolean(polished);
  const meaningStale = doc ? isMeaningStale(doc) : false;

  const [applyMeaning, setApplyMeaning] = useState(canApplyMeaning);
  const [applyWordMeaning, setApplyWordMeaning] = useState(true);
  const [applyAnvaya, setApplyAnvaya] = useState(true);
  const [applyWordAnalysis, setApplyWordAnalysis] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!doc) return null;
  const meaningLang = doc.meaningLanguage;
  const language = languageLabel(meaningLang);
  const existingMeaning =
    entityMeanings.find((m) => m.language === meaningLang)?.value ?? "";
  const effectiveApplyMeaning = applyMeaning && canApplyMeaning;

  const submit = async () => {
    setBusy(true);
    try {
      await withBranch(async (branch) => {
        const res = await applyToVerseAction({
          branchId: branch.id,
          expectedRevision: branch.revision,
          doc,
          applyMeaning: effectiveApplyMeaning,
          expectedMeaning: existingMeaning,
          meaningLanguage: meaningLang,
          applyWordMeaning,
          applyAnvaya,
          applyWordAnalysis,
        });
        if (res.status === "error") {
          toast.error(res.error);
          return;
        }
        onApplied(res.data, doc);
        toast.success(
          `Applied ${res.data.applied.join(", ") || "snapshot"} (saved v${res.data.version.versionNumber})`,
        );
        onOpenChange(false);
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not apply");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Apply to the verse</DialogTitle>
          <DialogDescription>
            Only what you tick is written. Applying again replaces what this
            branch wrote before, and a version is saved first.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm">
              <Checkbox
                checked={effectiveApplyMeaning}
                onCheckedChange={(v) => setApplyMeaning(!!v)}
                disabled={!canApplyMeaning}
              />
              <Label className="font-medium">
                Translation in {language}
              </Label>
            </label>
            {!canApplyMeaning && (
              <p className="text-xs text-muted-foreground">
                {mismatch
                  ? `There is no ${language} translation yet, and the literal draft has ${languageLabel(mismatch)} meanings. Write the translation first.`
                  : "Write the translation first, by hand or with AI."}
              </p>
            )}
            {effectiveApplyMeaning && meaningStale && (
              <p className="flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-300">
                <AlertTriangleIcon className="size-3.5" />
                This meaning is out of date with your latest word choices.
              </p>
            )}
            {effectiveApplyMeaning && (
              <div className="grid grid-cols-1 gap-2 rounded-lg border bg-muted/20 p-3 text-xs sm:grid-cols-2">
                <div>
                  <div className="mb-1 font-medium text-muted-foreground">
                    Current meaning
                  </div>
                  <p className="whitespace-pre-wrap leading-relaxed">
                    {existingMeaning || "(empty)"}
                  </p>
                </div>
                <div>
                  <div className="mb-1 font-medium text-primary">
                    Proposed meaning
                  </div>
                  <p className="whitespace-pre-wrap leading-relaxed">
                    {polished}
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2 border-t pt-3">
            <label className="flex items-center gap-2 text-sm">
              <Checkbox
                checked={applyWordMeaning}
                onCheckedChange={(v) => setApplyWordMeaning(!!v)}
              />
              <span>Word-by-word meanings</span>
            </label>
            <label className="flex items-center gap-2 text-sm">
              <Checkbox
                checked={applyAnvaya}
                onCheckedChange={(v) => setApplyAnvaya(!!v)}
              />
              <span>Sentence order (anvaya)</span>
            </label>
            <label className="flex items-center gap-2 text-sm">
              <Checkbox
                checked={applyWordAnalysis}
                onCheckedChange={(v) => setApplyWordAnalysis(!!v)}
              />
              <span>Grammar and relations between words</span>
            </label>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={busy}>
            Cancel
          </Button>
          <Button
            onClick={() => void submit()}
            disabled={
              busy ||
              (!effectiveApplyMeaning &&
                !applyWordMeaning &&
                !applyAnvaya &&
                !applyWordAnalysis)
            }
          >
            {busy && <Spinner />}
            Apply selected
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
