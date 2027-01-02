import { useCallback, useEffect, useRef, useState } from "react";

/** Why a run ended early */
const LEFT = "left";

/** True when the run ended because its node is no longer on the canvas */
export const hasLeft = (signal: AbortSignal) =>
  signal.aborted && signal.reason === LEFT;

/**
 * One request of a tool node that can be stopped. Starting again stops the
 * run before it, and so does taking the node away.
 */
export function useLabRun() {
  const [isLoading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const current = useRef<AbortController | null>(null);
  useEffect(() => () => current.current?.abort(LEFT), []);

  const start = useCallback(
    async (work: (signal: AbortSignal) => Promise<void>) => {
      current.current?.abort(LEFT);
      const controller = new AbortController();
      current.current = controller;
      setError(null);
      setLoading(true);
      try {
        await work(controller.signal);
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err : new Error("The request failed"));
        }
      } finally {
        if (current.current === controller) {
          current.current = null;
          setLoading(false);
        }
      }
    },
    [],
  );
  const stop = useCallback(() => current.current?.abort(), []);
  return { start, stop, isLoading, error };
}
