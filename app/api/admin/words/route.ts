import { NextResponse } from "next/server";
import { pinOk } from "@/lib/pin";
import { diffDays } from "@/lib/dates";
import { toLevel, type Level } from "@/lib/levels";
import type { Word } from "@/lib/types";
import { ADMIN_PIN, COURSE_DAYS, START_DATE, courseToday, dateForIndex, getWords, saveWords } from "@/lib/store";

export const dynamic = "force-dynamic";
const authed = (req: Request) => pinOk(req.headers.get("x-pin"), ADMIN_PIN);
const lockedUpTo = () => diffDays(courseToday(), START_DATE); // indexes <= this are published and read-only (for every level)
const levelOf = (url: string): Level => toLevel(new URL(url).searchParams.get("level"), 3);

export async function GET(req: Request) {
  if (!authed(req)) return NextResponse.json({ error: "Wrong PIN" }, { status: 401 });
  const level = levelOf(req.url);
  const words = (await getWords(level)).map((w, i) => ({ ...w, index: i, date: dateForIndex(i), locked: i <= lockedUpTo() }));
  return NextResponse.json({ words, level, startDate: START_DATE, courseDays: COURSE_DAYS });
}

function clean(b: Partial<Word>, level: Level): Word | string {
  const list = (v: unknown) => (Array.isArray(v) ? v : String(v || "").split(",")).map((s) => String(s).trim()).filter(Boolean);
  const w: Word = {
    word: String(b.word || "").trim().toLowerCase(),
    level,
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
  if (w.sentences.length < 2) return "Add two example sentences (one per line)";
  return w;
}

/** A word may appear only once in the whole course, at any level. */
async function takenElsewhere(word: string, except?: { level: Level; index: number }) {
  for (const lv of [1, 2, 3] as Level[]) {
    const list = await getWords(lv);
    if (list.some((x, i) => x.word === word && !(except && except.level === lv && except.index === i))) return true;
  }
  return false;
}

/** Add a new word at the end of this level's list. */
export async function POST(req: Request) {
  if (!authed(req)) return NextResponse.json({ error: "Wrong PIN" }, { status: 401 });
  const level = levelOf(req.url);
  const w = clean(await req.json(), level);
  if (typeof w === "string") return NextResponse.json({ error: w }, { status: 400 });
  const words = [...(await getWords(level))];
  if (words.length >= COURSE_DAYS) return NextResponse.json({ error: "All 366 days are full at this level" }, { status: 400 });
  if (await takenElsewhere(w.word)) return NextResponse.json({ error: "This word is already in the course (at some level)" }, { status: 400 });
  words.push(w);
  await saveWords(level, words);
  return NextResponse.json({ ok: true, date: dateForIndex(words.length - 1) });
}

/** Edit, move or remove an upcoming (not yet published) word at this level. */
export async function PUT(req: Request) {
  if (!authed(req)) return NextResponse.json({ error: "Wrong PIN" }, { status: 401 });
  const level = levelOf(req.url);
  const body = await req.json();
  const words = [...(await getWords(level))];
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
    const w = clean(body, level);
    if (typeof w === "string") return NextResponse.json({ error: w }, { status: 400 });
    if (await takenElsewhere(w.word, { level, index: i })) return NextResponse.json({ error: "This word is already in the course (at some level)" }, { status: 400 });
    words[i] = w;
  }
  await saveWords(level, words);
  return NextResponse.json({ ok: true });
}
