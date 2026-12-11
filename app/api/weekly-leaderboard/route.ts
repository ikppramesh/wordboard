import { NextResponse } from "next/server";
import { teacherAuthed } from "@/lib/session";
import { weeklyBoard } from "@/lib/store";
import { isWeeklyArea } from "@/lib/spellbee";
import { weekKeyOf, weekTimes } from "@/lib/weekly";

export const dynamic = "force-dynamic";
const noStore = { "Cache-Control": "no-store" };

/** The leaderboard of all students for one week. Published to teachers on Sunday at 6:00 PM (India time). */
export async function GET(req: Request) {
  if (!teacherAuthed(req)) return NextResponse.json({ error: "Sign in at the Control Center" }, { status: 401, headers: noStore });
  const now = Date.now();
  const current = weekKeyOf(now);
  const asked = new URL(req.url).searchParams.get("week") ?? "";
  const { weeks: withData } = await weeklyBoard(current);
  // Newest week that is already published; otherwise the running week (still locked).
  const published = [...new Set([current, ...withData])].sort().reverse().filter((w) => now >= weekTimes(w).boardAt);
  const week = isWeeklyArea(asked) ? asked : published[0] ?? current;
  const unlocksAt = weekTimes(week).boardAt;
  const locked = now < unlocksAt;
  const rows = locked ? [] : (await weeklyBoard(week)).rows;
  return NextResponse.json({ week, weeks: published, locked, unlocksAt, now, rows }, { headers: noStore });
}
