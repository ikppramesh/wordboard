import { NextResponse } from "next/server";
import { analyticsAuthed } from "@/lib/session";
import { getAnalyticsStats } from "@/lib/store";

export const dynamic = "force-dynamic";

/** Dashboard numbers. The PIN is checked here on the server only. */
export async function GET(req: Request) {
  if (!analyticsAuthed(req)) return NextResponse.json({ error: "Wrong PIN" }, { status: 401 });
  return NextResponse.json(await getAnalyticsStats(), { headers: { "Cache-Control": "no-store" } });
}
