import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { deviceOf, pageKey, referrerOf } from "@/lib/analytics";
import { todayIST } from "@/lib/dates";
import { recordView } from "@/lib/store";

export const dynamic = "force-dynamic";

/** Called by the browser on each page view. Keeps counts only: no IP address, no name. */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const page = typeof body?.path === "string" ? pageKey(body.path) : null;
  const vid = typeof body?.vid === "string" && /^[\w-]{8,64}$/.test(body.vid) ? body.vid : null;
  if (!page || !vid) return new NextResponse(null, { status: 204 });

  const ua = req.headers.get("user-agent") ?? "";
  const ownHost = new URL(req.url).host;
  const ref = referrerOf(typeof body.ref === "string" ? body.ref.slice(0, 300) : "", ownHost);
  const vhash = createHash("sha256").update(vid).digest("hex").slice(0, 32);
  await recordView(todayIST(), page, deviceOf(ua), ref, vhash);
  return new NextResponse(null, { status: 204 });
}
