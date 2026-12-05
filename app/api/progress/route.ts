import { NextResponse } from "next/server";
import { isValidDate, todayIST } from "@/lib/dates";
import { saveProgress } from "@/lib/store";

export async function POST(req: Request) {
  const { studentId, date, learned, quiz } = await req.json();
  if (!isValidDate(date) || date > todayIST()) return NextResponse.json({ error: "bad date" }, { status: 400 });
  const q = typeof quiz === "number" ? Math.max(0, Math.min(5, Math.round(quiz))) : undefined;
  const ok = await saveProgress(String(studentId), date, Boolean(learned), q);
  return ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "unknown student" }, { status: 404 });
}
