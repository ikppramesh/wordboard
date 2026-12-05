import { pinOk } from "@/lib/pin";
import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { isValidDate } from "@/lib/dates";
import type { Activity } from "@/lib/activities";
import { ADMIN_PIN, getActivities, saveActivities } from "@/lib/store";

const authed = (req: Request) => pinOk(req.headers.get("x-pin"), ADMIN_PIN);

function clean(b: Partial<Activity>): Activity | string {
  const item: Activity = {
    id: String(b.id || randomUUID()),
    date: String(b.date || ""),
    title: String(b.title || "").trim().slice(0, 140),
    summary: String(b.summary || "").trim().slice(0, 400),
    link: String(b.link || "").trim(),
  };
  if (!isValidDate(item.date)) return "Please choose a date";
  if (!item.title) return "Title is required";
  if (!/^https:\/\/[^\s]+$/.test(item.link)) return "Link must start with https:// (Instagram, YouTube or any other page)";
  return item;
}

export async function GET() {
  return NextResponse.json({ items: await getActivities() });
}

export async function POST(req: Request) {
  if (!authed(req)) return NextResponse.json({ error: "Wrong PIN" }, { status: 401 });
  const item = clean(await req.json());
  if (typeof item === "string") return NextResponse.json({ error: item }, { status: 400 });
  const items = await getActivities();
  const i = items.findIndex((x) => x.id === item.id);
  if (i >= 0) items[i] = item; else items.push(item);
  await saveActivities(items);
  return NextResponse.json({ ok: true, item });
}

export async function DELETE(req: Request) {
  if (!authed(req)) return NextResponse.json({ error: "Wrong PIN" }, { status: 401 });
  const id = new URL(req.url).searchParams.get("id");
  const items = await getActivities();
  await saveActivities(items.filter((x) => x.id !== id));
  return NextResponse.json({ ok: true });
}
