"use client";

import { useEffect } from "react";

/**
 * The last resort, when even the layout failed. It replaces the whole
 * document, so it brings its own few styles.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("App failed:", error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          colorScheme: "light dark",
          fontFamily: "system-ui, sans-serif",
          display: "grid",
          placeItems: "center",
          minHeight: "100dvh",
          margin: 0,
          padding: 24,
          textAlign: "center",
        }}
      >
        <div role="alert">
          <h1>Something went wrong</h1>
          <p>The app could not be shown. Your saved content is not affected.</p>
          {error.digest && <p>Reference for the server log: {error.digest}</p>}
          <button type="button" onClick={reset} style={{ padding: "8px 16px" }}>
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
