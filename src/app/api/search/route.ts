import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { runGlobalSearch } from "@/lib/global-search";
import { EMPTY_GLOBAL_SEARCH_RESULTS } from "@/lib/global-search-types";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = request.nextUrl;
  const query = (searchParams.get("q") ?? "").trim();
  const language = (searchParams.get("lang") ?? "IAST").trim() || "IAST";

  if (query.length < 2) {
    return NextResponse.json(EMPTY_GLOBAL_SEARCH_RESULTS);
  }

  try {
    const results = await runGlobalSearch(query, language);
    return NextResponse.json(results);
  } catch (error) {
    console.error("[GET /api/search] error:", error);
    return NextResponse.json(
      { error: "Search failed. Please try again." },
      { status: 500 },
    );
  }
}
