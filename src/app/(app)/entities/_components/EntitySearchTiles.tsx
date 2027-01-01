"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Search as SearchIcon, X as CloseIcon } from "lucide-react";
import { Entity, EntityTypeEnum } from "@/lib/types";

import { useDebounceCallback } from "usehooks-ts";
import { cn } from "@/lib/utils";
import { ART_GRID, ArtTile } from "@/components/blocks/image-tiles";
import WebIMEIdeInput from "../../sanscript/_components/WebIMEIdeInput";
import Loader from "@/components/utils/loader";
import SimpleAlert from "@/components/utils/SimpleAlert";
import ScrollToTopButton from "@/components/utils/ScrollToTopButton";
import PaginationDDLB from "@/components/blocks/SimplePaginationDDLB";
import { Button } from "@/components/ui/button";
import { ArtSlokamTile } from "@/components/blocks/image-tiles-slokam";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetchEntities } from "../actions";
import { ColumnFiltersState } from "@tanstack/react-table";
import { useSearchParamsUpdater } from "@/hooks/use-search-params-updater";
import { TileModel } from "@/types/entities";
import { mapEntityToTileModel, mapTileModelToEntity } from "../utils";
import {
  useLanguageAtomValue,
  useQueryLimitAtomValue,
} from "@/hooks/use-config";
import { usePlayEntity } from "@/hooks/use-audio-queue";
import { QUERY_STALE_TIME_LONG } from "@/lib/constants";

interface EntitySearchTilesProps extends React.HTMLAttributes<HTMLDivElement> {
  forEntity?: TileModel;
  forTypes?: EntityTypeEnum[];
  /** When browsing without a search query, show only root entries (no parent). */
  topLevelOnly?: boolean;
  onTileClicked?: (entity: Entity) => void;
  onDeleteClicked?: (entity: Entity) => void;
  onEditClicked?: (model: Entity) => void;
  onBookmarkClicked?: (model: Entity) => void;
  /**
   * "browse" lists everything at once and keeps the search box behind a
   * button on phones and tablets; "search" is all about the box.
   */
  mode?: "search" | "browse";
  /** Start of the bar on top: the way back, a title. */
  toolbar?: React.ReactNode;
  /** End of the bar on top: the menu with everything else. */
  actions?: React.ReactNode;
  /** What the page is about; makes room for the results of a search. */
  hero?: React.ReactNode;
  /** Rendered between the toolbar and the list, e.g. a download in progress. */
  banner?: React.ReactNode;
  /** Rendered under the list, e.g. a link to the next chapter. */
  footer?: React.ReactNode;
}

const EntitySearchTiles = ({
  forEntity,
  forTypes,
  topLevelOnly = false,
  onTileClicked,
  onEditClicked,
  onDeleteClicked,
  onBookmarkClicked,
  className,
  mode = "search",
  toolbar,
  actions,
  hero,
  banner,
  footer,
}: EntitySearchTilesProps) => {
  const { searchParams, updateSearchParams } = useSearchParamsUpdater();
  const language = useLanguageAtomValue();
  const searchBox = useRef<HTMLDivElement>(null);

  const searchParam = searchParams.get("search") ?? "";
  const firstPage = !Number(searchParams.get("offset"));
  const browsing = mode === "browse";
  const [searchOpen, setSearchOpen] = useState(!browsing || !!searchParam);

  const onSearchChange = (value: string) => {
    const trimmed = value.trim();
    updateSearchParams({
      search: trimmed || undefined,
      offset: "0",
    });
  };

  const debouncedSetParams = useDebounceCallback(onSearchChange, 300);

  const onSearchKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      debouncedSetParams.cancel();
      onSearchChange(event.currentTarget.value);
    }
  };

  const toggleSearch = () => {
    // shown at once: a phone only opens its keyboard during the tap itself
    flushSync(() => setSearchOpen(!searchOpen));
    if (!searchOpen) {
      searchBox.current?.querySelector("input")?.focus();
      return;
    }
    debouncedSetParams.cancel();
    if (searchParam) onSearchChange("");
  };

  return (
    <div className={cn("flex min-w-0 flex-1 flex-col", className)}>
      <div className="relative z-10 flex flex-wrap items-center gap-x-1 gap-y-2 pb-2">
        <div className="flex min-h-10 min-w-0 flex-1 items-center gap-1">
          {toolbar}
        </div>
        {/* its own row on phones and tablets, part of the bar on a wide page */}
        <div
          ref={searchBox}
          className={cn(
            "order-last min-w-0 basis-full",
            browsing &&
              "@4xl/main-content:order-none @4xl/main-content:block @4xl/main-content:basis-80",
            !searchOpen && "hidden",
          )}
        >
          <WebIMEIdeInput
            // emptied when the search is closed
            key={String(searchOpen)}
            type="search"
            placeholder={
              topLevelOnly
                ? "Search all books & chapters…"
                : browsing
                  ? "Search here…"
                  : "Search Entities..."
            }
            valueAs={language}
            defaultValue={searchParam}
            onTextChange={debouncedSetParams}
            onKeyDown={onSearchKeyDown}
            className="w-full appearance-none bg-background shadow-none"
            withLanguageSelector
            showSearchIcon
            storageKey="webimeLanguage:entity"
          />
        </div>
        {browsing && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title={searchOpen ? "Close the search" : "Search here"}
            aria-label={searchOpen ? "Close the search" : "Search here"}
            aria-expanded={searchOpen}
            onClick={toggleSearch}
            className="size-10 shrink-0 text-muted-foreground @4xl/main-content:hidden"
          >
            {searchOpen ? (
              <CloseIcon className="size-5" />
            ) : (
              <SearchIcon className="size-5" />
            )}
          </Button>
        )}
        {actions}
      </div>
      {!searchParam && firstPage && hero}
      {banner}
      <EntitySearchGrid
        query={browsing && searchParam === "" ? ".*" : searchParam}
        onClick={onTileClicked}
        onDeleteClicked={onDeleteClicked}
        onEditClicked={onEditClicked}
        onBookmarkClicked={onBookmarkClicked}
        forTypes={forTypes}
        forEntity={forEntity}
        topLevelOnly={topLevelOnly}
      />
      {footer}
    </div>
  );
};

export default EntitySearchTiles;

function EntitySearchGrid({
  query,
  forEntity,
  forTypes,
  topLevelOnly = false,
  onClick,
  onDeleteClicked,
  onEditClicked,
  onBookmarkClicked,
}: {
  query: string;
  forEntity?: TileModel;
  forTypes?: EntityTypeEnum[];
  topLevelOnly?: boolean;
  onClick?: (entity: Entity) => void;
  onDeleteClicked?: (entity: Entity) => void;
  onEditClicked?: (model: Entity) => void;
  onBookmarkClicked?: (model: Entity) => void;
}) {
  const { searchParams, updateSearchParams } = useSearchParamsUpdater();
  const playEntity = usePlayEntity();

  const limit = parseInt(useQueryLimitAtomValue());
  const page = parseInt(searchParams.get("offset") || "0", 10);

  const language = useLanguageAtomValue();
  const hasSearch = !!query && query !== ".*";
  const applyTopLevel = topLevelOnly && !hasSearch;

  const { data, isFetching, isLoading, error } = useQuery({
    queryKey: [
      "entities",
      {
        forTypes,
        language,
        forEntity,
        topLevelOnly: applyTopLevel,
        offset: page,
        query,
        limit,
      },
    ],
    queryFn: async () => {
      const filters: ColumnFiltersState = [];

      if (forTypes)
        filters.push({
          id: "type",
          value: forTypes.map((t) => t.toString()),
        });
      if (forEntity) filters.push({ id: "parents", value: forEntity.id });

      const entities = await fetchEntities({
        query,
        language,
        pagination: { pageIndex: page, pageSize: limit },
        sorting: [{ id: "order", desc: false }],
        filters,
        topLevelOnly: applyTopLevel,
      });
      return entities;
    },
    staleTime: QUERY_STALE_TIME_LONG,
    // keep the current page on screen while the next one (or a refresh after
    // an edit) loads, instead of replacing the whole list with a spinner
    placeholderData: keepPreviousData,
  });

  if (isLoading) return <Loader />;
  if (error) return <SimpleAlert title={error.message} />;
  if (!data || !data.results) return <SimpleAlert title={"no data found"} />;

  const children = data.results || [];
  // a list of gods need not say "god" under every one
  const plain = forTypes?.length === 1;
  const entities: TileModel[] = children.map((e) => {
    const tile = mapEntityToTileModel(e, language);
    return plain ? { ...tile, subTitle: undefined, childrenCount: 0 } : tile;
  });

  const entitiesCount = data.total;

  const onTileClicked = onClick
    ? (tile: TileModel) => onClick(mapTileModelToEntity(tile))
    : undefined;

  const onEditClickedAction = onEditClicked
    ? (tile: TileModel) => onEditClicked(mapTileModelToEntity(tile))
    : undefined;

  const onDeleteClickedAction = onDeleteClicked
    ? (tile: TileModel) => onDeleteClicked(mapTileModelToEntity(tile))
    : undefined;

  const onBookmarkClickedAction = onBookmarkClicked
    ? (tile: TileModel) => onBookmarkClicked(mapTileModelToEntity(tile))
    : undefined;

  const currentPage = page + 1;

  const paginatePageChangeAction = (page: number) => {
    const newPage = page - 1;
    updateSearchParams({ offset: newPage.toString() });
  };

  const paginateFwdAction = () => {
    const newPage = page + 1;
    updateSearchParams({ offset: newPage.toString() });
  };

  const paginateBackAction = () => {
    const newPage = Math.max(0, page - 1);
    updateSearchParams({ offset: newPage.toString() });
  };

  return (
    <div className="mt-4 flex flex-1 flex-col gap-6">
      <div
        className={cn("flex-1 transition-opacity", isFetching && "opacity-60")}
        aria-busy={isFetching}
      >
        {entities.length === 0 && (
          <p className="py-10 text-center text-muted-foreground">
            {query && query !== ".*" ? "Nothing found." : "Nothing here yet."}
          </p>
        )}
        <div
          className={
            entities.every((e) => e.type === "SLOKAM")
              ? "flex flex-col gap-2"
              : ART_GRID
          }
        >
          {entities.map((entity, i) => {
            if (entity.type === "SLOKAM")
              return (
                <ArtSlokamTile
                  key={entity.id}
                  index={limit * page + i + 1}
                  model={entity}
                  className="col-span-full"
                  onTileClicked={onTileClicked}
                  onEditClicked={onEditClickedAction}
                  onDeleteClicked={onDeleteClickedAction}
                  onBookmarkClicked={onBookmarkClickedAction}
                />
              );
            else
              return (
                <ArtTile
                  key={entity.id}
                  model={entity}
                  eager={i < 5}
                  onTileClicked={onTileClicked}
                  onEditClicked={onEditClickedAction}
                  onDeleteClicked={onDeleteClickedAction}
                  onPlayClicked={(tile) => playEntity(tile.id)}
                />
              );
          })}
        </div>
      </div>
      <div className="flex justify-center">
        <ScrollToTopButton />
        <PaginationDDLB
          totalCount={entitiesCount}
          limit={limit}
          page={currentPage}
          onFwdClick={paginateFwdAction}
          onBackClick={paginateBackAction}
          onPageChange={paginatePageChangeAction}
        />
      </div>
    </div>
  );
}
