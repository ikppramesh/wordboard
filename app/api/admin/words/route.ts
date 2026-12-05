import { pinOk } from "@/lib/pin";
import { NextResponse } from "next/server";
import { diffDays, todayIST } from "@/lib/dates";
import type { Word } from "@/lib/types";
import { toLevel } from "@/lib/levels";
import { ADMIN_PIN, COURSE_DAYS, START_DATE, dateForIndex, getWords, saveWords } from "@/lib/store";

const authed = (req: Request) => pinOk(req.headers.get("x-pin"), ADMIN_PIN);
const lockedUpTo = () => diffDays(todayIST(), START_DATE); // indexes <= this are published and read-only

export async function GET(req: Request) {
  if (!authed(req)) return NextResponse.json({ error: "Wrong PIN" }, { status: 401 });
  const words = (await getWords()).map((w, i) => ({ ...w, index: i, date: dateForIndex(i), locked: i <= lockedUpTo() }));
  return NextResponse.json({ words, startDate: START_DATE, courseDays: COURSE_DAYS });
}

function clean(b: Partial<Word>): Word | string {
  const list = (v: unknown) => (Array.isArray(v) ? v : String(v || "").split(",")).map((s) => String(s).trim()).filter(Boolean);
  const w: Word = {
    word: String(b.word || "").trim().toLowerCase(),
    level: toLevel(b.level),
    ipa: String(b.ipa || "").trim(),
    easy: String(b.easy || "").trim(),
    pos: String(b.pos || "").trim(),
    meaning: String(b.meaning || "").trim(),
    telugu: String(b.telugu || "").trim(),
    teluguSay: String(b.teluguSay || "").trim(),
    synonyms: list(b.synonyms),
    antonyms: list(b.antonyms),
    sentences: list((b.sentences as unknown) instanceof Array ? b.sentences : String(b.sentences || "").split("\n")),
    emoji: String(b.emoji || "📘").trim(),
    tip: String(b.tip || "").trim(),
  };
  if (!w.word || !w.meaning) return "Word and meaning are required";
  if (!w.synonyms.length || !w.antonyms.length || !w.sentences.length) return "Add at least one synonym, antonym and sentence";
  return w;
}

/** Add a new word at the end of the course. */
export async function POST(req: Request) {
  if (!authed(req)) return NextResponse.json({ error: "Wrong PIN" }, { status: 401 });
  const w = clean(await req.json());
  if (typeof w === "string") return NextResponse.json({ error: w }, { status: 400 });
  const words = [...(await getWords())];
  if (words.length >= COURSE_DAYS) return NextResponse.json({ error: "All 366 days are full" }, { status: 400 });
  if (words.some((x) => x.word === w.word)) return NextResponse.json({ error: "This word is already in the course" }, { status: 400 });
  words.push(w);
  await saveWords(words);
  return NextResponse.json({ ok: true, date: dateForIndex(words.length - 1) });
}

/** Edit or move an upcoming (not yet published) word. */
export async function PUT(req: Request) {
  if (!authed(req)) return NextResponse.json({ error: "Wrong PIN" }, { status: 401 });
  const body = await req.json();
  const words = [...(await getWords())];
  const i = Number(body.index);
  if (!(i in words)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (i <= lockedUpTo()) return NextResponse.json({ error: "Published days cannot be changed" }, { status: 400 });
  if (body.move) {
    const j = i + (body.move === "up" ? -1 : 1);
    if (j <= lockedUpTo() || !(j in words)) return NextResponse.json({ error: "Cannot move there" }, { status: 400 });
    [words[i], words[j]] = [words[j], words[i]];
  } else if (body.remove) {
    words.splice(i, 1);
  } else {
    const w = clean(body);
    if (typeof w === "string") return NextResponse.json({ error: w }, { status: 400 });
    words[i] = w;
  }
  await saveWords(words);
  return NextResponse.json({ ok: true });
}
