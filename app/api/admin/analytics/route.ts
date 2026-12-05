import { NextResponse } from "next/server";
import { pinOk } from "@/lib/pin";
import { ANALYTICS_PIN, getAnalyticsStats } from "@/lib/store";

export const dynamic = "force-dynamic";

/** Dashboard numbers. The PIN is checked here on the server only. */
export async function GET(req: Request) {
  if (!pinOk(req.headers.get("x-pin"), ANALYTICS_PIN)) return NextResponse.json({ error: "Wrong PIN" }, { status: 401 });
  return NextResponse.json(await getAnalyticsStats(), { headers: { "Cache-Control": "no-store" } });
}
