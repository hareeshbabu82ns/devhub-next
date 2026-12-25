import { existsSync, mkdtempSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import JSZip from "jszip";
import {
  dataFilesState,
  installDataFromGitHub,
  installDataZip,
  pickDataFiles,
  VISVARUPA_ZIP_URL,
  zipDataFiles,
} from "../data-files";
import { listPackSlugs, readManifest, visvarupaRevision } from "../reader";

const COMMIT = "a0a62dd2657f61f59b6e64c5d39ef5b5ccf6b1fd";

const makeZip = (files: Record<string, string>, comment?: string) => {
  const zip = new JSZip();
  for (const [name, text] of Object.entries(files)) zip.file(name, text);
  return zip.generateAsync({ type: "nodebuffer", comment });
};

const repo = (title: string, folder = "visvarupa-HEAD/") => ({
  [`${folder}packs/gita/manifest.json`]: JSON.stringify({ id: "bg", title }),
  [`${folder}packs/gita/nodes/person.jsonl`]: "{}\n",
  [`${folder}bridges/hubs.json`]: "{}",
  [`${folder}LICENSE`]: "MIT",
  [`${folder}web/public/art.webp`]: "art",
  [`${folder}web/app.json`]: "{}",
});

let dir: string;
beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), "visvarupa-"));
  process.env.VISVARUPA_DATA_DIR = path.join(dir, "visvarupa");
});
afterEach(() => {
  delete process.env.VISVARUPA_DATA_DIR;
  rmSync(dir, { recursive: true, force: true });
  jest.restoreAllMocks();
});
const root = () => path.join(dir, "visvarupa");
const titleHere = () => (readManifest("gita") as unknown as { title: string }).title;

describe("pickDataFiles", () => {
  it("takes the data and licences, without the folder around them", () => {
    expect([...pickDataFiles(Object.keys(repo("Gītā"))).values()]).toEqual([
      "packs/gita/manifest.json",
      "packs/gita/nodes/person.jsonl",
      "bridges/hubs.json",
      "LICENSE",
    ]);
  });

  it("works without a folder around them, and skips what macOS adds", () => {
    const names = ["packs/gita/manifest.json", "__MACOSX/packs/gita/manifest.json", "packs/gita/.DS_Store"];
    expect([...pickDataFiles(names).values()]).toEqual(["packs/gita/manifest.json"]);
  });

  it("refuses names that lead out of the folder", () => {
    const names = [
      "r/packs/gita/manifest.json",
      "r/packs/../../../etc/evil.json",
      "r/packs/gita/..\\evil.json",
      "r/packs//evil.json",
    ];
    expect([...pickDataFiles(names).values()]).toEqual(["packs/gita/manifest.json"]);
  });

  it("finds nothing in a ZIP of something else", () => {
    expect(pickDataFiles(["LICENSE", "bridges/hubs.json"]).size).toBe(0);
  });
});

describe("installDataZip", () => {
  it("installs a ZIP and remembers the commit it is from", async () => {
    const result = await installDataZip(await makeZip(repo("one"), COMMIT), "upload");
    expect(result).toMatchObject({ packs: 1, revision: COMMIT, source: "upload" });
    expect(listPackSlugs()).toEqual(["gita"]);
    expect(visvarupaRevision()).toBe(COMMIT);
    expect(existsSync(path.join(root(), "web"))).toBe(false);
    expect(readdirSync(root()).sort()).toEqual(["LICENSE", "bridges", "devhub-source.json", "packs"]);
  });

  it("replaces what was there, and files that are gone", async () => {
    await installDataZip(await makeZip(repo("one")), "upload");
    const before = visvarupaRevision();
    const files = repo("two");
    delete (files as Record<string, string>)["visvarupa-HEAD/packs/gita/nodes/person.jsonl"];
    await installDataZip(await makeZip(files), "upload");
    expect(titleHere()).toBe("two");
    expect(existsSync(path.join(root(), "packs/gita/nodes"))).toBe(false);
    // the reader and the importer notice new data by this
    expect(visvarupaRevision()).not.toBe(before);
  });

  it.each([
    ["not a ZIP", async () => Buffer.from("hello"), "not a ZIP"],
    ["another ZIP", () => makeZip({ "a.txt": "a" }), "no Viśvarūpa packs"],
    [
      "a broken manifest",
      () => makeZip({ ...repo("two"), "visvarupa-HEAD/packs/veda/manifest.json": "{" }),
      "cannot be read",
    ],
  ])("keeps the files in use when given %s", async (_, zip, message) => {
    await installDataZip(await makeZip(repo("one"), COMMIT), "upload");
    await expect(installDataZip(await zip(), "upload")).rejects.toThrow(message);
    expect(titleHere()).toBe("one");
    expect(visvarupaRevision()).toBe(COMMIT);
    expect(readdirSync(root()).some((f) => f.startsWith(".incoming"))).toBe(false);
  });

  it("clears what an interrupted load left behind", async () => {
    mkdirSync(path.join(root(), ".incoming-old/new"), { recursive: true });
    await installDataZip(await makeZip(repo("one")), "upload");
    expect(existsSync(path.join(root(), ".incoming-old"))).toBe(false);
  });

  it("never touches a git clone", async () => {
    mkdirSync(path.join(root(), ".git"), { recursive: true });
    writeFileSync(path.join(root(), "mine.txt"), "mine");
    await expect(installDataZip(await makeZip(repo("one")), "upload")).rejects.toThrow("git clone");
    expect(readFileSync(path.join(root(), "mine.txt"), "utf8")).toBe("mine");
  });
});

describe("moving the data between servers", () => {
  it("saves a copy another server can load", async () => {
    await installDataZip(await makeZip(repo("one"), COMMIT), "github");
    const copy = await zipDataFiles();
    process.env.VISVARUPA_DATA_DIR = path.join(dir, "other");
    expect(dataFilesState()).toMatchObject({ installed: false, revision: null });
    await installDataZip(copy, "upload");
    expect(titleHere()).toBe("one");
    expect(dataFilesState()).toMatchObject({
      installed: true,
      clone: false,
      revision: COMMIT,
      info: { source: "upload" },
    });
  });

  it("has nothing to save without data", async () => {
    await expect(zipDataFiles()).rejects.toThrow("no Viśvarūpa data");
  });
});

describe("installDataFromGitHub", () => {
  it("fetches the ZIP and installs it", async () => {
    const zip = await makeZip(repo("one"), COMMIT);
    const get = jest.spyOn(global, "fetch").mockResolvedValue(new Response(new Uint8Array(zip)));
    await expect(installDataFromGitHub()).resolves.toMatchObject({ source: "github", revision: COMMIT });
    expect(get.mock.calls[0][0]).toBe(VISVARUPA_ZIP_URL);
    expect(VISVARUPA_ZIP_URL).toBe("https://codeload.github.com/HimanshuMohanty-Git24/visvarupa/zip/HEAD");
  });

  it("says what to do when GitHub cannot be reached", async () => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    jest.spyOn(global, "fetch").mockRejectedValue(new TypeError("fetch failed", { cause: { code: "ENOTFOUND" } }));
    await expect(installDataFromGitHub()).rejects.toThrow(/ENOTFOUND.*upload it here/);
  });
});
