import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { limited } from "@/lib/rateLimit";
import { courseToday, wordsForDate } from "@/lib/store";
import { moreExamples } from "@/lib/wordBuddy";

export const dynamic = "force-dynamic";

/** More example sentences for one day's words at all levels. Only today and past days. */
export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
  const key = "wb:" + createHash("sha256").update(ip).digest("hex").slice(0, 24);
  if (limited(key, 15)) return NextResponse.json({ error: "Please wait a few minutes and try again." }, { status: 429 });

  const body = await req.json().catch(() => null);
  const date = typeof body?.date === "string" ? body.date : "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date > courseToday()) return NextResponse.json({ error: "Unknown day." }, { status: 400 });

  const examples = await moreExamples(date, await wordsForDate(date)).catch(() => []);
  return NextResponse.json({ examples }, { headers: { "Cache-Control": "no-store" } });
}
