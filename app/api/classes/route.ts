import { NextResponse } from "next/server";
import { pinOk } from "@/lib/pin";
import { ADMIN_PIN, createClass, deleteClass, listClasses } from "@/lib/store";

export async function GET(req: Request) {
  if (!pinOk(req.headers.get("x-pin"), ADMIN_PIN)) return NextResponse.json({ error: "Wrong PIN" }, { status: 401 });
  return NextResponse.json({ classes: await listClasses() });
}

export async function POST(req: Request) {
  const { pin, name } = await req.json();
  if (!pinOk(pin, ADMIN_PIN)) return NextResponse.json({ error: "Wrong PIN" }, { status: 401 });
  return NextResponse.json({ class: await createClass(String(name || "")) });
}

export async function DELETE(req: Request) {
  if (!pinOk(req.headers.get("x-pin"), ADMIN_PIN)) return NextResponse.json({ error: "Wrong PIN" }, { status: 401 });
  const code = String(new URL(req.url).searchParams.get("code") || "").toUpperCase();
  return (await deleteClass(code)) ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Class not found" }, { status: 404 });
}
