import { NextResponse } from "next/server";
import { ADMIN_PIN, publishedDays, readDB } from "@/lib/store";

export async function GET(req: Request) {
  const u = new URL(req.url).searchParams;
  if (u.get("pin") !== ADMIN_PIN) return NextResponse.json({ error: "Wrong PIN" }, { status: 401 });
  const db = readDB();
  const cls = db.classes.find((c) => c.code === (u.get("code") || "").toUpperCase());
  if (!cls) return NextResponse.json({ error: "Class not found" }, { status: 404 });
  const days = publishedDays().slice(0, Number(u.get("days") || 14));
  const students = db.students
    .filter((s) => s.classCode === cls.code)
    .map((s) => ({ id: s.id, name: s.name, progress: db.progress[s.id] || {} }));
  return NextResponse.json({ class: cls, days, students });
}
