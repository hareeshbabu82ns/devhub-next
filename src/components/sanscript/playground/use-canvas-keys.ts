import { useEffect, useRef, type RefObject } from "react";
import { exportGraph, importGraph } from "./graph-tools";
import type { GraphData, SansPlayData } from "./results";
import { KNOWN_NODE_TYPES, useSansPlayStoreApi } from "./sans-play-store";

/** The copied nodes themselves, beside their text for other programs */
const CLIPBOARD_TYPE = "application/x-devhub-playground";

const isEditable = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  !!target.closest("input, textarea, select, [contenteditable=true]");

type CanvasActions = {
  openPalette: () => void;
  /** Adds what was pasted: nodes, or a text for a new text node */
  pasteGraph: (graph: GraphData) => void;
  pasteText: (text: string) => void;
  run: () => void;
};

/**
 * Keyboard and clipboard of the canvas. Nothing is taken over while a text
 * is being edited, or from a dialog or menu the canvas is not in.
 */
export function useCanvasKeys(
  containerRef: RefObject<HTMLElement | null>,
  actions: CanvasActions,
) {
  const store = useSansPlayStoreApi();
  const latest = useRef(actions);
  useEffect(() => {
    latest.current = actions;
  });

  useEffect(() => {
    const forCanvas = (e: Event) => {
      const container = containerRef.current;
      if (!container || e.defaultPrevented || isEditable(e.target)) return false;
      const layer = "[role=dialog], [role=menu], [role=listbox]";
      const target = e.target instanceof Element ? e.target : document.body;
      return (
        target === document.body ||
        target.closest(layer) === container.closest(layer)
      );
    };
    const selectedIds = () =>
      store
        .getState()
        .nodes.filter((node) => node.selected)
        .map((node) => node.id);

    const onKeyDown = (e: KeyboardEvent) => {
      if (!forCanvas(e)) return;
      const state = store.getState();
      const command = e.metaKey || e.ctrlKey;
      const key = e.key.toLowerCase();
      if (!command) {
        if (key !== "/" || e.altKey) return;
        e.preventDefault();
        latest.current.openPalette();
        return;
      }
      if (key === "z") {
        if (e.shiftKey) state.redo();
        else state.undo();
      } else if (key === "y") {
        state.redo();
      } else if (key === "d") {
        const ids = selectedIds();
        if (ids.length > 0) {
          state.paste(state.copy(ids), { offset: { x: 40, y: 40 } });
        }
      } else if (key === "a") {
        state.onNodesChange(
          state.nodes.map(({ id }) => ({ type: "select", id, selected: true })),
        );
      } else if (key === "enter") {
        latest.current.run();
      } else {
        return;
      }
      e.preventDefault();
    };

    const onCopy = (e: ClipboardEvent) => {
      if (!forCanvas(e) || !e.clipboardData) return;
      // text marked on the page is what is meant then
      if (document.getSelection()?.toString()) return;
      const state = store.getState();
      const ids = selectedIds();
      if (ids.length === 0) return;
      const texts = state.nodes
        .filter((node) => node.selected)
        .map((node) => {
          const data = node.data as Partial<SansPlayData>;
          return data.text ?? data.label ?? "";
        });
      e.clipboardData.setData("text/plain", texts.join("\n"));
      e.clipboardData.setData(CLIPBOARD_TYPE, exportGraph(state.copy(ids)));
      e.preventDefault();
      if (e.type === "cut") {
        state.onNodesChange(ids.map((id) => ({ type: "remove", id })));
      }
    };

    const onPaste = (e: ClipboardEvent) => {
      if (!forCanvas(e) || !e.clipboardData) return;
      const graph = e.clipboardData.getData(CLIPBOARD_TYPE);
      const text = e.clipboardData.getData("text/plain").trim();
      if (graph) {
        try {
          latest.current.pasteGraph(importGraph(graph, KNOWN_NODE_TYPES));
        } catch {
          return;
        }
      } else if (text) {
        latest.current.pasteText(text);
      } else {
        return;
      }
      e.preventDefault();
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("copy", onCopy);
    document.addEventListener("cut", onCopy);
    document.addEventListener("paste", onPaste);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("copy", onCopy);
      document.removeEventListener("cut", onCopy);
      document.removeEventListener("paste", onPaste);
    };
  }, [containerRef, store]);
}
