/**
 * Who may use the scraper's custom URL and Sthotranidhi tools, which addresses
 * they read and which files they touch.
 */

import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "fs";
import { lookup } from "node:dns/promises";
import path from "path";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import config from "@/config";
import * as scraper from "@/app/(app)/scraper/_actions/scraper-actions";
import * as sthotranidhi from "@/app/(app)/scraper/_actions/sthotranidhi-actions";

jest.mock("@/config", () => ({
  __esModule: true,
  default: {
    dataFolder: jest
      .requireActual("fs")
      .mkdtempSync(`${jest.requireActual("os").tmpdir()}/scraper-test-`),
  },
}));
jest.mock("@/lib/auth", () => ({ auth: jest.fn() }));
jest.mock("@/lib/db", () => ({ db: { entity: { create: jest.fn() } } }));
jest.mock("node:dns/promises", () => ({ lookup: jest.fn() }));

const signInAs = (role: string | null) =>
  (auth as jest.Mock).mockResolvedValue(role && { user: { id: "1", role } });
const resolveTo = (...addresses: string[]) =>
  (lookup as unknown as jest.Mock).mockResolvedValue(
    addresses.map((address) => ({
      address,
      family: address.includes(":") ? 6 : 4,
    })),
  );
const page = (html: string, init?: ResponseInit) => new Response(html, init);
const redirect = (location: string) =>
  page("", { status: 302, headers: { location } });

const scrapeFolder = path.join(config.dataFolder, "scrape");
const fetchMock = jest.fn();
const realFetch = global.fetch;

beforeAll(() => {
  global.fetch = fetchMock;
});
afterAll(() => {
  global.fetch = realFetch;
  rmSync(config.dataFolder, { recursive: true, force: true });
});
beforeEach(() => {
  fetchMock.mockReset();
  rmSync(scrapeFolder, { recursive: true, force: true });
  jest.spyOn(console, "log").mockImplementation(() => undefined);
  jest.spyOn(console, "error").mockImplementation(() => undefined);
  signInAs("ADMIN");
  resolveTo("93.184.215.14");
});
afterEach(() => jest.restoreAllMocks());

const url = "https://example.org/stotra";
const adminActions: [string, () => Promise<unknown>][] = [
  ["scrapeCustomUrl", () => scraper.scrapeCustomUrl(url, ["p"])],
  ["saveEditedJsonContent", () => scraper.saveEditedJsonContent("a.json", {})],
  ["convertToEntityFormat", () => scraper.convertToEntityFormat("a.json", "X")],
  [
    "uploadToEntityDatabase",
    () => scraper.uploadToEntityDatabase("a.json", "X"),
  ],
  [
    "scrapeSthotranidhi",
    () => sthotranidhi.scrapeSthotranidhi(url, ["p"], false, []),
  ],
  [
    "convertSthotranidhiToEntityFormat",
    () => sthotranidhi.convertSthotranidhiToEntityFormat("a.json", "X"),
  ],
  [
    "createSthotranidhiEntities",
    () => sthotranidhi.createSthotranidhiEntities("1"),
  ],
];
const userActions: [string, () => Promise<unknown>][] = [
  ["scrapeRamayanam", () => scraper.scrapeRamayanam("")],
  ["processRamayanamToJSON", () => scraper.processRamayanamToJSON()],
  ["createRamayanamEntities", () => scraper.createRamayanamEntities("1")],
  ["scrapeMahabharatamMeanings", () => scraper.scrapeMahabharatamMeanings("")],
  ["processMahabharatamToJSON", () => scraper.processMahabharatamToJSON()],
  ["processMahabharatamSlokas", () => scraper.processMahabharatamSlokas()],
  ["createMahabharatamEntities", () => scraper.createMahabharatamEntities("1")],
];

describe("who may use the scraper", () => {
  it("covers every action", () => {
    expect(
      [...adminActions, ...userActions].map(([name]) => name).sort(),
    ).toEqual([...Object.keys(scraper), ...Object.keys(sthotranidhi)].sort());
  });

  it.each([...adminActions, ...userActions])(
    "%s needs a session",
    async (_name, action) => {
      signInAs(null);
      await expect(action()).rejects.toThrow("Unauthorized");
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it.each(adminActions)("%s needs an administrator", async (_name, action) => {
    signInAs("USER");
    await expect(action()).rejects.toThrow("Admin access required");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("which addresses are read", () => {
  it("reads a public page and keeps a copy", async () => {
    fetchMock.mockImplementation(async () => page("<p>ఓం\n నమః</p><p>x</p>"));
    const first = await scraper.scrapeCustomUrl(url, ["p"]);
    expect(first.data.results).toEqual([
      { selector: "p", content: ["ఓం  నమః", "x"] },
    ]);
    expect(first.folderPath).toBe(
      path.join(scrapeFolder, "example_org_stotra"),
    );
    expect(existsSync(first.jsonFilePath)).toBe(true);

    await scraper.scrapeCustomUrl(url, ["p"]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await scraper.scrapeCustomUrl(url, ["p"], true);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it.each([
    "file:///etc/hosts",
    "ftp://example.org/x",
    "http://localhost/x",
    "http://127.0.0.1:27017/",
    "http://192.168.1.10/",
    "http://169.254.169.254/latest",
    "http://[::1]/",
    "example.org/no-scheme",
    "",
  ])("refuses %s", async (address) => {
    await expect(scraper.scrapeCustomUrl(address, ["p"])).rejects.toThrow(
      "Only public http and https addresses",
    );
    await expect(
      sthotranidhi.scrapeSthotranidhi(address, ["p"], true, []),
    ).rejects.toThrow("Only public http and https addresses");
    expect(fetchMock).not.toHaveBeenCalled();
    expect(existsSync(scrapeFolder)).toBe(false);
  });

  it("refuses a public name that points at a private address", async () => {
    for (const addresses of [
      ["10.0.0.5"],
      ["93.184.215.14", "127.0.0.1"],
      ["fd00::1"],
      ["::ffff:10.0.0.5"],
    ]) {
      resolveTo(...addresses);
      await expect(scraper.scrapeCustomUrl(url, ["p"])).rejects.toThrow(
        "Only public http and https addresses",
      );
    }
    expect(fetchMock).not.toHaveBeenCalled();

    resolveTo("2606:4700::6810:84e5");
    fetchMock.mockResolvedValue(page("<p>x</p>"));
    await expect(scraper.scrapeCustomUrl(url, ["p"])).resolves.toBeTruthy();
  });

  it("follows redirects, but not to a private address or for ever", async () => {
    fetchMock.mockResolvedValueOnce(redirect("/moved"));
    fetchMock.mockResolvedValueOnce(page("<p>x</p>"));
    await scraper.scrapeCustomUrl(url, ["p"]);
    expect(fetchMock.mock.calls.map(([to]) => String(to))).toEqual([
      url,
      "https://example.org/moved",
    ]);

    fetchMock.mockReset();
    fetchMock.mockResolvedValueOnce(redirect("http://192.168.1.1/"));
    await expect(scraper.scrapeCustomUrl(url, ["p"], true)).rejects.toThrow(
      "Only public http and https addresses",
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);

    fetchMock.mockImplementation(async () => redirect("/again"));
    await expect(scraper.scrapeCustomUrl(url, ["p"], true)).rejects.toThrow(
      "redirects too often",
    );
  });

  it("does not keep an error page as the page", async () => {
    fetchMock.mockResolvedValue(page("Not found", { status: 404 }));
    await expect(scraper.scrapeCustomUrl(url, ["p"])).rejects.toThrow(
      "status 404",
    );
    expect(existsSync(scrapeFolder)).toBe(false);
  });

  it("checks the language links found on a Sthotranidhi page", async () => {
    fetchMock.mockImplementation(async () =>
      page(
        `<ul class="sn_language_links"><a href="http://127.0.0.1/x">తెలుగు</a></ul>`,
      ),
    );
    await expect(
      sthotranidhi.scrapeSthotranidhi(url, ["p"], true, []),
    ).rejects.toThrow("Only public http and https addresses");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe("which files are touched", () => {
  const outside = path.join(config.dataFolder, "other.json");

  it.each([
    ["another file", () => outside],
    ["a way out", () => `${scrapeFolder}/../other.json`],
    ["a folder with a similar name", () => `${scrapeFolder}-old/a.json`],
    ["another kind of file", () => `${scrapeFolder}/a/page.html`],
  ])("refuses %s", async (_name, file) => {
    writeFileSync(outside, "[]");
    for (const action of [
      scraper.saveEditedJsonContent(file(), { changed: true }),
      scraper.convertToEntityFormat(file(), "X"),
      scraper.uploadToEntityDatabase(file(), "X"),
      sthotranidhi.convertSthotranidhiToEntityFormat(file(), "X"),
    ]) {
      await expect(action).rejects.toThrow("Not one of the scraper's files");
    }
    expect(readFileSync(outside, "utf-8")).toBe("[]");
    expect(existsSync(`${outside}.backup`)).toBe(false);
    expect(db.entity.create).not.toHaveBeenCalled();
  });

  it("goes from a page to entities with the paths it handed out", async () => {
    mkdirSync(scrapeFolder, { recursive: true });
    fetchMock.mockResolvedValue(page("<p>a</p><p>b</p>"));
    const scraped = await scraper.scrapeCustomUrl(url, ["p"]);
    await scraper.saveEditedJsonContent(scraped.jsonFilePath, {
      ...scraped.data,
      results: [{ selector: "p", content: ["edited"] }],
    });
    expect(existsSync(`${scraped.jsonFilePath}.backup`)).toBe(true);
    const converted = await scraper.convertToEntityFormat(
      scraped.jsonFilePath,
      "SLOKAM",
    );
    const uploaded = await scraper.uploadToEntityDatabase(
      converted.previewFilePath,
      "SLOKAM",
    );
    expect(uploaded.count).toBe(1);
    expect(db.entity.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        text: [{ language: "en", value: "edited" }],
      }),
    });
  });
});
