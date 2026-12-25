/**
 * Viśvarūpa's data files, for administrators:
 *
 *   GET   a ZIP of the files on this server
 *   POST  such a ZIP, or GitHub's own (form field "file"), replaces them
 *
 * Excluded from the proxy matcher, which would cut a large upload short, so
 * it checks the session itself.
 */

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  DataFilesError,
  installDataZip,
  MAX_ZIP_BYTES,
  zipDataFiles,
} from "@/lib/visvarupa/data-files";

export const runtime = "nodejs";

const failure = (error: string, status: number) =>
  NextResponse.json({ error }, { status });

async function denied() {
  const session = await auth();
  if (!session?.user) return failure("Please sign in", 401);
  if (session.user.role !== "ADMIN") {
    return failure("Only administrators can do this", 403);
  }
  return null;
}

const failed = (error: unknown, what: string) => {
  if (error instanceof DataFilesError) return failure(error.message, 400);
  console.error(`${what}:`, error);
  return failure(`${what}. The server's log has the reason`, 500);
};

export async function GET() {
  const refused = await denied();
  if (refused) return refused;
  try {
    const zip = await zipDataFiles();
    return new NextResponse(new Uint8Array(zip), {
      headers: {
        "Content-Type": "application/zip",
        "Content-Length": String(zip.length),
        "Content-Disposition": 'attachment; filename="visvarupa-data.zip"',
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return failed(error, "The copy could not be made");
  }
}

export async function POST(request: NextRequest) {
  const refused = await denied();
  if (refused) return refused;
  try {
    const file = (await request.formData()).get("file");
    if (!(file instanceof File)) return failure("Choose a ZIP file", 400);
    if (file.size > MAX_ZIP_BYTES) return failure("The file is too large", 413);
    const { packs, revision } = await installDataZip(
      Buffer.from(await file.arrayBuffer()),
      "upload",
    );
    return NextResponse.json({ packs, revision });
  } catch (error) {
    return failed(error, "The file could not be loaded");
  }
}
