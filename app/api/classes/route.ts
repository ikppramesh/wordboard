import { NextResponse } from "next/server";
import { ADMIN_PIN, createClass, listClasses } from "@/lib/store";

export async function GET(req: Request) {
  if (req.headers.get("x-pin") !== ADMIN_PIN) return NextResponse.json({ error: "Wrong PIN" }, { status: 401 });
  return NextResponse.json({ classes: await listClasses() });
}

export async function POST(req: Request) {
  const { pin, name } = await req.json();
  if (pin !== ADMIN_PIN) return NextResponse.json({ error: "Wrong PIN" }, { status: 401 });
  return NextResponse.json({ class: await createClass(String(name || "")) });
}
