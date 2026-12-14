import { NextResponse } from "next/server";
import { publishToday, saveHistoryOverrides } from "@/lib/store";
import { fetchWeekAhead } from "@/lib/history";

// Called every day at 00:00 IST by a scheduler (Vercel Schedules in production, or cron locally).
// The site already shows the right word by date; this locks today's word in the published log.
export const dynamic = "force-dynamic";
export const maxDuration = 120;
export async function GET() {
  const w = await publishToday();
  // Also refresh the "On this day" ticker for the coming week.
  const history = await fetchWeekAhead().catch(() => ({}));
  await saveHistoryOverrides(history).catch(() => {});
  return NextResponse.json(w ? { published: w.date, word: w.word, day: w.day } : { published: null, note: "No word for today yet" });
}
