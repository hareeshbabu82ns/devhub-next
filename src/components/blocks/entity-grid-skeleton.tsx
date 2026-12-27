import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { ART_GRID } from "./image-tiles";

export interface EntityGridSkeletonProps {
  count?: number;
  className?: string;
}

/** Stands in for a grid of `ArtTile`s while they load. */
export function EntityGridSkeleton({
  count = 6,
  className,
}: EntityGridSkeletonProps) {
  return (
    <div
      className={cn(ART_GRID, className)}
      role="status"
      aria-label="Loading entities"
    >
      {Array.from({ length: count }, (_, i) => (
        <div key={i}>
          <Skeleton className="aspect-4/5 w-full rounded-xl" />
          <Skeleton className="mt-3 h-4 w-3/4" />
          <Skeleton className="mt-2 h-3.5 w-1/2" />
        </div>
      ))}
    </div>
  );
}
