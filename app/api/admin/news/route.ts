import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { pinOk } from "@/lib/pin";
import { isValidDate } from "@/lib/dates";
import type { NewsItem } from "@/lib/news";
import { monthOf, type IssueIntro } from "@/lib/magazine";
import { ADMIN_PIN, getIssueIntros, getNews, saveIssueIntros, saveNews } from "@/lib/store";

export const dynamic = "force-dynamic";
const authed = (req: Request) => pinOk(req.headers.get("x-pin"), ADMIN_PIN);
const NO_STORE = { "Cache-Control": "no-store" };

function clean(b: Partial<NewsItem>): NewsItem | string {
  const item: NewsItem = {
    id: String(b.id || randomUUID()),
    date: String(b.date || ""),
    emoji: String(b.emoji || "📰").slice(0, 8),
    kind: String(b.kind || "article").slice(0, 20),
    section: String(b.section || "").trim().slice(0, 60) || undefined,
    title: String(b.title || "").trim().slice(0, 140),
    titleTe: String(b.titleTe || "").trim().slice(0, 140) || undefined,
    summary: String(b.summary || "").trim().slice(0, 2000),
    link: String(b.link || "").trim() || undefined,
    linkLabel: String(b.linkLabel || "").trim().slice(0, 40) || undefined,
    image: String(b.image || "").trim() || undefined,
    hidden: Boolean(b.hidden),
    pinned: Boolean(b.pinned),
  };
  if (!isValidDate(item.date)) return "Please choose a date";
  if (!item.title) return "Title is required";
  if (item.link && !/^https:\/\//.test(item.link)) return "Link must start with https://";
  if (item.image && !/^https:\/\//.test(item.image)) return "Picture link must start with https://";
  return item;
}

/** Everything the magazine shows that the manager edits. Public: the magazine page reads the same data. */
export async function GET() {
  return NextResponse.json({ items: await getNews(), intros: await getIssueIntros() }, { headers: NO_STORE });
}

/** Add or edit an item. */
export async function POST(req: Request) {
  if (!authed(req)) return NextResponse.json({ error: "Wrong PIN" }, { status: 401 });
  const item = clean(await req.json());
  if (typeof item === "string") return NextResponse.json({ error: item }, { status: 400 });
  const items = await getNews();
  // only one lead story per issue: pinning one un-pins the others in that month
  if (item.pinned) for (const x of items) if (x.id !== item.id && monthOf(x.date) === monthOf(item.date)) x.pinned = false;
  const i = items.findIndex((x) => x.id === item.id);
  if (i >= 0) items[i] = item; else items.push(item);
  await saveNews(items);
  return NextResponse.json({ ok: true, item });
}

/** Remove an item. */
export async function DELETE(req: Request) {
  if (!authed(req)) return NextResponse.json({ error: "Wrong PIN" }, { status: 401 });
  const id = new URL(req.url).searchParams.get("id");
  await saveNews((await getNews()).filter((x) => x.id !== id));
  return NextResponse.json({ ok: true });
}

/** Move an item up or down within its own issue (month). */
export async function PUT(req: Request) {
  if (!authed(req)) return NextResponse.json({ error: "Wrong PIN" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const items = await getNews();
  const i = items.findIndex((x) => x.id === body.id);
  if (i < 0) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const ym = monthOf(items[i].date);
  const same = items.map((x, idx) => ({ x, idx })).filter((o) => monthOf(o.x.date) === ym);
  const pos = same.findIndex((o) => o.idx === i);
  const other = same[pos + (body.move === "up" ? -1 : 1)];
  if (!other) return NextResponse.json({ ok: true }); // already at the edge
  [items[i], items[other.idx]] = [items[other.idx], items[i]];
  await saveNews(items);
  return NextResponse.json({ ok: true });
}

/** Save the cover headline and intro text of one month's issue. */
export async function PATCH(req: Request) {
  if (!authed(req)) return NextResponse.json({ error: "Wrong PIN" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  if (!/^\d{4}-\d{2}$/.test(String(body.month))) return NextResponse.json({ error: "Choose a month" }, { status: 400 });
  const all = await getIssueIntros();
  const intro: IssueIntro = { cover: String(body.cover || "").trim().slice(0, 140), intro: String(body.intro || "").trim().slice(0, 1200) };
  await saveIssueIntros({ ...all, [body.month]: intro });
  return NextResponse.json({ ok: true });
}
