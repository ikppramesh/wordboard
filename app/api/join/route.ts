import { NextResponse } from "next/server";
import { newId, readDB, writeDB } from "@/lib/store";

export async function POST(req: Request) {
  const { name, classCode } = await req.json();
  const n = String(name || "").trim().slice(0, 40);
  const code = String(classCode || "").trim().toUpperCase();
  if (!n) return NextResponse.json({ error: "Please enter your name" }, { status: 400 });
  const db = readDB();
  if (!db.classes.some((c) => c.code === code)) return NextResponse.json({ error: "Class code not found. Ask your teacher." }, { status: 404 });
  let s = db.students.find((x) => x.classCode === code && x.name.toLowerCase() === n.toLowerCase());
  if (!s) {
    s = { id: newId(10), name: n, classCode: code, joined: new Date().toISOString() };
    db.students.push(s);
    writeDB(db);
  }
  return NextResponse.json({ student: { id: s.id, name: s.name, classCode: s.classCode } });
}
