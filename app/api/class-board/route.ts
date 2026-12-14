import { NextResponse } from "next/server";
import { limited } from "@/lib/rateLimit";
import { classBoard, weeklyBoard } from "@/lib/store";
import { isWeeklyArea } from "@/lib/spellbee";
import { weekKeyOf, weekTimes } from "@/lib/weekly";

export const dynamic = "force-dynamic";
const noStore = { "Cache-Control": "no-store" };

/** Classmates' marks for a student: Spell Bee totals, or the weekly test (published Sunday 6 PM IST). No ids are returned. */
export async function GET(req: Request) {
  if (limited("classboard|" + (req.headers.get("x-forwarded-for") ?? "x"), 120)) return NextResponse.json({ error: "Too many requests" }, { status: 429, headers: noStore });
  const q = new URL(req.url).searchParams;
  const studentId = q.get("studentId") ?? "";
  if (!studentId) return NextResponse.json({ error: "bad request" }, { status: 400, headers: noStore });
  if (q.get("kind") !== "weekly") {
    const b = await classBoard(studentId, "spell", "");
    return b ? NextResponse.json(b, { headers: noStore }) : NextResponse.json({ error: "not found" }, { status: 404, headers: noStore });
  }
  const now = Date.now();
  const current = weekKeyOf(now);
  const asked = q.get("week") ?? "";
  const { weeks: withData } = await weeklyBoard(current);
  const published = [...new Set([current, ...withData])].sort().reverse().filter((w) => now >= weekTimes(w).boardAt);
  const week = isWeeklyArea(asked) && published.includes(asked) ? asked : published[0] ?? current;
  const unlocksAt = weekTimes(week).boardAt;
  if (now < unlocksAt) return NextResponse.json({ week, locked: true, unlocksAt, now, rows: [] }, { headers: noStore });
  const b = await classBoard(studentId, "weekly", week);
  return b ? NextResponse.json({ week, locked: false, unlocksAt, now, ...b }, { headers: noStore }) : NextResponse.json({ error: "not found" }, { status: 404, headers: noStore });
}
