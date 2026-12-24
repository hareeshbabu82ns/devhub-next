import { useEffect } from "react";
import type { GraphData } from "./results";
import { useSansPlayStoreApi } from "./sans-play-store";

const SAVE_AFTER_MS = 800;

/** Keeps the canvas in this browser, so a reload does not lose it. */
export function useCanvasStorage(key?: string) {
  const store = useSansPlayStoreApi();
  useEffect(() => {
    if (!key) return;
    if (store.getState().nodes.length === 0) {
      try {
        const saved = JSON.parse(
          localStorage.getItem(key) ?? "null",
        ) as GraphData | null;
        if (saved && Array.isArray(saved.nodes) && Array.isArray(saved.edges)) {
          store.getState().loadGraph(saved);
        }
      } catch {
        // unreadable: start with an empty canvas
      }
    }

    let timer: ReturnType<typeof setTimeout> | undefined;
    const save = () => {
      clearTimeout(timer);
      timer = undefined;
      try {
        localStorage.setItem(key, JSON.stringify(store.getState().snapshot()));
      } catch {
        // too large or blocked: it lasts as long as the page then
      }
    };
    const unsubscribe = store.subscribe((state, before) => {
      if (state.nodes === before.nodes && state.edges === before.edges) return;
      clearTimeout(timer);
      timer = setTimeout(save, SAVE_AFTER_MS);
    });
    const flush = () => {
      if (timer) save();
    };
    window.addEventListener("pagehide", flush);
    return () => {
      flush();
      unsubscribe();
      window.removeEventListener("pagehide", flush);
    };
  }, [key, store]);
}
