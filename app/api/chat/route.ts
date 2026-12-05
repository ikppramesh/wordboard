import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { answer, REFUSAL } from "@/lib/chat";
import { todayIST } from "@/lib/dates";
import { limited } from "@/lib/rateLimit";
import { recordChat } from "@/lib/store";

export const dynamic = "force-dynamic";

const RATE_MSG = "Please wait a few minutes and try again.\nకొద్దిసేపు ఆగి మళ్లీ ప్రయత్నించండి.";

/** The website helper. Questions and answers are not stored; only daily counts are kept. */
export async function POST(req: Request) {
  const forwarded = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
  // The IP is hashed and only used in memory to slow down spam. It is never stored.
  const key = createHash("sha256").update(forwarded).digest("hex").slice(0, 24);
  if (limited(key)) return NextResponse.json({ answer: RATE_MSG, kind: "refused" }, { status: 429, headers: { "Cache-Control": "no-store" } });

  const body = await req.json().catch(() => null);
  const message = typeof body?.message === "string" ? body.message : "";
  if (!message.trim()) return NextResponse.json({ error: "Please type a question." }, { status: 400 });
  if (message.length > 300) return NextResponse.json({ error: "Please keep your question under 300 characters.\n300 అక్షరాల లోపు అడగండి." }, { status: 400 });

  const res = await answer(message).catch(() => ({ text: REFUSAL, kind: "refused" as const, source: "rules" as const }));
  await recordChat(todayIST(), res.kind).catch(() => {});
  return NextResponse.json({ answer: res.text, kind: res.kind }, { headers: { "Cache-Control": "no-store" } });
}
