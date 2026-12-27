"use client";

import { useState } from "react";
import Link from "next/link";
import EntitySearchTiles from "../_components/EntitySearchTiles";
import EntityBreadcrumbView from "../_components/EntityBreadcrumbView";
import EntityHero from "../_components/EntityHero";
import EntityMenu from "../_components/EntityMenu";
import EntityQuickAdd from "../_components/EntityQuickAdd";
import EntityQuickEdit from "../_components/EntityQuickEdit";
import {
  bookmarkEntity,
  deleteEntity,
  fetchReadingNeighbours,
  readEntity,
} from "../actions";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery } from "@tanstack/react-query";
import Loader from "@/components/utils/loader";
import SimpleAlert from "@/components/utils/SimpleAlert";
import { ENTITY_TYPES_CHILDREN, QUERY_STALE_TIME_LONG } from "@/lib/constants";
import type { ReadingRef } from "@/lib/db/entity-flow";
import { entityChildTypes, entityTypeLabel } from "@/lib/entity-types";
import { Entity } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/utils/icons";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { TileModel } from "@/types/entities";
import { mapEntityToTileModel } from "../utils";
import { useLanguageAtomValue } from "@/hooks/use-config";
import { useInvalidateEntities } from "@/hooks/use-entity-invalidation";
import { EntityExportStatus } from "../_components/EntityExport";

/** Where a reading neighbour opens: verses on the verse page, the rest here. */
const readingHref = (ref: ReadingRef) =>
  entityChildTypes(ref.type).length === 0 && ref.parentId
    ? `/entities/${ref.parentId}/child/${ref.id}`
    : `/entities/${ref.id}`;

const Page = () => {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  // further on, or among search results, the title moves into the breadcrumb
  const atTop =
    !searchParams.get("search") && !Number(searchParams.get("offset"));

  const language = useLanguageAtomValue();
  const entityId = params.entityId as string;
  const invalidateEntities = useInvalidateEntities();

  const [addOpen, setAddOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Entity | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Entity | null>(null);

  const { data: entity, isLoading, error } = useQuery({
    queryKey: ["entity", entityId, language],
    queryFn: () => readEntity(entityId, language),
    enabled: !!entityId,
    staleTime: QUERY_STALE_TIME_LONG,
  });

  // previous / next chapter (or book) in reading order
  const { data: neighbours } = useQuery({
    queryKey: ["entity", entityId, "neighbours"],
    queryFn: () => fetchReadingNeighbours(entityId),
    enabled: !!entityId,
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
      invalidateEntities();
    },
  });

  const { mutate: deleteTile, isPending: deleting } = useMutation({
    mutationFn: (id: string) => deleteEntity(id, true),
    onSuccess: () => {
      toast.success("Deleted");
      invalidateEntities();
    },
    onError: () => toast.error("Could not delete"),
    onSettled: () => setDeleteTarget(null),
  });

  if (isLoading)
    return <Loader className="min-h-[calc(100vh_-_theme(spacing.20))]" />;
  if (error) return <SimpleAlert title={error.message} />;
  if (!entity)
    return (
      <SimpleAlert title="This content no longer exists">
        <Link href="/entities" className="underline underline-offset-4">
          Go to all content
        </Link>
      </SimpleAlert>
    );

  const tile: TileModel = mapEntityToTileModel(entity, language);

  const onTileClicked = (tile: Entity) =>
    ENTITY_TYPES_CHILDREN[tile.type]?.length > 0 &&
    router.push(`/entities/${tile.id}`);

  const onTileClickedAction =
    tile?.type &&
    ENTITY_TYPES_CHILDREN[tile?.type]?.every((t) => t === "SLOKAM")
      ? undefined
      : onTileClicked;

  // verses are edited in place; containers have more fields, so use the form
  const onEditClicked = (tile: Entity) =>
    entityChildTypes(tile.type).length === 0
      ? setEditTarget(tile)
      : router.push(`/entities/${tile.id}/edit`);

  const canAddChildren = entityChildTypes(entity.type).length > 0;

  const prevHref = neighbours?.prev && readingHref(neighbours.prev);
  const nextHref = neighbours?.next && readingHref(neighbours.next);

  // reaching the end of a chapter should lead straight into the next one
  const footer = (prevHref || nextHref) && (
    <nav
      aria-label="Chapters"
      className="mt-6 flex items-center justify-between gap-3 border-t border-border/60 pt-3"
    >
      {neighbours?.prev && prevHref ? (
        <Button variant="ghost" className="h-11 px-3" asChild>
          <Link href={prevHref}>
            <Icons.chevronLeft className="size-4" />
            Previous
            <span className="sr-only">
              {" "}
              {entityTypeLabel(neighbours.prev.type)}
            </span>
          </Link>
        </Button>
      ) : (
        <span />
      )}
      {neighbours?.next && nextHref && (
        <Button variant="ghost" className="h-11 min-w-0 px-3" asChild>
          <Link href={nextHref}>
            Next {entityTypeLabel(neighbours.next.type)}
            <Icons.chevronRight className="size-4" />
          </Link>
        </Button>
      )}
    </nav>
  );

  return (
    <>
      <EntitySearchTiles
        key={`entity-tiles-${entityId}`}
        forEntity={tile}
        mode="browse"
        onTileClicked={onTileClickedAction}
        onEditClicked={onEditClicked}
        onDeleteClicked={setDeleteTarget}
        onBookmarkClicked={onBookmarkClicked}
        toolbar={
          <>
            <Button
              size="icon"
              type="button"
              variant="ghost"
              title="Back"
              aria-label="Back"
              className="-ml-2 size-10 shrink-0 text-muted-foreground"
              onClick={() => router.back()}
            >
              <Icons.back className="size-5" />
            </Button>
            <EntityBreadcrumbView entityId={entityId} withCurrent={!atTop} />
          </>
        }
        actions={
          <EntityMenu
            entity={entity}
            prevHref={prevHref}
            nextHref={nextHref}
            onAdd={canAddChildren ? () => setAddOpen(true) : undefined}
          />
        }
        hero={
          <EntityHero
            model={tile}
            childType={entity.lastChildType}
            onAdd={canAddChildren ? () => setAddOpen(true) : undefined}
          />
        }
        banner={<EntityExportStatus entityId={entityId} label={entity.text} />}
        footer={footer}
      />
      {canAddChildren && (
        <EntityQuickAdd
          key={entity.id}
          suggestedType={entity.lastChildType}
          parent={{ id: entity.id, type: entity.type, title: entity.text }}
          existingCount={entity.childrenCount}
          open={addOpen}
          onOpenChange={setAddOpen}
        />
      )}
      {editTarget && (
        <EntityQuickEdit
          entityId={editTarget.id}
          open
          onOpenChange={(open) => !open && setEditTarget(null)}
        />
      )}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete this {deleteTarget && entityTypeLabel(deleteTarget.type)}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              It is removed together with everything inside it. The items after
              it are renumbered. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <p className="line-clamp-3 text-sm text-muted-foreground">
            {deleteTarget?.text}
          </p>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={deleting}
              onClick={(e) => {
                e.preventDefault();
                if (deleteTarget) deleteTile(deleteTarget.id);
              }}
            >
              {deleting ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default Page;
