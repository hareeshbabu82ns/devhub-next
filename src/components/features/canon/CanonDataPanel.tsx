"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Archive, CloudDownload, RefreshCw, Upload } from "lucide-react";
import { toast } from "sonner";
import { downloadVisvarupaData } from "@/app/actions/visvarupa-actions";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import type { DataFilesState } from "@/lib/visvarupa/data-files";

const REPO = "https://github.com/HimanshuMohanty-Git24/visvarupa";
const DATA_URL = "/api/visvarupa/files";

type Work = "download" | "upload" | null;

/**
 * Viśvarūpa's data files on this server: loads them when there are none, says
 * which version is there and updates it otherwise. Needs no git: the server
 * fetches them from GitHub, or takes a ZIP uploaded here.
 */
export default function CanonDataPanel({
  state,
  isAdmin,
  onChanged,
}: {
  state: DataFilesState;
  isAdmin: boolean;
  onChanged?: () => unknown;
}) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [work, setWork] = useState<Work>(null);
  const [error, setError] = useState("");

  const run = async (kind: Work, load: () => Promise<{ packs: number }>) => {
    setWork(kind);
    setError("");
    try {
      const { packs } = await load();
      toast.success(`The Canon is ready: ${packs} texts loaded`);
      await onChanged?.();
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : String(reason));
    } finally {
      setWork(null);
    }
  };

  const download = () =>
    run("download", async () => {
      const result = await downloadVisvarupaData();
      if (result.status === "error") throw new Error(result.error);
      return result.data;
    });

  const upload = (file: File) =>
    run("upload", async () => {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch(DATA_URL, { method: "POST", body });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result) {
        // no answer of ours: a proxy in front of the app refused it
        throw new Error(
          result?.error ??
            (response.status === 413
              ? "The server in front of the app does not take files this large"
              : `The upload failed (${response.status})`),
        );
      }
      return result;
    });

  const uploadButton = (label: string) => (
    <>
      <input
        ref={fileRef}
        type="file"
        accept=".zip,application/zip"
        aria-label="Viśvarūpa ZIP file"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void upload(file);
        }}
      />
      <Button
        variant="outline"
        size={state.installed ? "sm" : "default"}
        disabled={!!work}
        onClick={() => fileRef.current?.click()}
      >
        {work === "upload" ? <Spinner className="size-4" /> : <Upload className="size-4" />}
        {work === "upload" ? "Loading the file…" : label}
      </Button>
    </>
  );

  const problem = error && (
    <p role="alert" className="text-sm text-destructive">
      {error}
    </p>
  );

  if (!state.installed) {
    if (!isAdmin) {
      return (
        <p className="text-muted-foreground">
          The texts are not on this server yet. An administrator can load them
          from this page.
        </p>
      );
    }
    return (
      <div className="flex flex-col items-center gap-4 font-sans">
        <p className="text-muted-foreground">
          The texts are not on this server yet. It can fetch them from GitHub
          by itself: a download of about 22 MB, 100 MB on disk.
        </p>
        <Button disabled={!!work} onClick={download}>
          {work === "download" ? <Spinner className="size-4" /> : <CloudDownload className="size-4" />}
          {work === "download" ? "Loading the texts…" : "Load the texts"}
        </Button>
        {problem}
        <div className="flex w-full flex-col items-center gap-3 border-t pt-4 text-sm text-muted-foreground">
          <p>
            Can this server not reach GitHub? Take{" "}
            <a
              href={`${REPO}/archive/HEAD.zip`}
              className="underline decoration-dotted underline-offset-4"
            >
              the ZIP
            </a>{" "}
            with your browser, or save a copy from another DevHub that has the
            texts, and upload it.
          </p>
          {uploadButton("Upload a ZIP")}
        </div>
      </div>
    );
  }

  const { clone, info, revision } = state;
  return (
    <div className="flex flex-col gap-2 rounded-md border p-3 font-sans text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <p className="min-w-48 flex-1 text-muted-foreground">
          Data version{" "}
          <span className="font-mono text-foreground">
            {revision?.slice(0, 8) ?? "unknown"}
          </span>
          {clone
            ? ", a git clone: update it with pnpm visvarupa sync"
            : info &&
              `, ${info.source === "github" ? "fetched from GitHub" : "uploaded"} ${format(new Date(info.installedAt), "d MMM yyyy")}`}
        </p>
        {isAdmin && !clone && (
          <>
            <Button variant="outline" size="sm" disabled={!!work} onClick={download}>
              {work === "download" ? <Spinner className="size-4" /> : <RefreshCw className="size-4" />}
              {work === "download" ? "Updating…" : "Update from GitHub"}
            </Button>
            {uploadButton("Upload a ZIP")}
          </>
        )}
        {isAdmin && (
          <Button variant="outline" size="sm" asChild>
            <a href={DATA_URL} download>
              <Archive className="size-4" /> Save a copy
            </a>
          </Button>
        )}
      </div>
      {problem}
    </div>
  );
}
