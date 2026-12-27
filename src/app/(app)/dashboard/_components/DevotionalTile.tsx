import { Calendar, Star, Trash2 } from "lucide-react";
import { ArtTile } from "@/components/blocks/image-tiles";
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  DAYS_OF_WEEK,
  DAY_DEITY_ASSOCIATIONS,
  DAY_INDEX_TO_CATEGORY,
  QUICK_ACCESS_CATEGORIES,
  isDaySpecificCategory,
  type QuickAccessCategory,
} from "@/lib/quick-access-constants";
import type { TileModel } from "@/types/entities";

interface DevotionalTileProps {
  model: TileModel;
  /** The list it is shown in; it can be in one at a time. */
  category: QuickAccessCategory;
  /** Load the picture right away, for the tiles seen first. */
  eager?: boolean;
  onOpen: () => void;
  onPlay: () => void;
  onMoveTo: (category: QuickAccessCategory) => void;
  onRemove: () => void;
}

/** A hymn or book on the home page; its menu moves it to another day. */
export default function DevotionalTile({
  model,
  category: current,
  eager,
  onOpen,
  onPlay,
  onMoveTo,
  onRemove,
}: DevotionalTileProps) {
  return (
    <ArtTile
      model={model}
      eager={eager}
      onTileClicked={onOpen}
      onPlayClicked={onPlay}
      menuExtra={
        <>
          <DropdownMenuSeparator />
          {current !== QUICK_ACCESS_CATEGORIES.EVERYDAY && (
            <DropdownMenuItem
              onClick={() => onMoveTo(QUICK_ACCESS_CATEGORIES.EVERYDAY)}
            >
              <Star /> Move to Everyday
            </DropdownMenuItem>
          )}
          {DAYS_OF_WEEK.map((day, index) => {
            const category = DAY_INDEX_TO_CATEGORY[index];
            if (category === current || !isDaySpecificCategory(category)) {
              return null;
            }
            return (
              <DropdownMenuItem key={day} onClick={() => onMoveTo(category)}>
                <Calendar /> Move to {day}
                <span className="ml-auto text-xs text-muted-foreground">
                  {DAY_DEITY_ASSOCIATIONS[category].deity}
                </span>
              </DropdownMenuItem>
            );
          })}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={onRemove}
            className="text-destructive focus:text-destructive"
          >
            <Trash2 /> Remove from Quick Access
          </DropdownMenuItem>
        </>
      }
    />
  );
}

/** Last in the grid, the size of a tile: opens the search for more. */
export function AddDevotionalTile({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex aspect-4/5 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border text-sm text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Star className="size-5" aria-hidden />
      Add content
    </button>
  );
}
