import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { teacherAuthed } from "@/lib/session";
import { isValidDate } from "@/lib/dates";
import { PLAYLISTS, type RadioItem } from "@/lib/radio";
import { getRadioItems, getRadioSuggestions, saveRadioItems, saveRadioSuggestions } from "@/lib/store";

export const dynamic = "force-dynamic";

function clean(b: Partial<RadioItem>): RadioItem | string {
  const it: RadioItem = {
    id: String(b.id || randomUUID()),
    date: String(b.date || ""),
    title: String(b.title || "").trim().slice(0, 140),
    topic: String(b.topic || "").trim().slice(0, 300),
    speaker: String(b.speaker || "").trim().slice(0, 100),
    language: String(b.language || "English").trim().slice(0, 30),
    playlist: String(b.playlist || ""),
    url: String(b.url || "").trim(),
  };
  if (!isValidDate(it.date)) return "Please choose a date";
  if (!it.title) return "Title is required";
  if (!(PLAYLISTS as readonly string[]).includes(it.playlist)) return "Choose a playlist";
  if (!/^https:\/\/[^\s]+$/.test(it.url)) return "Link must start with https:// (audio file, YouTube or other page)";
  return it;
}

/** Public: the uploaded programmes. Teacher: also the visitors' topic suggestions. */
export async function GET(req: Request) {
  const items = await getRadioItems();
  if (!teacherAuthed(req)) return NextResponse.json({ items });
  return NextResponse.json({ items, suggestions: await getRadioSuggestions() });
}

export async function POST(req: Request) {
  if (!teacherAuthed(req)) return NextResponse.json({ error: "Sign in at the Control Center" }, { status: 401 });
  const it = clean(await req.json().catch(() => ({})));
  if (typeof it === "string") return NextResponse.json({ error: it }, { status: 400 });
  const items = await getRadioItems();
  const i = items.findIndex((x) => x.id === it.id);
  if (i >= 0) items[i] = it; else items.push(it);
  await saveRadioItems(items);
  return NextResponse.json({ ok: true, item: it });
}

export async function DELETE(req: Request) {
  if (!teacherAuthed(req)) return NextResponse.json({ error: "Sign in at the Control Center" }, { status: 401 });
  const q = new URL(req.url).searchParams;
  const id = q.get("id");
  if (q.get("kind") === "suggestion") await saveRadioSuggestions((await getRadioSuggestions()).filter((x) => x.id !== id));
  else await saveRadioItems((await getRadioItems()).filter((x) => x.id !== id));
  return NextResponse.json({ ok: true });
}
