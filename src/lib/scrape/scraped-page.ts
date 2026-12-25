import { lookup } from "node:dns/promises";
import fs from "node:fs/promises";
import { BlockList } from "node:net";
import path from "node:path";
import config from "@/config";
import { isPublicHttpUrl } from "@/lib/ai/web-search";
import { getSafePathFromUrl } from "@/lib/utils";

/**
 * Pages the scraper reads, and the files it keeps about them in
 * `<data folder>/scrape`.
 */

const FETCH_TIMEOUT_MS = 30_000;
const MAX_REDIRECTS = 5;

/** The IPv6 range used on the internet; everything else is local or special. */
const publicIpv6 = new BlockList();
publicIpv6.addSubnet("2000::", 3, "ipv6");

function publicUrl(address: string): URL {
  if (!isPublicHttpUrl(address)) {
    throw new Error("Only public http and https addresses can be scraped");
  }
  return new URL(address);
}

/** A public-looking name can still point at a private address. */
async function requirePublicHost(hostname: string) {
  const addresses = await lookup(hostname, { all: true });
  const allPublic = addresses.every(({ address, family }) =>
    family === 4
      ? isPublicHttpUrl(`http://${address}/`)
      : publicIpv6.check(address, "ipv6"),
  );
  if (!addresses.length || !allPublic) {
    throw new Error("Only public http and https addresses can be scraped");
  }
}

async function fetchPage(address: string): Promise<string> {
  let url = publicUrl(address);
  const signal = AbortSignal.timeout(FETCH_TIMEOUT_MS);
  // redirects are followed by hand so each hop is checked too
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    await requirePublicHost(url.hostname);
    const response = await fetch(url, {
      redirect: "manual",
      cache: "no-store",
      signal,
    });
    const location = response.headers.get("location");
    if (response.status >= 300 && response.status < 400 && location) {
      await response.body?.cancel();
      url = publicUrl(new URL(location, url).href);
      continue;
    }
    if (!response.ok) {
      throw new Error(`The page answered with status ${response.status}`);
    }
    return response.text();
  }
  throw new Error("The page redirects too often");
}

export async function fileExists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

/** A page's HTML: the copy kept from last time, or fetched (and kept). */
export async function loadScrapedPage(address: string, refetch = false) {
  publicUrl(address);
  const { folderPath, htmlFilePath, jsonFilePath } =
    getSafePathFromUrl(address);
  const folder = path.resolve(folderPath);

  let html: string;
  if (!refetch && (await fileExists(htmlFilePath))) {
    html = await fs.readFile(htmlFilePath, "utf-8");
    console.log(`Using existing HTML content from ${htmlFilePath}`);
  } else {
    html = await fetchPage(address);
    await fs.mkdir(folder, { recursive: true });
    await fs.writeFile(htmlFilePath, html);
    console.log(`HTML content saved to ${htmlFilePath}`);
  }
  return { html, folderPath: folder, htmlFilePath, jsonFilePath };
}

/**
 * The full path of one of the scraper's JSON files. The browser sends these
 * paths back, so any other file is refused.
 */
export function scrapedJsonFile(filePath: string): string {
  const folder = path.resolve(config.dataFolder, "scrape");
  const file = path.resolve(filePath);
  if (!file.startsWith(folder + path.sep) || !file.endsWith(".json")) {
    throw new Error("Not one of the scraper's files");
  }
  return file;
}
