import { readFileSync } from "fs";
import path from "path";
import vm from "vm";
import type { ReaderOutline, ReaderVerse } from "@/lib/db/reader";
import {
  clearOfflinePacks,
  loadOfflinePack,
  OFFLINE_CACHE,
  PACK_PREFIX,
  packAudio,
  packOutline,
  packVerses,
  removeOfflinePack,
  saveOfflinePack,
  serverOrKept,
  staticFilesIn,
} from "@/lib/offline-packs";

const ORIGIN = "https://devhub.test";
const abs = (key: string | Request) =>
  new URL(typeof key === "string" ? key : key.url, ORIGIN).href;

/** Cache Storage in memory, as far as it is used here. */
class FakeCache {
  entries = new Map<string, Response>();
  match = async (key: string | Request) => this.entries.get(abs(key))?.clone();
  put = async (key: string | Request, res: Response) => {
    this.entries.set(abs(key), res);
  };
  delete = async (key: string | Request) => this.entries.delete(abs(key));
  keys = async () => [...this.entries.keys()].map((url) => new Request(url));
}
class FakeCaches {
  stores = new Map<string, FakeCache>();
  has = async (name: string) => this.stores.has(name);
  keys = async () => [...this.stores.keys()];
  delete = async (name: string) => this.stores.delete(name);
  open = async (name: string) => {
    if (!this.stores.has(name)) this.stores.set(name, new FakeCache());
    return this.stores.get(name)!;
  };
}

const ID = "a".repeat(24);
const OTHER = "b".repeat(24);
const html = `<script src="/_next/static/chunks/src_(app)_a.js?x=1&amp;y=2"></script>
<script>self.__next_f.push([1,"I[1,[\\"/_next/static/chunks/reader.js\\"]]"])</script>`;

const verse = (n: number, audio = ""): ReaderVerse => ({
  id: `v${n}`,
  number: n,
  text: [{ language: "SAN", value: `श्लोक ${n}` }],
  meaning: [],
  audio,
});
const outlineOf = (id: string, count: number): ReaderOutline => ({
  id,
  type: "CHAPTER",
  title: [{ language: "SAN", value: "अध्याय" }],
  sections: [{ id, type: "CHAPTER", titles: [], count }],
  total: count,
  start: 0,
});

let store: FakeCaches;
let server: jest.Mock;
const unregister = jest.fn();

beforeEach(() => {
  store = new FakeCaches();
  server = jest.fn(async (url: string) =>
    url.endsWith("/read") ? new Response(html) : new Response(`file ${url}`),
  );
  const define = (name: string, value: unknown) =>
    Object.defineProperty(globalThis, name, { value, configurable: true });
  define("window", { caches: store });
  define("caches", store);
  define("location", new URL(ORIGIN));
  define("navigator", {
    serviceWorker: {
      register: jest.fn(),
      getRegistration: async () => ({ unregister }),
    },
  });
  define("fetch", server);
  unregister.mockClear();
});

const save = (id: string, verses: ReaderVerse[]) =>
  saveOfflinePack({
    outline: outlineOf(id, verses.length),
    title: `Title ${id[0]}`,
    fetchVerses: async (_, skip, take) => verses.slice(skip, skip + take),
  });
const keptFiles = () =>
  [...(store.stores.get(OFFLINE_CACHE)?.entries.keys() ?? [])].map((url) =>
    url.slice(ORIGIN.length),
  );

describe("keeping a chapter", () => {
  it("finds the scripts a page needs, now and later", () => {
    expect(staticFilesIn(html)).toEqual([
      "/_next/static/chunks/src_(app)_a.js?x=1&y=2",
      "/_next/static/chunks/reader.js",
    ]);
  });

  it("keeps every verse, not just those on screen, and the page itself", async () => {
    const verses = Array.from({ length: 130 }, (_, i) => verse(i + 1));
    expect((await save(ID, verses)).verses).toBe(130);
    const pack = (await loadOfflinePack(ID))!;
    expect(pack.verses[ID]).toHaveLength(130);
    expect(keptFiles()).toEqual(
      expect.arrayContaining([
        `/entities/${ID}/read`,
        "/_next/static/chunks/reader.js",
      ]),
    );
  });

  it("says how many recordings it could keep", async () => {
    server.mockImplementation(async (url: string) =>
      url === "/a/2.mp3"
        ? new Response(null, { status: 404 })
        : new Response(url.endsWith("/read") ? html : "file"),
    );
    const done = await save(ID, [verse(1, "/a/1.mp3"), verse(2, "/a/2.mp3")]);
    expect(done).toMatchObject({ recordings: 2, recordingsKept: 1 });
    // the one that is missing is read by the device instead of failing
    const pack = (await loadOfflinePack(ID))!;
    expect(packVerses(pack, ID, 0, 40).map((v) => v.audio)).toEqual([
      "/a/1.mp3",
      "",
    ]);
    expect(packAudio(pack, "SAN").tracks.map((t) => t.id)).toEqual(["v1"]);
  });

  it("leaves nothing behind when the page cannot be saved", async () => {
    server.mockImplementation(async (url: string) =>
      url.endsWith("reader.js")
        ? new Response(null, { status: 500 })
        : new Response(html),
    );
    await expect(save(ID, [verse(1)])).rejects.toThrow("could not be saved");
    expect(await loadOfflinePack(ID)).toBeNull();
    expect(keptFiles()).toEqual([]);
  });

  it("removes recordings too, but not what another chapter needs", async () => {
    await save(ID, [verse(1, "/a/1.mp3"), verse(2, "/a/shared.mp3")]);
    await save(OTHER, [verse(3, "/a/shared.mp3")]);
    await removeOfflinePack(ID);
    expect(keptFiles()).not.toContain("/a/1.mp3");
    expect(keptFiles()).not.toContain(`/entities/${ID}/read`);
    expect(keptFiles()).toContain("/a/shared.mp3");
    expect(unregister).not.toHaveBeenCalled();
    await removeOfflinePack(OTHER);
    expect(store.stores.size).toBe(0);
    expect(unregister).toHaveBeenCalled();
  });

  it("forgets everything on sign-out", async () => {
    await save(ID, [verse(1)]);
    await clearOfflinePacks();
    expect(store.stores.size).toBe(0);
    expect(unregister).toHaveBeenCalled();
  });
});

describe("serverOrKept", () => {
  const kept = async () => "kept";
  it("prefers the server", async () => {
    expect(await serverOrKept(async () => "server", kept)).toBe("server");
  });
  it("uses what is kept when the server fails or does not answer", async () => {
    const fails = () => Promise.reject(new TypeError("Failed to fetch"));
    expect(await serverOrKept(fails, kept)).toBe("kept");
    expect(await serverOrKept(() => new Promise(() => {}), kept, 5)).toBe("kept");
  });
  it("passes on the failure, or waits, when nothing is kept", async () => {
    const nothing = async () => null;
    await expect(
      serverOrKept(() => Promise.reject(new Error("down")), nothing),
    ).rejects.toThrow("down");
    const late = () =>
      new Promise((resolve) => setTimeout(() => resolve("late"), 30));
    expect(await serverOrKept(late, nothing, 5)).toBe("late");
  });
});

describe("packOutline", () => {
  it("opens at the verse asked for", async () => {
    await save(ID, [verse(1), verse(2), verse(3)]);
    const pack = (await loadOfflinePack(ID))!;
    expect(packOutline(pack, "v3").start).toBe(2);
    expect(packOutline(pack).start).toBe(0);
  });
});

describe("public/sw.js", () => {
  const source = readFileSync(
    path.join(process.cwd(), "public/sw.js"),
    "utf8",
  );
  type Handler = (event: unknown) => void;
  const worker = () => {
    const handlers: Record<string, Handler> = {};
    const self = {
      location: new URL(ORIGIN),
      addEventListener: (type: string, handler: Handler) => {
        handlers[type] = handler;
      },
    };
    vm.runInNewContext(source, {
      self,
      caches: store,
      fetch: (request: Request) => server(request),
      URL,
      Response,
      setTimeout: (run: () => void) => setTimeout(run, 20),
      clearTimeout,
    });
    return async (
      url: string,
      init: { mode?: string; destination?: string; range?: string } = {},
    ): Promise<Response | undefined> => {
      let answer: Promise<Response> | undefined;
      handlers.fetch({
        request: {
          method: "GET",
          url: ORIGIN + url,
          mode: init.mode ?? "no-cors",
          destination: init.destination ?? "",
          headers: new Headers(init.range ? { range: init.range } : {}),
        },
        respondWith: (res: Promise<Response>) => (answer = res),
      });
      return answer;
    };
  };
  const goOffline = () =>
    server.mockImplementation(async () => {
      throw new TypeError("Failed to fetch");
    });
  const open = { mode: "navigate" };

  it("uses the same names as the app", () => {
    expect(source).toContain(`OFFLINE_CACHE = "${OFFLINE_CACHE}"`);
    expect(source).toContain(`PACK_PREFIX = "${PACK_PREFIX}"`);
  });

  it("opens a kept chapter offline, at any verse, with its scripts", async () => {
    await save(ID, [verse(1)]);
    goOffline();
    const ask = worker();
    const page = await ask(`/entities/${ID}/read?verse=v1`, open);
    expect(await page!.text()).toBe(html);
    const script = await ask("/_next/static/chunks/reader.js");
    expect(script!.status).toBe(200);
  });

  it("asks the server first and leaves other requests alone", async () => {
    await save(ID, [verse(1)]);
    server.mockImplementation(async () => new Response("newer"));
    const ask = worker();
    const page = await ask(`/entities/${ID}/read`, open);
    expect(await page!.text()).toBe("newer");
    expect(await ask("/api/search?q=x")).toBeUndefined();
  });

  it("falls back when the server hangs or its proxy says it is down", async () => {
    await save(ID, [verse(1)]);
    const ask = worker();
    server.mockImplementation(() => new Promise(() => {}));
    const hanging = await ask(`/entities/${ID}/read`, open);
    expect(await hanging!.text()).toBe(html);
    server.mockImplementation(async () => new Response("", { status: 502 }));
    const down = await ask(`/entities/${ID}/read`, open);
    expect(await down!.text()).toBe(html);
  });

  it("plays kept recordings in the parts a player asks for", async () => {
    await save(ID, [verse(1, "/a/1.mp3")]);
    goOffline();
    const ask = worker();
    const audio = { destination: "audio" };
    const part = await ask("/a/1.mp3", { ...audio, range: "bytes=0-3" });
    expect(part!.status).toBe(206);
    expect(part!.headers.get("content-range")).toBe("bytes 0-3/13");
    expect(await part!.text()).toBe("file");
    const rest = await ask("/a/1.mp3", { ...audio, range: "bytes=5-" });
    expect(await rest!.text()).toBe("/a/1.mp3");
    const beyond = await ask("/a/1.mp3", { ...audio, range: "bytes=99-" });
    expect(beyond!.status).toBe(416);
  });

  it("lists what there is to read on any other page", async () => {
    await saveOfflinePack({
      outline: outlineOf(ID, 1),
      title: "<b>Gītā</b>",
      fetchVerses: async () => [verse(1)],
    });
    goOffline();
    const list = await (await worker()("/dashboard", open))!.text();
    expect(list).toContain(`/entities/${ID}/read`);
    expect(list).toContain("&lt;b&gt;Gītā&lt;/b&gt;");
  });
});
