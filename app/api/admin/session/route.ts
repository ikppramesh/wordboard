import { NextResponse } from "next/server";
import { sessionValid } from "@/lib/session";

export const dynamic = "force-dynamic";

/** Is this browser signed in? Pages use it to decide whether to show the PIN screen. */
export async function GET(req: Request) {
  return NextResponse.json({ ok: sessionValid(req) }, { headers: { "Cache-Control": "no-store" } });
}
