import { NextResponse } from "next/server";
import { isValidDate, todayIST } from "@/lib/dates";
import { readDB, writeDB } from "@/lib/store";

export async function POST(req: Request) {
  const { studentId, date, learned, quiz } = await req.json();
  if (!isValidDate(date) || date > todayIST()) return NextResponse.json({ error: "bad date" }, { status: 400 });
  const db = readDB();
  if (!db.students.some((s) => s.id === studentId)) return NextResponse.json({ error: "unknown student" }, { status: 404 });
  const mine = (db.progress[studentId] ||= {});
  const prev = mine[date] || { at: "" };
  mine[date] = {
    learned: prev.learned || Boolean(learned),
    quiz: typeof quiz === "number" ? Math.max(quiz, prev.quiz ?? 0) : prev.quiz,
    at: new Date().toISOString(),
  };
  writeDB(db);
  return NextResponse.json({ ok: true });
}
