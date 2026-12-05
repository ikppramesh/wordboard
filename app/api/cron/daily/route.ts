import { NextResponse } from "next/server";
import { publishToday } from "@/lib/store";

// Called every day at 00:00 IST by a scheduler (Vercel Schedules in production, or cron locally).
// The site already shows the right word by date; this locks today's word in the published log.
export const dynamic = "force-dynamic";
export async function GET() {
  const w = await publishToday();
  return NextResponse.json(w ? { published: w.date, word: w.word, day: w.day } : { published: null, note: "No word for today yet" });
}
