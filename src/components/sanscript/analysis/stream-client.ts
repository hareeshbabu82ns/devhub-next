/** Minimal NDJSON stream reader for `/api/analysis/run` and `/api/analysis/ai`. */
export async function readNdjsonStream<T extends Record<string, unknown>>(
  url: string,
  body: unknown,
  onEvent: (event: T) => void,
  signal?: AbortSignal,
): Promise<void> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
  if (!res.ok) {
    const errBody = await res.json().catch(() => null);
    throw new Error(
      (errBody && typeof errBody.error === "string" && errBody.error) ||
        `Request failed (${res.status})`,
    );
  }
  if (!res.body) throw new Error("No response stream");

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      onEvent(JSON.parse(trimmed) as T);
    }
  }
  if (buffer.trim()) {
    onEvent(JSON.parse(buffer.trim()) as T);
  }
}
