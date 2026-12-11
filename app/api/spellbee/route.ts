import { NextResponse } from "next/server";
import { limited } from "@/lib/rateLimit";
import { WEEKLY_GRADE, findArea } from "@/lib/spellbee";
import { phaseAt, weekKeyOf, weekTimes } from "@/lib/weekly";
import { logSpellAttempt, saveSpellMark, spellAttempts, spellMarks } from "@/lib/store";

export const dynamic = "force-dynamic";
const noStore = { "Cache-Control": "no-store" };

/** A student's own marks and recent tests. */
export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("studentId") ?? "";
  const [marks, log] = id ? await Promise.all([spellMarks([id]), spellAttempts([id], 30)]) : [[], []];
  return NextResponse.json({ marks, log }, { headers: noStore });
}

/** Saves the score of a finished test (the best score is kept). */
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const studentId = String(b.studentId ?? "");
  const grade = Number(b.grade);
  const area = findArea(grade, String(b.area));
  // gold = full answers (1 mark each), silver = answers won with the hint (½ mark each).
  const gold = Number.isInteger(b.gold) ? Number(b.gold) : Math.floor(Number(b.score));
  const silver = Number.isInteger(b.silver) ? Number(b.silver) : Number(b.score) % 1 ? 1 : 0;
  const score = gold + silver / 2;
  if (!studentId || !area || !Number.isFinite(score) || gold < 0 || silver < 0 || gold + silver > area.marks) return NextResponse.json({ error: "bad request" }, { status: 400 });
  if (grade === WEEKLY_GRADE && process.env.WEEKLY_TEST_ANY_DAY !== "1") {
    // The weekly test counts only on Saturday, for the week that is running.
    const now = Date.now();
    if (area?.key !== weekKeyOf(now) || phaseAt(now, weekTimes(area.key)) !== "open")
      return NextResponse.json({ error: "The weekly test is open only on Saturday." }, { status: 403, headers: noStore });
  }
  if (limited(`spell|${studentId}`, 40)) return NextResponse.json({ error: "Too many tries. Wait a few minutes." }, { status: 429 });
  const ok = await saveSpellMark({ studentId, grade, area: area.key, score, gold, silver });
  if (ok) {
    const text = (v: unknown) => String(v ?? "").slice(0, 300);
    const wrong = (Array.isArray(b.wrong) ? b.wrong : []).slice(0, area.marks).map((w: Record<string, unknown>) => ({ q: text(w?.q), a: text(w?.a), given: text(w?.given) }));
    const answered = Math.max(0, Math.min(area.marks, Math.round(Number(b.answered) || 0)));
    await logSpellAttempt({ studentId, grade, area: area.key, score, total: area.marks, answered, wrong, at: new Date().toISOString(), gold, silver });
  }
  return ok ? NextResponse.json({ ok: true }, { headers: noStore }) : NextResponse.json({ error: "Please join your class again" }, { status: 404 });
}
