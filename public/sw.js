/*
 * Opens chapters kept for offline reading when the server cannot be reached.
 *
 * Registered by src/lib/offline-packs.ts when the first chapter is kept and
 * removed with the last one. It stores nothing itself and never answers
 * before the server had its chance, so online everything works as without it.
 */

/* The same in src/lib/offline-packs.ts */
const OFFLINE_CACHE = "devhub-offline-v2";
const PACK_PREFIX = "/__offline-pack__/";

/* The server may be out of reach without the browser knowing (home wifi) */
const SERVER_WAIT_MS = 4000;

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        if (name.startsWith("devhub-offline-") && name !== OFFLINE_CACHE) {
          await caches.delete(name);
        }
      }
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  const own = url.origin === self.location.origin;
  if (request.mode === "navigate") {
    if (own) event.respondWith(openPage(request, url));
  } else if (own && url.pathname.startsWith("/_next/static/")) {
    event.respondWith(serverOrKept(request, request.url));
  } else if (request.destination === "audio" || request.headers.has("range")) {
    event.respondWith(serverOrKept(request, request.url));
  }
});

async function openPage(request, url) {
  try {
    // kept without its query: ?verse= only says where to start
    return await serverOrKept(request, url.pathname);
  } catch {
    return listOfKept();
  }
}

/** Asks the server; only what is kept here can stand in for its answer. */
async function serverOrKept(request, key) {
  const kept = (await caches.has(OFFLINE_CACHE))
    ? await (await caches.open(OFFLINE_CACHE)).match(key, { ignoreVary: true })
    : undefined;
  if (!kept) return fetch(request);
  let timer;
  try {
    const answer = await Promise.race([
      fetch(request),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error("No answer")), SERVER_WAIT_MS);
      }),
    ]);
    // from a proxy in front of a server that is down
    if (![502, 503, 504].includes(answer.status)) return answer;
  } catch {
    // out of reach
  } finally {
    clearTimeout(timer);
  }
  return partOf(request, kept);
}

/** Players ask for audio in parts, and Safari accepts nothing else. */
async function partOf(request, response) {
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") ?? "");
  if (!range || (!range[1] && !range[2])) return response;
  const body = await response.blob();
  const last = body.size - 1;
  const start = range[1]
    ? Number(range[1])
    : Math.max(0, body.size - Number(range[2]));
  const end = range[1] && range[2] ? Math.min(Number(range[2]), last) : last;
  if (start > end) {
    return new Response(null, {
      status: 416,
      headers: { "Content-Range": `bytes */${body.size}` },
    });
  }
  return new Response(body.slice(start, end + 1), {
    status: 206,
    headers: {
      "Content-Type": response.headers.get("Content-Type") ?? "audio/mpeg",
      "Content-Range": `bytes ${start}-${end}/${body.size}`,
      "Content-Length": String(end - start + 1),
      "Accept-Ranges": "bytes",
    },
  });
}

const escapeHtml = (text) =>
  String(text).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );

/** Any other page, offline: what there is to read instead. */
async function listOfKept() {
  const cache = await caches.open(OFFLINE_CACHE);
  const packs = [];
  for (const request of await cache.keys()) {
    if (new URL(request.url).pathname.startsWith(PACK_PREFIX)) {
      packs.push(await (await cache.match(request)).json());
    }
  }
  const items = packs
    .map(
      ({ id, title, outline }) =>
        `<li><a href="/entities/${encodeURIComponent(id)}/read">${escapeHtml(title)}<small>${outline.total} verses</small></a></li>`,
    )
    .join("");
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Offline</title><style>
:root{color-scheme:light dark}
body{font-family:ui-serif,Georgia,serif;max-width:34rem;margin:0 auto;padding:3rem 1.25rem}
h1{font-size:1.75rem;font-weight:500;margin:0 0 .25rem}
p{opacity:.7;margin:0 0 1.5rem}
ul{list-style:none;margin:0;padding:0}
a{display:flex;justify-content:space-between;gap:1rem;padding:1rem 0;border-top:1px solid color-mix(in srgb,currentColor 20%,transparent);color:inherit;text-decoration:none;font-size:1.15rem}
small{opacity:.6;font-size:.85rem;white-space:nowrap}
</style></head><body><h1>You are offline</h1>
${items ? `<p>Kept on this device:</p><ul>${items}</ul>` : "<p>This page needs a connection.</p>"}
</body></html>`,
    { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
}
