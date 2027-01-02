"use client";
import React, { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { bookmarkEntity, readEntity } from "@/app/(app)/entities/actions";
import Loader from "../utils/loader";
import SimpleAlert from "../utils/SimpleAlert";
import { cn } from "@/lib/utils";
import { ArtSlokamTile } from "./image-tiles-slokam";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { TileModel } from "@/types/entities";
import {
  mapEntityToTileModel,
  mapTileModelToEntity,
} from "@/app/(app)/entities/utils";
import {
  useLanguageAtomValue,
  useMeaningLanguageAtomValue,
  useTextSizeAtomValue,
} from "@/hooks/use-config";
import { Entity } from "@/lib/types";
import { toast } from "sonner";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LANGUAGES_DDLB, QUERY_STALE_TIME_LONG } from "@/lib/constants";
import {
  BookOpen,
  RefreshCw,
  Sparkles,
  WandSparkles,
  Workflow,
} from "lucide-react";
import { Button } from "../ui/button";
import { DropdownMenuItem } from "../ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import AiFillDialog from "../features/ai/AiFillDialog";
import AskAISheet from "../features/ai/AskAISheet";
import { useInvalidateEntities } from "@/hooks/use-entity-invalidation";
import EntityAnnotations from "./EntityAnnotations";
import EntityPlayground from "./EntityPlayground";

interface CompParams extends React.HTMLAttributes<HTMLDivElement> {
  slokamId: string;
  /** The chapter it is opened from, to read on there. */
  chapterId?: string;
  onEditClicked?: (entity: Entity) => void;
  onDeleteClicked?: (entity: Entity) => void;
}
const SlokamDetails = ({
  slokamId,
  chapterId,
  className,
  onEditClicked,
  onDeleteClicked,
}: CompParams) => {
  const router = useRouter();
  const invalidateEntities = useInvalidateEntities();
  const [tool, setTool] = useState<"ask" | "fill" | "playground" | null>(null);
  const language = useLanguageAtomValue();
  const defaultMeaningLanguage = useMeaningLanguageAtomValue();
  const textSize = useTextSizeAtomValue();

  // Local state for meaning language selection
  const [meaningLanguage, setMeaningLanguage] = useState(
    defaultMeaningLanguage,
  );

  // Sync with the global meaning language atom when it changes
  useEffect(() => {
    setMeaningLanguage(defaultMeaningLanguage);
  }, [defaultMeaningLanguage]);

  // Fetch current slokam details
  const {
    data: slokam,
    isFetching,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["slokamDetails", { slokamId, language, meaningLanguage }],
    queryFn: async () => {
      const slokam = await readEntity(slokamId, language!, meaningLanguage!);
      return slokam;
    },
    staleTime: QUERY_STALE_TIME_LONG,
  });

  const { mutateAsync: onBookmarkClicked } = useMutation({
    mutationKey: ["entityBookmark"],
    mutationFn: async (entity: Entity) => {
      return await bookmarkEntity(
        entity.id,
        entity.bookmarked === undefined ? true : !entity.bookmarked,
      );
    },
    onSuccess: (res) => {
      if (res?.bookmarked) toast.success("Bookmark added");
      else toast.success("Bookmark removed");
    },
  });

  if (isLoading) return <Loader />;
  if (error) return <SimpleAlert title={error.message} />;
  if (!slokam)
    return <SimpleAlert title={`No Slokam Found with id: ${slokamId}`} />;

  const slokamTile: TileModel = mapEntityToTileModel(slokam, language);

  return (
    <div
      className={cn(
        "@container/slokamDetails flex flex-1 flex-col gap-4",
        className,
      )}
    >
      {/* Slokam & Meaning */}
      <div className="grid grid-cols-1 gap-4 @5xl/slokamDetails:grid-cols-2">
        <ArtSlokamTile
          model={slokamTile}
          onBookmarkClicked={(model) =>
            onBookmarkClicked(mapTileModelToEntity(model))
          }
          onEditClicked={
            onEditClicked
              ? (model) => onEditClicked(mapTileModelToEntity(model))
              : (model) => router.push(`/entities/${model.id}/edit`)
          }
          onDeleteClicked={
            onDeleteClicked
              ? (model) => onDeleteClicked(mapTileModelToEntity(model))
              : undefined
          }
          className="hover:bg-transparent"
          actions={
            chapterId && (
              <Button variant="outline" className="h-10" asChild>
                <Link
                  href={`/entities/${chapterId}/read?verse=${slokamId}`}
                  title="Read on from here"
                >
                  <BookOpen className="size-4" /> Read on
                </Link>
              </Button>
            )
          }
          menuExtra={
            <>
              <DropdownMenuItem onClick={() => setTool("ask")}>
                <Sparkles /> Ask AI about this verse
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href={`/entities/${slokamId}/analyze`}>
                  <Workflow /> Analyze slokam (Studio)
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTool("playground")}>
                <Workflow /> Classic playground lab
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTool("fill")}>
                <WandSparkles /> Fill with AI…
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => void invalidateEntities()}>
                <RefreshCw /> Refresh
              </DropdownMenuItem>
            </>
          }
        />
        <section className="flex min-w-0 flex-col rounded-xl border border-border/50 p-4 sm:px-6">
          <div className="flex items-center justify-between gap-2 pb-2">
            <h3 className="text-muted-foreground">Meaning</h3>
            <Select value={meaningLanguage} onValueChange={setMeaningLanguage}>
              <SelectTrigger
                className="-mr-2 h-10 w-auto gap-1 border-0 text-muted-foreground shadow-none"
                aria-label="Language of the meaning"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="end">
                {LANGUAGES_DDLB.map(({ value, label }) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {slokam.meaning ? (
            <LongText size={textSize}>{slokam.meaning}</LongText>
          ) : (
            <p className="text-sm text-muted-foreground">Nothing here yet.</p>
          )}
        </section>
      </div>

      {/* Commentaries & thoughts, each in its own language */}
      <EntityAnnotations entityId={slokamId} />

      {/* Notes & Attributes */}
      <div className="grid grid-cols-1 gap-4 empty:hidden @5xl/slokamDetails:grid-cols-2">
        {slokam.notes && (
          <section className="min-w-0 overflow-x-auto rounded-xl border border-border/50 p-4 sm:px-6">
            <h3 className="pb-2 text-muted-foreground">Notes</h3>
            <LongText size={textSize}>{slokam.notes}</LongText>
          </section>
        )}
        {!!slokam.attributes?.length && (
          <section className="min-w-0 overflow-x-auto rounded-xl border border-border/50 p-4 sm:px-6">
            <h3 className="pb-2 text-muted-foreground">Attributes</h3>
            {slokam.attributes.map((attr, idx) => (
              <div key={idx} className="pb-2">
                <p className="text-sm text-muted-foreground">{attr.key}</p>
                <LongText size={textSize}>{attr.value}</LongText>
              </div>
            ))}
          </section>
        )}
      </div>

      <AskAISheet
        // a question belongs to the verse it was asked about
        key={slokamId}
        scopeId={slokamId}
        scopeLabel="this verse"
        open={tool === "ask"}
        onOpenChange={(open) => setTool(open ? "ask" : null)}
      />
      <EntityPlayground
        key={`playground-${slokamId}`}
        entityId={slokamId}
        text={slokam.text}
        open={tool === "playground"}
        onOpenChange={(open) => setTool(open ? "playground" : null)}
      />
      {tool === "fill" && (
        <AiFillDialog
          entityId={slokamId}
          isVerse
          open
          onOpenChange={(open) => setTool(open ? "fill" : null)}
        />
      )}
    </div>
  );
};

const LongText = ({ size, children }: { size: string; children: string }) => (
  <div
    className={`subpixel-antialiased text-${size} leading-relaxed markdown-content`}
  >
    <Markdown remarkPlugins={[remarkGfm]}>{children}</Markdown>
  </div>
);

export default SlokamDetails;
