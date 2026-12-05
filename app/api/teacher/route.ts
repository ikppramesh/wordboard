import { pinOk } from "@/lib/pin";
import { NextResponse } from "next/server";
import { ADMIN_PIN, classDashboard } from "@/lib/store";

export async function GET(req: Request) {
  if (!pinOk(req.headers.get("x-pin"), ADMIN_PIN)) return NextResponse.json({ error: "Wrong PIN" }, { status: 401 });
  const u = new URL(req.url).searchParams;
  const dash = await classDashboard((u.get("code") || "").toUpperCase(), Math.min(60, Number(u.get("days") || 14)));
  return dash ? NextResponse.json(dash) : NextResponse.json({ error: "Class not found" }, { status: 404 });
}
