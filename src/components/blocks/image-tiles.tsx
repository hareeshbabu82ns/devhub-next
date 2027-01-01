import { useState } from "react";
import Image from "next/image";
import {
  BookmarkIcon,
  Edit2Icon as EditIcon,
  PlayIcon,
  Trash2Icon as DeleteIcon,
} from "lucide-react";
import { ENTITY_DEFAULT_IMAGE_THUMBNAIL } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { TileModel } from "@/types/entities";
import { DropdownMenuItem } from "../ui/dropdown-menu";
import OptimizedImage from "../utils/optimized-image";
import MoreMenu from "./MoreMenu";

/** The grid tiles stand in; its loading skeleton uses the same one. */
export const ART_GRID =
  "grid grid-cols-2 gap-x-4 gap-y-6 sm:gap-x-6 sm:gap-y-8 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5";

/** How wide a tile of `ART_GRID` gets, to load a picture that is sharp. */
const TILE_SIZES =
  "(min-width: 1280px) 20vw, (min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw";

/** `sizes` for a picture that is wider than its box and is cut at the sides. */
const forWide = (sizes: string) =>
  sizes.replace(
    /(\d+)(px|vw)(?=,|$)/g,
    (_, n, unit) => `${Math.round(Number(n) * 2.2)}${unit}`,
  );

/** True for a picture someone chose, false for the ॐ that stands in for one. */
export const hasArtwork = (src?: string) =>
  !!src && src !== ENTITY_DEFAULT_IMAGE_THUMBNAIL;

/**
 * The picture of a god, a book or a chapter, filling the box around it and
 * with nothing on top. Without a picture, or when its file is gone: the ॐ,
 * whole, on a quiet ground.
 */
export function Artwork({
  src,
  alt,
  sizes = TILE_SIZES,
  eager,
  className,
}: {
  src?: string;
  alt: string;
  sizes?: string;
  eager?: boolean;
  className?: string;
}) {
  const [wide, setWide] = useState(false);
  const [failedSrc, setFailedSrc] = useState<string>();
  const loading = eager ? "eager" : "lazy";
  return hasArtwork(src) && src !== failedSrc ? (
    <OptimizedImage
      src={src!}
      alt={alt}
      fill
      sizes={wide ? forWide(sizes) : sizes}
      onLoad={({ currentTarget: img }) =>
        setWide(img.naturalWidth > img.naturalHeight * 1.2)
      }
      onError={() => setFailedSrc(src)}
      loading={loading}
      // a taller picture loses its foot, never the face
      className={cn("object-cover object-[50%_20%]", className)}
    />
  ) : (
    <Image
      src="/default-om_512.png"
      alt=""
      fill
      sizes={sizes}
      loading={loading}
      className={cn(
        "bg-radial from-primary/10 to-transparent to-70% object-contain p-[14%] opacity-80",
        className,
      )}
    />
  );
}

interface ArtTileProps {
  model: TileModel;
  className?: string;
  onTileClicked?: (entity: TileModel) => void;
  onDeleteClicked?: (entity: TileModel) => void;
  onEditClicked?: (model: TileModel) => void;
  onBookmarkClicked?: (model: TileModel) => void;
  /** Play everything under this tile (a chapter, a book). */
  onPlayClicked?: (model: TileModel) => void;
  /** More `DropdownMenuItem`s for the tile's menu. */
  menuExtra?: React.ReactNode;
  /** Load the picture right away, for the tiles seen first. */
  eager?: boolean;
}

/**
 * A god, a book or a chapter: its picture, and under it what it is. All that
 * can be done with it is in one menu next to the title.
 */
export const ArtTile = ({
  model,
  className,
  onEditClicked,
  onDeleteClicked,
  onTileClicked,
  onBookmarkClicked,
  onPlayClicked,
  menuExtra,
  eager,
}: ArtTileProps) => {
  const hasMenu =
    onPlayClicked ||
    onEditClicked ||
    onBookmarkClicked ||
    onDeleteClicked ||
    menuExtra;
  const details = [model.subTitle, model.childrenCount || null]
    .filter(Boolean)
    .join(" · ");

  return (
    <article className={cn("group relative min-w-0", className)}>
      <div className="relative aspect-4/5 overflow-hidden rounded-xl bg-card shadow-sm ring-1 ring-border/60 transition-shadow duration-300 group-hover:shadow-lg group-hover:ring-primary/50">
        <Artwork
          src={model.src}
          alt=""
          eager={eager}
          className="transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transform-none"
        />
      </div>
      <div className="flex items-start pt-2.5 sm:gap-1">
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 text-sm/6 font-medium [overflow-wrap:anywhere] group-hover:text-primary sm:text-base/6">
            {model.title}
          </h3>
          {details && (
            <p className="mt-0.5 truncate text-sm text-muted-foreground">
              {details}
            </p>
          )}
        </div>
        {hasMenu && (
          // above the button that covers the tile
          <MoreMenu
            label={`Actions for ${model.title}`}
            className="relative z-10 -mr-2 -mt-2 max-sm:w-8"
          >
            {onPlayClicked && (
              <DropdownMenuItem onClick={() => onPlayClicked(model)}>
                <PlayIcon /> Play
              </DropdownMenuItem>
            )}
            {menuExtra}
            {onBookmarkClicked && (
              <DropdownMenuItem onClick={() => onBookmarkClicked(model)}>
                <BookmarkIcon />
                {model.bookmarked ? "Remove bookmark" : "Bookmark"}
              </DropdownMenuItem>
            )}
            {onEditClicked && (
              <DropdownMenuItem onClick={() => onEditClicked(model)}>
                <EditIcon /> Edit
              </DropdownMenuItem>
            )}
            {onDeleteClicked && (
              <DropdownMenuItem
                className="text-destructive focus:text-destructive"
                onClick={() => onDeleteClicked(model)}
              >
                <DeleteIcon /> Delete
              </DropdownMenuItem>
            )}
          </MoreMenu>
        )}
      </div>
      {onTileClicked && (
        <button
          type="button"
          onClick={() => onTileClicked(model)}
          aria-label={`Open ${model.title}`}
          className="absolute inset-0 cursor-pointer rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
        />
      )}
    </article>
  );
};
