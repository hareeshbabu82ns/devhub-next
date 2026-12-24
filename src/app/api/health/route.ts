import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const DB_TIMEOUT_MS = 3000;

/**
 * For container and uptime checks: 200 when the app answers and reaches its
 * database, 503 when it does not. Says nothing else, as it is public.
 */
export async function GET() {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      db.$runCommandRaw({ ping: 1 }),
      new Promise((_, reject) => {
        timer = setTimeout(
          () => reject(new Error("The database did not answer in time")),
          DB_TIMEOUT_MS,
        );
      }),
    ]);
    return NextResponse.json({ status: "ok" });
  } catch (error) {
    console.error("Health check failed:", error);
    return NextResponse.json({ status: "unavailable" }, { status: 503 });
  } finally {
    clearTimeout(timer);
  }
}
