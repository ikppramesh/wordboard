import { NextResponse } from "next/server";
import { uniqueVisitors } from "@/lib/store";

export const dynamic = "force-dynamic";

/** Public counter: unique visitors since the site started. */
export async function GET() {
  return NextResponse.json({ visitors: await uniqueVisitors() }, { headers: { "Cache-Control": "no-store" } });
}
