import { pinOk } from "@/lib/pin";
import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { isValidDate } from "@/lib/dates";
import type { NewsItem } from "@/lib/news";
import { ADMIN_PIN, getNews, saveNews } from "@/lib/store";

const authed = (req: Request) => pinOk(req.headers.get("x-pin"), ADMIN_PIN);

function clean(b: Partial<NewsItem>): NewsItem | string {
  const item: NewsItem = {
    id: String(b.id || randomUUID()),
    date: String(b.date || ""),
    emoji: String(b.emoji || "📰").slice(0, 8),
    kind: String(b.kind || "news"),
    title: String(b.title || "").trim().slice(0, 140),
    titleTe: String(b.titleTe || "").trim().slice(0, 140) || undefined,
    summary: String(b.summary || "").trim().slice(0, 2000),
    link: String(b.link || "").trim() || undefined,
    linkLabel: String(b.linkLabel || "").trim() || undefined,
  };
  if (!isValidDate(item.date)) return "Please choose a date";
  if (!item.title || !item.summary) return "Title and summary are required";
  if (item.link && !/^https:\/\//.test(item.link)) return "Link must start with https://";
  return item;
}

export async function GET() {
  return NextResponse.json({ items: await getNews() });
}

export async function POST(req: Request) {
  if (!authed(req)) return NextResponse.json({ error: "Wrong PIN" }, { status: 401 });
  const item = clean(await req.json());
  if (typeof item === "string") return NextResponse.json({ error: item }, { status: 400 });
  const items = await getNews();
  const i = items.findIndex((x) => x.id === item.id);
  if (i >= 0) items[i] = item; else items.push(item);
  await saveNews(items);
  return NextResponse.json({ ok: true, item });
}

export async function DELETE(req: Request) {
  if (!authed(req)) return NextResponse.json({ error: "Wrong PIN" }, { status: 401 });
  const id = new URL(req.url).searchParams.get("id");
  const items = await getNews();
  await saveNews(items.filter((x) => x.id !== id));
  return NextResponse.json({ ok: true });
}
