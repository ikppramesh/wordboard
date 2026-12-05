import { NextResponse } from "next/server";
import { pinOk } from "@/lib/pin";
import { ADMIN_PIN } from "@/lib/store";

export const dynamic = "force-dynamic";

/** Checks the teacher PIN on the server. Used by the Control Center to open the hub. */
export async function POST(req: Request) {
  if (!pinOk(req.headers.get("x-pin"), ADMIN_PIN)) return NextResponse.json({ error: "Wrong PIN" }, { status: 401 });
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
