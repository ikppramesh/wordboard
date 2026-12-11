import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { limited } from "@/lib/rateLimit";
import { joinClass } from "@/lib/store";

export async function POST(req: Request) {
  // Generous: a whole school can share one internet address.
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (limited(`join|${createHash("sha256").update(ip).digest("hex").slice(0, 24)}`, 200)) return NextResponse.json({ error: "Too many tries. Wait a few minutes." }, { status: 429 });
  const { name, classCode } = await req.json().catch(() => ({}));
  const n = String(name || "").trim().slice(0, 40);
  const code = String(classCode || "").trim().toUpperCase();
  if (!n) return NextResponse.json({ error: "Please enter your name" }, { status: 400 });
  const s = await joinClass(n, code);
  if (!s) return NextResponse.json({ error: "Class code not found. Ask your teacher." }, { status: 404 });
  return NextResponse.json({ student: { id: s.id, name: s.name, classCode: s.classCode } });
}
