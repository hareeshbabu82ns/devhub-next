"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  AudioLines,
  ChevronLeft,
  ChevronRight,
  DatabaseZap,
  Download,
  Orbit,
  Pencil,
  Plus,
  RefreshCw,
  Sparkles,
  Upload,
  WandSparkles,
} from "lucide-react";
import { toast } from "sonner";
import BatchAudioDialog from "@/components/blocks/BatchAudioDialog";
import MoreMenu from "@/components/blocks/MoreMenu";
import AiFillJobDialog from "@/components/features/ai/AiFillJobDialog";
import AskAISheet from "@/components/features/ai/AskAISheet";
import RagIndexTrigger from "@/components/features/ai/RagIndexTrigger";
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { useInvalidateEntities } from "@/hooks/use-entity-invalidation";
import { entityTypeLabel } from "@/lib/entity-types";
import type { Entity } from "@/lib/types";
import { useEntityExport } from "./EntityExport";
import { isExportActive, startEntityExport } from "./entity-export-store";
import EntityUploadInput from "./EntityUploadInput";

type Tool = "ask" | "index" | "fill" | "audio";

interface EntityMenuProps {
  entity: Entity;
  prevHref?: string | null;
  nextHref?: string | null;
  /** Opens the form for adding to it; none for a verse. */
  onAdd?: () => void;
}

/** Everything that can be done with a god, a book or a chapter. */
export default function EntityMenu({
  entity,
  prevHref,
  nextHref,
  onAdd,
}: EntityMenuProps) {
  const { id, text } = entity;
  const typeLabel = entityTypeLabel(entity.type);
  const invalidateEntities = useInvalidateEntities();
  const exporting = isExportActive(useEntityExport(id));
  const upload = useRef<HTMLInputElement>(null);
  const [tool, setTool] = useState<Tool | null>(null);
  const dialog = (name: Tool) => ({
    scopeId: id,
    scopeLabel: text,
    open: tool === name,
    onOpenChange: (open: boolean) => setTool(open ? name : null),
  });

  return (
    <>
      {onAdd && <BatchAudioDialog {...dialog("audio")} />}
      <MoreMenu label={`Actions for this ${typeLabel}`} className="-mr-2">
        <DropdownMenuItem onClick={() => setTool("ask")}>
          <Sparkles /> Ask AI about this
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href={`/universe?scope=${id}`}>
            <Orbit /> Explore in the Universe
          </Link>
        </DropdownMenuItem>
        {(prevHref || nextHref) && <DropdownMenuSeparator />}
        {prevHref && (
          <DropdownMenuItem asChild>
            <Link href={prevHref}>
              <ChevronLeft /> Previous {typeLabel}
            </Link>
          </DropdownMenuItem>
        )}
        {nextHref && (
          <DropdownMenuItem asChild>
            <Link href={nextHref}>
              <ChevronRight /> Next {typeLabel}
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        {onAdd && (
          <>
            <DropdownMenuItem onClick={onAdd}>
              <Plus /> Add content…
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTool("audio")}>
              <AudioLines /> Generate audio…
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTool("fill")}>
              <WandSparkles /> Fill with AI…
            </DropdownMenuItem>
          </>
        )}
        <DropdownMenuItem onClick={() => setTool("index")}>
          <DatabaseZap /> AI knowledge index…
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href={`/entities/${id}/edit`}>
            <Pencil /> Edit this {typeLabel}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem
          disabled={exporting}
          onClick={() => void startEntityExport(id, text)}
        >
          <Download /> {exporting ? "Preparing download…" : "Download as ZIP"}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => upload.current?.click()}>
          <Upload /> Upload into this…
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() =>
            toast.promise(invalidateEntities(), {
              loading: "Refreshing…",
              success: "Up to date",
              error: "Could not refresh",
            })
          }
        >
          <RefreshCw /> Refresh
        </DropdownMenuItem>
      </MoreMenu>
      {/* next to the menu: inside it they would close with it */}
      <EntityUploadInput ref={upload} parentId={id} />
      <AskAISheet {...dialog("ask")} />
      <RagIndexTrigger showTrigger={false} {...dialog("index")} />
      {onAdd && <AiFillJobDialog {...dialog("fill")} />}
    </>
  );
}
