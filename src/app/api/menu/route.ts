import { readFile } from "node:fs/promises";
import path from "node:path";
import type { NextRequest } from "next/server";
import { HALL_SLUGS } from "@/lib/constants";

/**
 * TEMPORARY: serves menus pulled by scripts/pull_week.py from data/menus.
 * Only works locally. Replaced by the Supabase menus table before deploying.
 */
export async function GET(request: NextRequest) {
  const hall = request.nextUrl.searchParams.get("hall") ?? "";
  const date = request.nextUrl.searchParams.get("date") ?? "";
  if (!HALL_SLUGS.has(hall) || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return Response.json({ error: "bad hall or date" }, { status: 400 });
  }
  try {
    const file = path.join(process.cwd(), "data", "menus", date, `${hall}.json`);
    return Response.json(JSON.parse(await readFile(file, "utf8")));
  } catch {
    return Response.json([]);
  }
}
