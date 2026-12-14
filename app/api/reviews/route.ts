import { createHash, randomBytes, randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { limited } from "@/lib/rateLimit";
import { teacherAuthed } from "@/lib/session";
import { addReview, deleteReview, getReviews, reactReview, replyReview } from "@/lib/store";
import { REACTIONS, type Review } from "@/lib/reviews";

export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "no-store" };
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
const ipKey = (req: Request) =>
  hash("reviews|" + ((req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown")).slice(0, 24);

/** Public list of reviews. */
export async function GET() {
  return NextResponse.json({ items: await getReviews() }, { headers: noStore });
}

/** Anyone can post a review (max 5 per 10 minutes per visitor). Returns a private token so the writer can delete it later. */
export async function POST(req: Request) {
  if (limited(ipKey(req), 5)) return NextResponse.json({ error: "Too many reviews. Please try again later." }, { status: 429, headers: noStore });
  const b = await req.json().catch(() => ({}));
  if (b.website) return NextResponse.json({ ok: true }, { headers: noStore }); // hidden honeypot field: bots fill it
  const name = String(b.name ?? "").replace(/\s+/g, " ").trim().slice(0, 60);
  const message = String(b.message ?? "").trim().slice(0, 1000);
  const rating = Number(b.rating);
  if (!name) return NextResponse.json({ error: "Please enter your name" }, { status: 400, headers: noStore });
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return NextResponse.json({ error: "Please choose 1 to 5 stars" }, { status: 400, headers: noStore });
  if (message.length < 3) return NextResponse.json({ error: "Please write a few words" }, { status: 400, headers: noStore });

  const review: Review = { id: randomUUID(), name, rating, message, created: new Date().toISOString() };
  const token = randomBytes(24).toString("base64url");
  await addReview(review, hash(token));
  return NextResponse.json({ ok: true, item: review, token }, { headers: noStore });
}

/** Reply or react as the author: only someone signed in to the Control Center. */
export async function PATCH(req: Request) {
  if (!teacherAuthed(req)) return NextResponse.json({ error: "Sign in at the Control Center to reply" }, { status: 401, headers: noStore });
  const b = await req.json().catch(() => ({}));
  const id = String(b.id ?? "");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400, headers: noStore });
  if ("reaction" in b) {
    const reaction = String(b.reaction ?? "");
    if (reaction && !REACTIONS.includes(reaction)) return NextResponse.json({ error: "Unknown reaction" }, { status: 400, headers: noStore });
    const done = await reactReview(id, reaction);
    return done ? NextResponse.json({ ok: true }, { headers: noStore }) : NextResponse.json({ error: "Review not found" }, { status: 404, headers: noStore });
  }
  const ok = await replyReview(id, String(b.reply ?? "").trim().slice(0, 1000));
  return ok ? NextResponse.json({ ok: true }, { headers: noStore }) : NextResponse.json({ error: "Review not found" }, { status: 404, headers: noStore });
}

/** Delete: the writer (with their token) or a signed-in teacher. */
export async function DELETE(req: Request) {
  const url = new URL(req.url);
  const id = url.searchParams.get("id") ?? "";
  const token = req.headers.get("x-review-token");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400, headers: noStore });
  let ok = false;
  if (teacherAuthed(req)) ok = await deleteReview(id);
  else if (token) ok = await deleteReview(id, hash(token));
  else return NextResponse.json({ error: "Not allowed" }, { status: 403, headers: noStore });
  return ok ? NextResponse.json({ ok: true }, { headers: noStore }) : NextResponse.json({ error: "Not allowed or already deleted" }, { status: 403, headers: noStore });
}
