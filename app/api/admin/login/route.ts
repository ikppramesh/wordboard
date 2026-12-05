import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { pinOk } from "@/lib/pin";
import { limited } from "@/lib/rateLimit";
import { ADMIN_PIN } from "@/lib/store";
import { newSession, sessionCookie, SESSION_MAX_AGE_S } from "@/lib/session";

export const dynamic = "force-dynamic";

/** Checks the teacher PIN once and starts a 12-hour signed session (cookie). */
export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
  const key = "login:" + createHash("sha256").update(ip).digest("hex").slice(0, 24); // hashed, in memory only
  if (limited(key, 10, 10 * 60_000)) return NextResponse.json({ error: "Too many tries. Wait a few minutes." }, { status: 429 });
  const body = await req.json().catch(() => null);
  if (!pinOk(typeof body?.pin === "string" ? body.pin : null, ADMIN_PIN))
    return NextResponse.json({ error: "Wrong PIN" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store", "Set-Cookie": sessionCookie(newSession(), SESSION_MAX_AGE_S) } });
}
