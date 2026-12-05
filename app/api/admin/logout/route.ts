import { NextResponse } from "next/server";
import { sessionCookie } from "@/lib/session";

export const dynamic = "force-dynamic";

/** Locks the Control Center: clears the session cookie. */
export async function POST() {
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store", "Set-Cookie": sessionCookie("", 0) } });
}
