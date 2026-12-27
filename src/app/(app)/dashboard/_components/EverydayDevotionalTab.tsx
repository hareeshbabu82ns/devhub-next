"use client";

import React, { useState, useEffect } from "react";
import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query";
import { fetchEveryDayEntities, updateEntityQuickAccessAttr } from "../actions";
import { useLanguageAtomValue } from "@/hooks/use-config";
import {
  QUICK_ACCESS_CATEGORIES,
  QUICK_ACCESS_ENTITIES,
  type QuickAccessCategory,
} from "@/lib/quick-access-constants";
import { ART_GRID } from "@/components/blocks/image-tiles";
import { usePlayEntity } from "@/hooks/use-audio-queue";
import DevotionalTile, { AddDevotionalTile } from "./DevotionalTile";
import { mapEntityToTileModel } from "../../entities/utils";
import { Entity } from "@/lib/types";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { EntityGridSkeleton } from "@/components/blocks/entity-grid-skeleton";
import { EmptyState } from "@/components/utils/EmptyState";
import SimpleAlert from "@/components/utils/SimpleAlert";
import { useDevotionalTabState } from "@/hooks/use-devotional-tab-state";
import { cn } from "@/lib/utils";
import { Star } from "lucide-react";
import EntitySearchDlgTrigger from "../../entities/_components/EntitySearchDlgTrigger";
import ListFooter from "./ListFooter";
import { useQueryLimitAtomValue } from "@/hooks/use-config";
import { QUERY_STALE_TIME_LONG } from "@/lib/constants";

interface EverydayDevotionalTabProps {
  className?: string;
  initialPage?: number;
}

const EverydayDevotionalTab: React.FC<EverydayDevotionalTabProps> = ({
  className,
  initialPage = 1,
}) => {
  const router = useRouter();
  const playEntity = usePlayEntity();
  const language = useLanguageAtomValue();
  const queryClient = useQueryClient();
  const { updateTabState } = useDevotionalTabState();

  const limit = parseInt(useQueryLimitAtomValue());
  const [page, setPage] = useState((initialPage || 1) - 1);
  const currentPage = page + 1;

  // Dialog state management
  const [everydayDialogOpen, setEverydayDialogOpen] = useState(false);

  // Touch device detection

  // Fetch everyday devotional content
  const {
    data: everydayData,
    isLoading,
    error: everydayError,
    refetch,
  } = useQuery({
    queryKey: ["devotional", "everyday", language, { limit, offset: page }],
    queryFn: async () => {
      const result = await fetchEveryDayEntities({
        language,
        pageIndex: page,
        pageSize: limit,
      });
      if (result.status === "error") {
        throw new Error(result.error);
      }
      return result.data;
    },
    staleTime: QUERY_STALE_TIME_LONG,
    placeholderData: keepPreviousData,
  });

  // Prefetch next page for smoother navigation
  useEffect(() => {
    if (everydayData && everydayData.results.length === limit) {
      // Only prefetch if there might be more data
      const nextPage = page + 1;
      queryClient.prefetchQuery({
        queryKey: [
          "devotional",
          "everyday",
          language,
          { limit, offset: nextPage },
        ],
        queryFn: async () => {
          const result = await fetchEveryDayEntities({
            language,
            pageIndex: nextPage,
            pageSize: limit,
          });
          if (result.status === "error") {
            throw new Error(result.error);
          }
          return result.data;
        },
        staleTime: QUERY_STALE_TIME_LONG,
      });
    }
  }, [everydayData, page, limit, language, queryClient]);

  // Mutation to update devotional category
  const updateCategoryMutation = useMutation({
    mutationFn: updateEntityQuickAccessAttr,
    onSuccess: (result) => {
      if (result.status === "success") {
        toast.success("Quick access category updated");
        queryClient.invalidateQueries({ queryKey: ["devotional"] });
      } else {
        toast.error(result.error);
      }
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const handleTileClick = (entity: Entity) => {
    const url = `/entities/${entity.id}`;
    router.push(url);
  };

  const handleAddToDevotional = (
    entity: Entity,
    category: QuickAccessCategory,
  ) => {
    updateCategoryMutation.mutate({
      entityId: entity.id,
      category: category,
    });
  };

  const handleRemoveFromDevotional = (entity: Entity) => {
    updateCategoryMutation.mutate({
      entityId: entity.id,
      category: null,
    });
  };

  // Handle entity selection from search dialog
  const handleEverydayEntitySelect = (entity: Entity) => {
    handleAddToDevotional(entity, QUICK_ACCESS_CATEGORIES.EVERYDAY);
    setEverydayDialogOpen(false);
  };

  // Pagination handlers
  const paginatePageChangeAction = (newPage: number) => {
    setPage(newPage - 1); // Convert from 1-based to 0-based
    updateTabState({ page: newPage });
  };

  const onBackAction = () => {
    setPage((prev) => {
      const newPage = Math.max(0, prev - 1);
      updateTabState({ page: newPage + 1 });
      return newPage;
    });
  };

  const onFwdAction = () => {
    setPage((prev) => {
      const newPage = prev + 1;
      updateTabState({ page: newPage + 1 });
      return newPage;
    });
  };

  return (
    <div className={cn("space-y-4", className)}>
      {/* Screen reader announcements */}
      <div role="status" aria-live="polite" className="sr-only">
        {isLoading && "Loading everyday devotional content..."}
        {!isLoading &&
          everydayData &&
          `Showing ${everydayData.results.length} of ${everydayData.total} everyday items`}
      </div>

      {isLoading && <EntityGridSkeleton count={limit} />}
      {everydayError && <SimpleAlert title="Error loading everyday content" />}

      {!isLoading && everydayData && everydayData.results.length === 0 && (
        <EmptyState
          icon={Star}
          title="No everyday content yet"
          description="Add STHOTRAM and PURANAM entities to your daily devotional collection."
          context="Everyday content appears here for quick daily access."
          action={{
            label: "Add Content",
            onClick: () => setEverydayDialogOpen(true),
          }}
        />
      )}

      {!isLoading && everydayData && everydayData.results.length > 0 && (
        <div className={ART_GRID}>
          {everydayData.results.map((entity, i) => (
            <DevotionalTile
              key={entity.id}
              model={mapEntityToTileModel(entity, language)}
              category={QUICK_ACCESS_CATEGORIES.EVERYDAY}
              eager={i < 5}
              onOpen={() => handleTileClick(entity)}
              onPlay={() => void playEntity(entity.id)}
              onMoveTo={(category) => handleAddToDevotional(entity, category)}
              onRemove={() => handleRemoveFromDevotional(entity)}
            />
          ))}
          <AddDevotionalTile onClick={() => setEverydayDialogOpen(true)} />
        </div>
      )}

      {!!everydayData?.total && (
        <ListFooter
          onRefresh={() => void refetch()}
          totalCount={everydayData.total}
          limit={limit}
          page={currentPage}
          onFwdClick={onFwdAction}
          onBackClick={onBackAction}
          onPageChange={paginatePageChangeAction}
        />
      )}

      <EntitySearchDlgTrigger
        showTrigger={false}
        forTypes={QUICK_ACCESS_ENTITIES}
        open={everydayDialogOpen}
        onOpenChange={setEverydayDialogOpen}
        onClick={handleEverydayEntitySelect}
      />
    </div>
  );
};

export default EverydayDevotionalTab;
