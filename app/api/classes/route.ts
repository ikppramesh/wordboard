import { NextResponse } from "next/server";
import { teacherAuthed } from "@/lib/session";
import { createClass, deleteClass, listClasses } from "@/lib/store";

export async function GET(req: Request) {
  if (!teacherAuthed(req)) return NextResponse.json({ error: "Wrong PIN" }, { status: 401 });
  return NextResponse.json({ classes: await listClasses() });
}

export async function POST(req: Request) {
  if (!teacherAuthed(req)) return NextResponse.json({ error: "Wrong PIN" }, { status: 401 });
  const { name } = await req.json().catch(() => ({ name: "" }));
  return NextResponse.json({ class: await createClass(String(name || "")) });
}

export async function DELETE(req: Request) {
  if (!teacherAuthed(req)) return NextResponse.json({ error: "Wrong PIN" }, { status: 401 });
  const code = String(new URL(req.url).searchParams.get("code") || "").toUpperCase();
  return (await deleteClass(code)) ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Class not found" }, { status: 404 });
}
