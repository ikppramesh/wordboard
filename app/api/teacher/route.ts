import { teacherAuthed } from "@/lib/session";
import { NextResponse } from "next/server";
import { classDashboard, deleteStudent } from "@/lib/store";

export async function GET(req: Request) {
  if (!teacherAuthed(req)) return NextResponse.json({ error: "Wrong PIN" }, { status: 401 });
  const u = new URL(req.url).searchParams;
  const dash = await classDashboard((u.get("code") || "").toUpperCase(), Math.min(60, Number(u.get("days") || 14)));
  return dash ? NextResponse.json(dash) : NextResponse.json({ error: "Class not found" }, { status: 404 });
}

/** Delete one student. Only for someone signed in to the Control Center. */
export async function DELETE(req: Request) {
  if (!teacherAuthed(req)) return NextResponse.json({ error: "Sign in at the Control Center" }, { status: 401 });
  const id = new URL(req.url).searchParams.get("student") || "";
  return id && (await deleteStudent(id)) ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Student not found" }, { status: 404 });
}
