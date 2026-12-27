import { useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { useCallback } from "react";
import type { ReaderVerse } from "@/lib/db/reader";

/**
 * Entity screens cache aggressively (lists stay fresh for a day), so every
 * mutation must mark the cached entity data stale or the change stays
 * invisible until a manual refresh.
 */
const ENTITY_QUERY_KEYS = [
  "entities",
  "entity",
  "entityHierarchy",
  "entityAudio",
  "slokamDetails",
  "slokamSiblings",
  "queryEntitiesByIDs",
  "queryEntityParent",
  "devotional",
];

export function useInvalidateEntities() {
  const queryClient = useQueryClient();
  return useCallback(
    () =>
      Promise.all(
        ENTITY_QUERY_KEYS.map((key) =>
          queryClient.invalidateQueries({ queryKey: [key] }),
        ),
      ),
    [queryClient],
  );
}

/**
 * After a verse was recorded in passing, while it is being read. The reader
 * holds many pages, so there only that verse changes; every other screen
 * fetches the next time it is opened.
 */
export function useRecordingSaved() {
  const queryClient = useQueryClient();
  return useCallback(
    (id: string, audio: string) => {
      const isReader = ([scope, , view]: readonly unknown[]) =>
        scope === "entity" && String(view).startsWith("reader");
      queryClient.setQueriesData<InfiniteData<ReaderVerse[]>>(
        { predicate: ({ queryKey }) => queryKey[2] === "reader" },
        (data) =>
          data && {
            ...data,
            pages: data.pages.map((page) =>
              page.some((verse) => verse.id === id)
                ? page.map((v) => (v.id === id ? { ...v, audio } : v))
                : page,
            ),
          },
      );
      void queryClient.invalidateQueries({
        predicate: ({ queryKey }) =>
          ENTITY_QUERY_KEYS.includes(String(queryKey[0])) &&
          !isReader(queryKey),
        refetchType: "none",
      });
    },
    [queryClient],
  );
}
