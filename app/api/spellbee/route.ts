import { NextResponse } from "next/server";
import { limited } from "@/lib/rateLimit";
import { SPELL_AREAS } from "@/lib/spellbee";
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
  const area = SPELL_AREAS[grade]?.find((a) => a.key === b.area);
  const score = Number(b.score);
  if (!studentId || !area || !Number.isInteger(score * 2) || score < 0 || score > area.marks) return NextResponse.json({ error: "bad request" }, { status: 400 });
  if (limited(`spell|${studentId}`, 40)) return NextResponse.json({ error: "Too many tries. Wait a few minutes." }, { status: 429 });
  const ok = await saveSpellMark({ studentId, grade, area: area.key, score });
  if (ok) {
    const text = (v: unknown) => String(v ?? "").slice(0, 300);
    const wrong = (Array.isArray(b.wrong) ? b.wrong : []).slice(0, area.marks).map((w: Record<string, unknown>) => ({ q: text(w?.q), a: text(w?.a), given: text(w?.given) }));
    const answered = Math.max(0, Math.min(area.marks, Math.round(Number(b.answered) || 0)));
    await logSpellAttempt({ studentId, grade, area: area.key, score, total: area.marks, answered, wrong, at: new Date().toISOString() });
  }
  return ok ? NextResponse.json({ ok: true }, { headers: noStore }) : NextResponse.json({ error: "Please join your class again" }, { status: 404 });
}
