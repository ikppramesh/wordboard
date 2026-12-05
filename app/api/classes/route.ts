import { NextResponse } from "next/server";
import { ADMIN_PIN, newId, readDB, writeDB } from "@/lib/store";

export async function GET(req: Request) {
  if (new URL(req.url).searchParams.get("pin") !== ADMIN_PIN) return NextResponse.json({ error: "Wrong PIN" }, { status: 401 });
  const db = readDB();
  return NextResponse.json({ classes: db.classes.map((c) => ({ ...c, students: db.students.filter((s) => s.classCode === c.code).length })) });
}

export async function POST(req: Request) {
  const { pin, name } = await req.json();
  if (pin !== ADMIN_PIN) return NextResponse.json({ error: "Wrong PIN" }, { status: 401 });
  const db = readDB();
  const c = { code: newId(5), name: String(name || "My class").slice(0, 40), created: new Date().toISOString() };
  db.classes.push(c);
  writeDB(db);
  return NextResponse.json({ class: c });
}
