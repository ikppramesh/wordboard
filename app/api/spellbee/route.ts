import { NextResponse } from "next/server";
import { limited } from "@/lib/rateLimit";
import { SPELL_AREAS } from "@/lib/spellbee";
import { saveSpellMark, spellMarks } from "@/lib/store";

export const dynamic = "force-dynamic";
const noStore = { "Cache-Control": "no-store" };

/** A student's own marks. */
export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("studentId") ?? "";
  return NextResponse.json({ marks: id ? await spellMarks([id]) : [] }, { headers: noStore });
}

/** Saves the score of a finished test (the best score is kept). */
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const studentId = String(b.studentId ?? "");
  const grade = Number(b.grade);
  const area = SPELL_AREAS[grade]?.find((a) => a.key === b.area);
  const score = Number(b.score);
  if (!studentId || !area || !Number.isInteger(score) || score < 0 || score > area.marks) return NextResponse.json({ error: "bad request" }, { status: 400 });
  if (limited(`spell|${studentId}`, 40)) return NextResponse.json({ error: "Too many tries. Wait a few minutes." }, { status: 429 });
  const ok = await saveSpellMark({ studentId, grade, area: area.key, score });
  return ok ? NextResponse.json({ ok: true }, { headers: noStore }) : NextResponse.json({ error: "Please join your class again" }, { status: 404 });
}
