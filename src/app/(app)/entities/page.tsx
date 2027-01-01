"use client";

import { useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus, RefreshCw, Upload } from "lucide-react";
import MoreMenu from "@/components/blocks/MoreMenu";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { useInvalidateEntities } from "@/hooks/use-entity-invalidation";
import { ENTITY_TYPES_CHILDREN } from "@/lib/constants";
import {
  ENTITY_TYPE_CODES,
  entityChildTypes,
  entityTypeLabel,
} from "@/lib/entity-types";
import { Entity, EntityTypeEnum } from "@/lib/types";
import EntitySearchTiles from "./_components/EntitySearchTiles";
import EntityUploadInput from "./_components/EntityUploadInput";

/** As the sidebar calls them; other types go by their own name. */
const TITLES: Partial<Record<EntityTypeEnum, string>> = {
  GOD: "Gods",
  AUTHOR: "Authors",
};

/** Without a type: everything that can be opened, but not single verses. */
const CONTAINERS = ENTITY_TYPE_CODES.filter(
  (code) => entityChildTypes(code).length > 0,
);

const Page = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const invalidateEntities = useInvalidateEntities();
  const upload = useRef<HTMLInputElement>(null);
  const type = searchParams.get("type") as EntityTypeEnum | null;

  const onTileClicked = (tile: Entity) =>
    ENTITY_TYPES_CHILDREN[tile.type]?.length > 0 &&
    router.push(`/entities/${tile.id}`);

  return (
    <EntitySearchTiles
      key={`entity-tiles-${type}`}
      forTypes={type ? [type] : CONTAINERS}
      topLevelOnly={!type}
      mode="browse"
      onTileClicked={onTileClicked}
      onEditClicked={(tile) => router.push(`/entities/${tile.id}/edit`)}
      toolbar={
        <h1 className="font-display truncate pl-1 text-2xl sm:text-3xl">
          {type ? (TITLES[type] ?? entityTypeLabel(type)) : "Library"}
        </h1>
      }
      actions={
        <>
          <MoreMenu label="Actions for this list" className="-mr-2">
            <DropdownMenuItem
              onClick={() =>
                router.push(`/entities/new${type ? `?type=${type}` : ""}`)
              }
            >
              <Plus /> Create new…
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => upload.current?.click()}>
              <Upload /> Upload…
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => void invalidateEntities()}>
              <RefreshCw /> Refresh
            </DropdownMenuItem>
          </MoreMenu>
          <EntityUploadInput ref={upload} />
        </>
      }
    />
  );
};

export default Page;
