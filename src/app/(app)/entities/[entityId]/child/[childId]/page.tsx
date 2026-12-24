"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { BookOpen } from "lucide-react";
import AskAITrigger from "@/components/features/ai/AskAITrigger";
import SlokamDetails from "@/components/blocks/SlokamDetails";
import EntityAudioButton from "@/components/blocks/EntityAudioButton";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/utils/icons";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  deleteEntity,
  fetchEntitySiblings,
  fetchReadingNeighbours,
  readEntity,
} from "../../../actions";
import type { ReadingRef } from "@/lib/db/entity-flow";
import { entityChildTypes } from "@/lib/entity-types";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import EntityNavigationView from "@/app/(app)/entities/_components/EntityBreadcrumbView";
import Loader from "@/components/utils/loader";
import SimpleAlert from "@/components/utils/SimpleAlert";
import { useKeyboardNavigation, useAnimatedSwipe, KEYS } from "@/hooks";
import { QUERY_STALE_TIME_LONG } from "@/lib/constants";
import { useLanguageAtomValue } from "@/hooks/use-config";
import { useInvalidateEntities } from "@/hooks/use-entity-invalidation";
import { useCopyToClipboard } from "usehooks-ts";
import { toast } from "sonner";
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

const Page = () => {
  const params = useParams();
  const { entityId, childId } = params as { entityId: string; childId: string };
  const router = useRouter();

  // Create a ref for the container to enable swipe detection
  const containerRef = useRef<HTMLDivElement>(null);

  // Track the current slokam ID locally for client-side navigation
  const [currentSlokamId, setCurrentSlokamId] = useState(childId);

  // Track the direction of navigation for entrance animation
  const [navigationDirection, setNavigationDirection] = useState<
    "left" | "right" | null
  >(null);

  const language = useLanguageAtomValue();
  const invalidateEntities = useInvalidateEntities();
  const [, copyToClipboard] = useCopyToClipboard();
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  const { data: currentEntity } = useQuery({
    queryKey: ["entity", currentSlokamId, language],
    queryFn: () => readEntity(currentSlokamId, language),
    enabled: !!currentSlokamId,
    staleTime: QUERY_STALE_TIME_LONG,
  });

  // Fetch siblings only once
  const {
    data: siblingData,
    isFetching,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["slokamSiblings", { slokamId: childId }], // Use childId instead of currentSlokamId to prevent refetching
    queryFn: async () => {
      return await fetchEntitySiblings(childId);
    },
    staleTime: QUERY_STALE_TIME_LONG,
    // gcTime: 1000 * 60 * 5, // Keep fresh for 5 minutes
  });

  // Compute current sibling navigation information client-side
  const navigationInfo = useMemo(() => {
    if (!siblingData?.siblings || siblingData.siblings.length === 0) {
      return { prev: null, next: null, current: null };
    }

    // Find current index in siblings array
    const siblings = siblingData.siblings;
    const currentIndex = siblings.findIndex((s) => s.id === currentSlokamId);

    if (currentIndex === -1) {
      return { prev: null, next: null, current: null };
    }

    // Determine previous and next siblings
    const prev = currentIndex > 0 ? siblings[currentIndex - 1] : null;
    const next =
      currentIndex < siblings.length - 1 ? siblings[currentIndex + 1] : null;
    const current = siblings[currentIndex];

    return { prev, next, current };
  }, [siblingData?.siblings, currentSlokamId]);

  // At the first / last verse of a chapter, reading continues in the
  // neighbouring chapter instead of stopping.
  const atEdge =
    !!navigationInfo.current && (!navigationInfo.prev || !navigationInfo.next);
  const { data: flow } = useQuery({
    queryKey: ["entity", currentSlokamId, "neighbours"],
    queryFn: () => fetchReadingNeighbours(currentSlokamId),
    enabled: atEdge,
    staleTime: QUERY_STALE_TIME_LONG,
  });
  const crossPrev = !navigationInfo.prev ? (flow?.prev ?? null) : null;
  const crossNext = !navigationInfo.next ? (flow?.next ?? null) : null;
  const hasPrev = !!(navigationInfo.prev || crossPrev);
  const hasNext = !!(navigationInfo.next || crossNext);

  const openReadingRef = useCallback(
    (ref: ReadingRef) =>
      router.push(
        entityChildTypes(ref.type).length === 0 && ref.parentId
          ? `/entities/${ref.parentId}/child/${ref.id}`
          : `/entities/${ref.id}`,
      ),
    [router],
  );

  // Update URL without reloading the page
  const updateUrl = useCallback(
    (newSlokamId: string) => {
      window.history.pushState(
        {},
        "",
        `/entities/${entityId}/child/${newSlokamId}`,
      );
    },
    [entityId],
  );

  // Handle navigation
  const handlePrevious = useCallback(() => {
    if (navigationInfo.prev) {
      setNavigationDirection("right"); // Moving backwards
      setCurrentSlokamId(navigationInfo.prev.id);
      updateUrl(navigationInfo.prev.id);
    } else if (crossPrev) {
      openReadingRef(crossPrev);
    }
  }, [navigationInfo.prev, updateUrl, crossPrev, openReadingRef]);

  const handleNext = useCallback(() => {
    if (navigationInfo.next) {
      setNavigationDirection("left"); // Moving forwards
      setCurrentSlokamId(navigationInfo.next.id);
      updateUrl(navigationInfo.next.id);
    } else if (crossNext) {
      openReadingRef(crossNext);
    }
  }, [navigationInfo.next, updateUrl, crossNext, openReadingRef]);

  const handleSlokamSelect = useCallback(
    (slokamId: string) => {
      setCurrentSlokamId(slokamId);
      updateUrl(slokamId);
    },
    [updateUrl],
  );

  const { mutate: deleteVerseFn, isPending: deleteLoading } = useMutation({
    mutationFn: (id: string) => deleteEntity(id, true),
    onSuccess: async () => {
      toast.success("Verse deleted");
      await invalidateEntities();
      setDeleteConfirmOpen(false);
      if (navigationInfo.next) {
        handleNext();
      } else if (navigationInfo.prev) {
        handlePrevious();
      } else {
        router.push(`/entities/${entityId}`);
      }
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Could not delete verse");
    },
  });

  const handleCopyText = useCallback(() => {
    if (currentEntity?.text) {
      copyToClipboard(currentEntity.text);
      toast.info("Copied to clipboard");
    }
  }, [copyToClipboard, currentEntity?.text]);

  const handleEditVerse = useCallback(() => {
    router.push(`/entities/${currentSlokamId}/edit`);
  }, [router, currentSlokamId]);

  // Sync with URL parameters when they change externally
  useEffect(() => {
    setCurrentSlokamId(childId);
  }, [childId]);

  // Reset navigation direction after animation completes
  useEffect(() => {
    if (navigationDirection) {
      const timer = setTimeout(() => {
        setNavigationDirection(null);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [navigationDirection]);

  // Add keyboard navigation support using the custom hook
  useKeyboardNavigation({
    keyMap: {
      [KEYS.ARROW_LEFT]: () => {
        if (hasPrev) {
          handlePrevious();
          return true;
        }
        return false;
      },
      [KEYS.ARROW_RIGHT]: () => {
        if (hasNext) {
          handleNext();
          return true;
        }
        return false;
      },
    },
    enabled: true,
  });

  // Add animated swipe gesture support for touch devices
  const { swipeDistance, swipeAnimation } = useAnimatedSwipe(
    containerRef as React.RefObject<HTMLElement>,
    {
      threshold: 70, // Minimum distance to trigger a swipe (px)
      enabled: true,
      maxTranslation: 120, // Maximum translation in pixels
      onSwipeLeft: () => {
        if (hasNext) {
          handleNext();
        }
      },
      onSwipeRight: () => {
        if (hasPrev) {
          handlePrevious();
        }
      },
    },
  );

  // Handle popstate (browser back/forward buttons)
  useEffect(() => {
    const handlePopState = () => {
      const pathParts = window.location.pathname.split("/");
      const newSlokamId = pathParts[pathParts.length - 1];
      setCurrentSlokamId(newSlokamId);
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  if (isLoading) return <Loader />;
  if (error) return <SimpleAlert title={error.message} />;

  const navigationView = (
    <div className="flex flex-col md:flex-row items-center justify-between gap-2 pb-4">
      {/* Header Left Actions */}
      <div className="flex flex-col md:flex-row items-center gap-2">
        <div className="flex items-center gap-2">
          <Button
            onClick={() => router.back()}
            type="button"
            variant="outline"
            size="icon"
            title="Back (← Backspace)"
            aria-label="Back (← Backspace)"
          >
            <Icons.chevronLeft className="size-4" />
          </Button>
          <Button
            onClick={() => refetch()}
            type="button"
            variant="outline"
            size="icon"
          >
            <Icons.refresh className="size-4" />
          </Button>
        </div>
        <EntityNavigationView entityId={currentSlokamId} />
      </div>
      {/* Header Right Actions */}
      <div className="flex flex-wrap items-center gap-2">
        <AskAITrigger
          key={currentSlokamId}
          scopeId={currentSlokamId}
          scopeLabel="this verse"
        />
        <EntityAudioButton entityId={currentSlokamId} parentId={entityId} />
        <Button
          variant="outline"
          size="icon"
          title="Read on from here"
          aria-label="Read on from here"
          asChild
        >
          <Link href={`/entities/${entityId}/read?verse=${currentSlokamId}`}>
            <BookOpen className="size-4" />
          </Link>
        </Button>
        <Button
          onClick={handleCopyText}
          type="button"
          variant="outline"
          size="icon"
          title="Copy text"
          aria-label="Copy text"
          disabled={!currentEntity?.text}
        >
          <Icons.clipboard className="size-4" />
        </Button>
        <Button
          onClick={handleEditVerse}
          type="button"
          variant="outline"
          size="icon"
          title="Edit verse"
          aria-label="Edit verse"
        >
          <Icons.edit className="size-4" />
        </Button>
        <Button
          onClick={() => setDeleteConfirmOpen(true)}
          type="button"
          variant="outline"
          size="icon"
          title="Delete verse"
          aria-label="Delete verse"
          className="text-destructive hover:text-destructive"
        >
          <Icons.trash className="size-4" />
        </Button>
        {/* Navigation buttons and dropdown */}
        <Button
          onClick={handlePrevious}
          type="button"
          variant="outline"
          size="icon"
          disabled={!hasPrev}
          title={
            crossPrev
              ? "Last verse of the previous chapter"
              : "Previous slokam (← Left arrow or swipe right)"
          }
          aria-label="Previous slokam (← Left arrow or swipe right)"
        >
          <Icons.chevronLeft className="size-4 mr-1" />
        </Button>

        {siblingData?.siblings && siblingData.siblings.length > 0 && (
          <Select value={currentSlokamId} onValueChange={handleSlokamSelect}>
            <SelectTrigger className="w-[120px] truncate">
              <SelectValue placeholder="Select slokam">
                {(navigationInfo.current?.order || 0) + 1} /{" "}
                {siblingData.siblings.length}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {siblingData.siblings.map((sibling, index) => (
                <SelectItem key={sibling.id} value={sibling.id}>
                  {(sibling.order || index) + 1}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        <Button
          onClick={handleNext}
          type="button"
          variant="outline"
          size="icon"
          disabled={!hasNext}
          title={
            crossNext
              ? "First verse of the next chapter"
              : "Next slokam (→ Right arrow or swipe left)"
          }
          aria-label="Next slokam (→ Right arrow or swipe left)"
        >
          <Icons.chevronRight className="size-4 ml-1" />
        </Button>
      </div>
    </div>
  );

  // Create dynamic styles for swipe animation
  const swipeContainerStyle = {
    transform: swipeDistance ? `translateX(${swipeDistance}px)` : undefined,
    "--swipe-distance": `${swipeDistance}px`,
  } as React.CSSProperties;

  // Show navigation indicator arrows during swipe
  const showLeftIndicator = swipeDistance > 30 && hasPrev;
  const showRightIndicator = swipeDistance < -30 && hasNext;

  // Determine entrance animation class based on navigation direction
  const entranceAnimationClass =
    navigationDirection === "left"
      ? "slide-in-from-right"
      : navigationDirection === "right"
        ? "slide-in-from-left"
        : "";

  return (
    <div
      className="flex flex-1 flex-col min-h-[calc(100vh_-_theme(spacing.20))]"
      ref={containerRef}
    >
      {navigationView}

      {/* Swipe navigation indicators */}
      <div className="relative flex-1">
        {/* Left navigation indicator */}
        {showLeftIndicator && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 z-10 bg-primary text-primary-foreground rounded-full p-3 opacity-80 transition-opacity duration-200">
            <Icons.chevronLeft className="size-5" />
          </div>
        )}

        {/* Right navigation indicator */}
        {showRightIndicator && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2 z-10 bg-primary text-primary-foreground rounded-full p-3 opacity-80 transition-opacity duration-200">
            <Icons.chevronRight className="size-5" />
          </div>
        )}

        <div
          className={`swipe-container flex-1 ${swipeAnimation} ${entranceAnimationClass}`}
          style={swipeContainerStyle}
        >
          <SlokamDetails
            slokamId={currentSlokamId}
            onEditClicked={handleEditVerse}
            onDeleteClicked={() => setDeleteConfirmOpen(true)}
          />
        </div>
      </div>

      <AlertDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this verse?</AlertDialogTitle>
            <AlertDialogDescription>
              It is removed together with everything inside it. The items after
              it are renumbered. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {currentEntity?.text && (
            <p className="line-clamp-3 text-sm text-muted-foreground">
              {currentEntity.text}
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={deleteLoading}
              onClick={(e) => {
                e.preventDefault();
                deleteVerseFn(currentSlokamId);
              }}
            >
              {deleteLoading ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Page;
