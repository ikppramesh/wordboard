import { NextResponse } from "next/server";
import { joinClass } from "@/lib/store";

export async function POST(req: Request) {
  const { name, classCode } = await req.json();
  const n = String(name || "").trim().slice(0, 40);
  const code = String(classCode || "").trim().toUpperCase();
  if (!n) return NextResponse.json({ error: "Please enter your name" }, { status: 400 });
  const s = await joinClass(n, code);
  if (!s) return NextResponse.json({ error: "Class code not found. Ask your teacher." }, { status: 404 });
  return NextResponse.json({ student: { id: s.id, name: s.name, classCode: s.classCode } });
}
