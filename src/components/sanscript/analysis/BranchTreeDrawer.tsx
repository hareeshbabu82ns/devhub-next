"use client";

import { useMemo, useState } from "react";
import {
  ArchiveIcon,
  GitBranchIcon,
  GitForkIcon,
  HistoryIcon,
  RotateCcwIcon,
} from "lucide-react";
import { toast } from "sonner";
import {
  archiveBranchAction,
  loadBranchAction,
  loadVersionAction,
} from "@/app/(app)/entities/analysis-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import { diffAnalysisDocs, type DiffEntry } from "@/lib/slokam-analysis/diff";
import type {
  BranchSummary,
  SlokamAnalysisDoc,
  VersionSummary,
} from "@/lib/slokam-analysis/types";
import { cn } from "@/lib/utils";
import useAnalysisStore from "./analysis-store";

type BranchNode = { branch: BranchSummary; depth: number };

function orderBranchTree(branches: BranchSummary[]): BranchNode[] {
  const byParent = new Map<string | null, BranchSummary[]>();
  const known = new Set(branches.map((b) => b.id));
  for (const b of branches) {
    const key = b.parentBranchId && known.has(b.parentBranchId) ? b.parentBranchId : null;
    byParent.set(key, [...(byParent.get(key) ?? []), b]);
  }
  const out: BranchNode[] = [];
  const walk = (parentId: string | null, depth: number) => {
    const kids = byParent.get(parentId) ?? [];
    for (const kid of kids) {
      out.push({ branch: kid, depth });
      walk(kid.id, depth + 1);
    }
  };
  walk(null, 0);
  return out;
}

export default function BranchTreeDrawer({
  open,
  onOpenChange,
  onSwitchBranch,
  onForkFromVersion,
  onRestoreDoc,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSwitchBranch: (branchId: string) => void;
  onForkFromVersion: (title: string, versionId?: string) => void;
  onRestoreDoc: (doc: SlokamAnalysisDoc, fromVersionNo: number) => void;
}) {
  const doc = useAnalysisStore((s) => s.doc);
  const currentBranch = useAnalysisStore((s) => s.branch);
  const branches = useAnalysisStore((s) => s.branches);
  const versions = useAnalysisStore((s) => s.versions);
  const setBranches = useAnalysisStore((s) => s.setBranches);

  const [forkTitle, setForkTitle] = useState("");
  const [selectedVersion, setSelectedVersion] = useState<{
    version: VersionSummary;
    diff: DiffEntry[];
    snapshot: SlokamAnalysisDoc;
  } | null>(null);
  const [comparedBranch, setComparedBranch] = useState<{
    branch: BranchSummary;
    doc: SlokamAnalysisDoc;
    diff: DiffEntry[];
  } | null>(null);
  const [loadingVer, setLoadingVer] = useState(false);

  const tree = useMemo(
    () => orderBranchTree(branches.filter((b) => b.status !== "archived")),
    [branches],
  );
  const archived = useMemo(
    () => branches.filter((b) => b.status === "archived"),
    [branches],
  );

  const inspectVersion = async (v: VersionSummary) => {
    if (!doc) return;
    setLoadingVer(true);
    try {
      const res = await loadVersionAction(v.id);
      if (res.status === "error") {
        toast.error(res.error);
        return;
      }
      setSelectedVersion({
        version: res.data.version,
        snapshot: res.data.doc,
        diff: diffAnalysisDocs(res.data.doc, doc),
      });
    } finally {
      setLoadingVer(false);
    }
  };

  const compareWithBranch = async (other: BranchSummary) => {
    if (!doc) return;
    setLoadingVer(true);
    try {
      const res = await loadBranchAction(other.id);
      if (res.status === "error") {
        toast.error(res.error);
        return;
      }
      setSelectedVersion(null);
      setComparedBranch({
        branch: res.data.branch,
        doc: res.data.doc,
        diff: diffAnalysisDocs(doc, res.data.doc),
      });
    } finally {
      setLoadingVer(false);
    }
  };

  const archive = async (branchId: string) => {
    const res = await archiveBranchAction(branchId, "archived");
    if (res.status === "error") {
      toast.error(res.error);
      return;
    }
    setBranches(branches.map((b) => (b.id === branchId ? res.data : b)));
    toast.success(`Archived “${res.data.title}”`);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex h-dvh w-full max-w-md flex-col gap-0 p-0">
        <SheetHeader className="border-b p-4 text-left">
          <SheetTitle className="flex items-center gap-2 text-base">
            <GitBranchIcon className="size-4" />
            Branches &amp; Versions
          </SheetTitle>
          <SheetDescription className="text-xs">
            Fork from the current draft or any checkpoint to explore alternative splits and meanings safely.
          </SheetDescription>
        </SheetHeader>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
          {/* Quick fork */}
          <form
            className="flex gap-1.5"
            onSubmit={(e) => {
              e.preventDefault();
              if (!currentBranch) return;
              onForkFromVersion(
                forkTitle.trim() || `Fork of ${currentBranch.title}`,
              );
              setForkTitle("");
            }}
          >
            <Input
              value={forkTitle}
              onChange={(e) => setForkTitle(e.target.value)}
              placeholder="New branch name…"
              className="h-8 flex-1 text-xs"
            />
            <Button
              type="submit"
              size="sm"
              className="h-8 gap-1 text-xs"
              disabled={!currentBranch}
            >
              <GitForkIcon className="size-3.5" />
              Fork current
            </Button>
          </form>

          {/* Branch lineage tree */}
          <div className="space-y-2">
            <h4 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Exploration Paths ({tree.length})
            </h4>
            {tree.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No saved branch yet. Save or edit to create Main.
              </p>
            ) : (
              <div className="space-y-1.5">
                {tree.map(({ branch, depth }) => {
                  const active = branch.id === currentBranch?.id;
                  return (
                    <div
                      key={branch.id}
                      style={{ marginLeft: Math.min(depth, 4) * 14 }}
                      className={cn(
                        "rounded-lg border p-2.5 text-xs transition-colors",
                        active ? "border-primary bg-primary/5" : "hover:bg-muted/40",
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          className="min-w-0 flex-1 text-left"
                          onClick={() => onSwitchBranch(branch.id)}
                        >
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-semibold">{branch.title}</span>
                            <Badge variant="outline" className="text-[10px]">
                              v{branch.headVersionNumber}
                            </Badge>
                            {branch.status === "finalized" && (
                              <Badge variant="secondary" className="text-[10px]">
                                Applied
                              </Badge>
                            )}
                          </div>
                          {branch.parentBranchTitle && (
                            <p className="mt-0.5 text-[10px] text-muted-foreground">
                              From {branch.parentBranchTitle}
                              {branch.forkedFromVersionNo
                                ? ` v${branch.forkedFromVersionNo}`
                                : ""}
                            </p>
                          )}
                          {branch.meaningPreview && (
                            <p className="mt-1 line-clamp-1 text-muted-foreground">
                              {branch.meaningPreview}
                            </p>
                          )}
                        </button>
                        {!active && (
                          <div className="flex shrink-0 items-center gap-0.5">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 px-1.5 text-[10px]"
                              onClick={() => void compareWithBranch(branch)}
                            >
                              Compare
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-7"
                              title="Archive branch"
                              aria-label="Archive branch"
                              onClick={() => void archive(branch.id)}
                            >
                              <ArchiveIcon className="size-3.5" />
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Version timeline for active branch */}
          <div className="space-y-2 border-t pt-4">
            <h4 className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              <HistoryIcon className="size-3.5" />
              Versions ({versions.length})
            </h4>
            {versions.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No checkpoints saved yet. Press Save Version (⌘S) to snapshot progress.
              </p>
            ) : (
              <div className="space-y-1.5">
                {versions.map((v) => (
                  <div key={v.id} className="rounded-md border p-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        className="min-w-0 flex-1 text-left"
                        onClick={() => void inspectVersion(v)}
                      >
                        <div className="font-medium">
                          v{v.versionNumber}
                          {v.label ? ` · ${v.label}` : ""}
                        </div>
                        <div className="text-[11px] text-muted-foreground">
                          {v.summary}
                        </div>
                      </button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 gap-1 px-2 text-[11px]"
                        onClick={() =>
                          onForkFromVersion(
                            `${currentBranch?.title ?? "Branch"} v${v.versionNumber} fork`,
                            v.id,
                          )
                        }
                      >
                        <GitForkIcon className="size-3" />
                        Fork
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Semantic diff preview */}
          {loadingVer && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Spinner /> Loading snapshot diff…
            </div>
          )}
          {comparedBranch && !loadingVer && (
            <div className="space-y-2 rounded-lg border bg-muted/20 p-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold">
                  {currentBranch?.title ?? "Current"} vs {comparedBranch.branch.title}
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-6 px-2 text-[11px]"
                  onClick={() => setComparedBranch(null)}
                >
                  Close
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-2 rounded border bg-background p-2">
                <div>
                  <div className="text-[10px] font-medium text-muted-foreground">
                    {currentBranch?.title ?? "Current"}
                  </div>
                  <p className="mt-0.5">
                    {doc?.meaning.polishedText || doc?.meaning.literalDraft || "—"}
                  </p>
                </div>
                <div>
                  <div className="text-[10px] font-medium text-muted-foreground">
                    {comparedBranch.branch.title}
                  </div>
                  <p className="mt-0.5">
                    {comparedBranch.doc.meaning.polishedText ||
                      comparedBranch.doc.meaning.literalDraft ||
                      "—"}
                  </p>
                </div>
              </div>
              {comparedBranch.diff.length === 0 ? (
                <p className="text-muted-foreground">No semantic differences.</p>
              ) : (
                <ul className="space-y-1.5">
                  {comparedBranch.diff.map((d, i) => (
                    <li key={i} className="rounded border bg-background p-1.5">
                      <div className="font-medium">{d.label}</div>
                      <div className="text-muted-foreground line-through">
                        {d.before}
                      </div>
                      <div className="text-emerald-700 dark:text-emerald-300">
                        {d.after}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {selectedVersion && !loadingVer && (
            <div className="space-y-2 rounded-lg border bg-muted/20 p-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold">
                  Changes since v{selectedVersion.version.versionNumber}
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 gap-1 px-2 text-[11px]"
                  onClick={() => {
                    onRestoreDoc(
                      selectedVersion.snapshot,
                      selectedVersion.version.versionNumber,
                    );
                    setSelectedVersion(null);
                  }}
                >
                  <RotateCcwIcon className="size-3" />
                  Restore
                </Button>
              </div>
              {selectedVersion.diff.length === 0 ? (
                <p className="text-muted-foreground">
                  No semantic differences from the current draft (layout changes ignored).
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {selectedVersion.diff.map((d, i) => (
                    <li key={i} className="rounded border bg-background p-1.5">
                      <div className="font-medium">{d.label}</div>
                      <div className="text-muted-foreground line-through">
                        {d.before}
                      </div>
                      <div className="text-emerald-700 dark:text-emerald-300">
                        {d.after}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {archived.length > 0 && (
            <div className="space-y-1.5 border-t pt-3">
              <h4 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Archived ({archived.length})
              </h4>
              {archived.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => onSwitchBranch(b.id)}
                  className="block w-full rounded border px-2 py-1.5 text-left text-xs text-muted-foreground hover:bg-muted/40"
                >
                  {b.title} · v{b.headVersionNumber}
                </button>
              ))}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
