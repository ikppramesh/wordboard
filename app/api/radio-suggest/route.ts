import { NextResponse } from "next/server";
import { createHash, randomUUID } from "node:crypto";
import { limited } from "@/lib/rateLimit";
import { getRadioSuggestions, saveRadioSuggestions } from "@/lib/store";

export const dynamic = "force-dynamic";

/** Anyone may suggest a topic for the radio; only teachers can read the suggestions. */
export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for") ?? "x";
  if (limited(`radio|${createHash("sha256").update(ip).digest("hex").slice(0, 24)}`, 5)) return NextResponse.json({ error: "Too many suggestions. Try again later." }, { status: 429 });
  const b = await req.json().catch(() => ({}));
  const text = String(b.text ?? "").trim().slice(0, 300);
  const name = String(b.name ?? "").trim().slice(0, 40);
  if (text.length < 3) return NextResponse.json({ error: "Please write your topic idea." }, { status: 400 });
  await saveRadioSuggestions([{ id: randomUUID(), at: new Date().toISOString(), name, text }, ...(await getRadioSuggestions())]);
  return NextResponse.json({ ok: true });
}
