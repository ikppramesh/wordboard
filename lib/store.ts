import "server-only";
import fs from "node:fs";
import path from "node:path";
import { randomInt } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import type { Activity } from "./activities";
import { openClassNumber } from "./classes";
import { SPELL_LOG_LIMIT, type SpellAttempt, type SpellMark } from "./spellbee";
import type { Review } from "./reviews";
import type { RadioItem, RadioSuggestion } from "./radio";
import { toLevel, type Level } from "./levels";
import type { NewsItem } from "./news";
import type { IssueIntro } from "./magazine";
import type { ClassRoom, DB, DayWord, DaySummary, ProgressEntry, Student, Word } from "./types";
import { addDays, diffDays } from "./dates";
import { courseDateAt } from "./course";
import { summarize, type DayCount, type PageRow, type Stats } from "./analytics";

/*
 * Storage:
 *  - With DATABASE_URL (Neon Postgres, e.g. on Vercel): everything is stored in the database.
 *    Tables are created and the 366 words are loaded from data/words.json automatically on first use.
 *  - Without it (local computer): data/words.json + data/db.json files.
 */

export const START_DATE = process.env.START_DATE || "2026-12-05";
// Server-side only. One shared teacher PIN; the analytics PIN falls back to it.
export const ADMIN_PIN = process.env.ADMIN_PIN || "1234";
export const ANALYTICS_PIN = process.env.ANALYTICS_PIN || ADMIN_PIN;
export const COURSE_DAYS = 366;

/** The date key of the course day live right now (the word changes at 6:00 AM IST). */
export const courseToday = (nowMs = Date.now()) => courseDateAt(nowMs, START_DATE);

const DATA = path.join(process.cwd(), "data");
const WORDS_FILE = path.join(DATA, "words.json");
const DB_FILE = path.join(DATA, "db.json");
const DB_URL = process.env.DATABASE_URL || process.env.POSTGRES_URL;
const sql = DB_URL ? neon(DB_URL) : null;

export const usingDatabase = Boolean(sql);

/* ---------------- database setup ---------------- */

let ready: Promise<void> | null = null;
function setup() {
  if (!sql) return Promise.resolve();
  ready ||= (async () => {
    await sql`CREATE TABLE IF NOT EXISTS words (idx INT PRIMARY KEY, data JSONB NOT NULL)`;
    await sql`CREATE TABLE IF NOT EXISTS classes (code TEXT PRIMARY KEY, name TEXT NOT NULL, created TIMESTAMPTZ NOT NULL DEFAULT now())`;
    await sql`CREATE TABLE IF NOT EXISTS students (id TEXT PRIMARY KEY, name TEXT NOT NULL, class_code TEXT NOT NULL REFERENCES classes(code), joined TIMESTAMPTZ NOT NULL DEFAULT now())`;
    await sql`CREATE TABLE IF NOT EXISTS progress (student_id TEXT NOT NULL REFERENCES students(id), day DATE NOT NULL, learned BOOLEAN NOT NULL DEFAULT false, quiz INT, at TIMESTAMPTZ NOT NULL DEFAULT now(), PRIMARY KEY (student_id, day))`;
    await sql`CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value JSONB NOT NULL)`;
    await sql`CREATE TABLE IF NOT EXISTS published (day DATE PRIMARY KEY, word TEXT NOT NULL)`;
    await sql`CREATE TABLE IF NOT EXISTS pageviews (day DATE NOT NULL, page TEXT NOT NULL, device TEXT NOT NULL, ref TEXT NOT NULL, n INT NOT NULL DEFAULT 0, PRIMARY KEY (day, page, device, ref))`;
    await sql`CREATE TABLE IF NOT EXISTS visitors (day DATE NOT NULL, vhash TEXT NOT NULL, PRIMARY KEY (day, vhash))`;
    await sql`CREATE TABLE IF NOT EXISTS chats (day DATE NOT NULL, kind TEXT NOT NULL, n INT NOT NULL DEFAULT 0, PRIMARY KEY (day, kind))`;
    await sql`CREATE TABLE IF NOT EXISTS reviews (id TEXT PRIMARY KEY, name TEXT NOT NULL, rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5), message TEXT NOT NULL, token_hash TEXT NOT NULL, created TIMESTAMPTZ NOT NULL DEFAULT now())`;
    await sql`ALTER TABLE reviews ADD COLUMN IF NOT EXISTS reply TEXT`;
    await sql`ALTER TABLE reviews ADD COLUMN IF NOT EXISTS reaction TEXT`;
    await sql`ALTER TABLE spell_marks ADD COLUMN IF NOT EXISTS gold INT`;
    await sql`ALTER TABLE spell_marks ADD COLUMN IF NOT EXISTS silver INT`;
    await sql`CREATE TABLE IF NOT EXISTS spell_marks (student_id TEXT NOT NULL, grade INT NOT NULL, area TEXT NOT NULL, score REAL NOT NULL, at TIMESTAMPTZ NOT NULL DEFAULT now(), PRIMARY KEY (student_id, grade, area))`;
    // Half marks (hint used): older tables stored whole numbers.
    const col = await sql`SELECT 1 FROM information_schema.columns WHERE table_name = 'spell_marks' AND column_name = 'score' AND data_type = 'integer'`;
    if (col.length) await sql`ALTER TABLE spell_marks ALTER COLUMN score TYPE REAL`;
    await sql`CREATE TABLE IF NOT EXISTS spell_attempts (student_id TEXT NOT NULL, grade INT NOT NULL, area TEXT NOT NULL, score REAL NOT NULL, total INT NOT NULL, answered INT NOT NULL, wrong JSONB NOT NULL, at TIMESTAMPTZ NOT NULL DEFAULT now())`;
    await sql`ALTER TABLE spell_attempts ADD COLUMN IF NOT EXISTS gold INT`;
    await sql`ALTER TABLE spell_attempts ADD COLUMN IF NOT EXISTS silver INT`;
    const [{ n }] = (await sql`SELECT count(*)::int AS n FROM words`) as { n: number }[];
    if (n === 0) await replaceWordsInDb(JSON.parse(fs.readFileSync(WORDS_FILE, "utf8")));
    await sql`CREATE TABLE IF NOT EXISTS word_levels (level INT NOT NULL, idx INT NOT NULL, data JSONB NOT NULL, PRIMARY KEY (level, idx))`;
    for (const lv of LEVEL_KEYS) {
      const [{ c }] = (await sql`SELECT count(*)::int AS c FROM word_levels WHERE level = ${lv}`) as { c: number }[];
      if (c > 0) continue;
      // Level 3 is the original list: take it from the old words table if it is there.
      const legacy = lv === 3 ? ((await sql`SELECT data FROM words ORDER BY idx`) as { data: Word }[]).map((r) => r.data) : [];
      await replaceLevelInDb(lv, legacy.length ? legacy : JSON.parse(fs.readFileSync(WORD_FILES[lv], "utf8")));
    }
  })().catch((e) => {
    ready = null;
    throw e;
  });
  return ready;
}

async function replaceLevelInDb(level: Level, words: Word[]) {
  await sql!.transaction([
    sql!`DELETE FROM word_levels WHERE level = ${level}`,
    sql!`INSERT INTO word_levels (level, idx, data) SELECT ${level}, (x->>'i')::int, x->'w' FROM jsonb_array_elements(${JSON.stringify(words.map((w, i) => ({ i, w })))}::jsonb) x`,
  ]);
}

async function replaceWordsInDb(words: Word[]) {
  await sql!.transaction([
    sql!`DELETE FROM words`,
    sql!`INSERT INTO words (idx, data) SELECT (x->>'i')::int, x->'w' FROM jsonb_array_elements(${JSON.stringify(words.map((w, i) => ({ i, w })))}::jsonb) x`,
  ]);
}

/* ---------------- local file helpers ---------------- */

function readFileDB(): DB {
  if (!fs.existsSync(DB_FILE)) return { classes: [], students: [], progress: {}, published: {} };
  return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
}
function writeFileDB(db: DB) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 1));
}

/* ---------------- words ---------------- */

const WORD_FILES: Record<Level, string> = { 1: path.join(DATA, "words-l1.json"), 2: path.join(DATA, "words-l2.json"), 3: WORDS_FILE };
const LEVEL_KEYS: Level[] = [1, 2, 3];
const wordsCache: Partial<Record<Level, { at: number; words: Word[] }>> = {};

/** The word list for one level. Day N of the course is index N-1 in each level's list. */
export async function getWords(level: Level = 3): Promise<Word[]> {
  if (!sql) return (JSON.parse(fs.readFileSync(WORD_FILES[level], "utf8")) as Word[]).map((w) => ({ ...w, level }));
  const c = wordsCache[level];
  if (c && Date.now() - c.at < 30_000) return c.words;
  await setup();
  const rows = (await sql`SELECT data FROM word_levels WHERE level = ${level} ORDER BY idx`) as { data: Word }[];
  const words = rows.map((r) => ({ ...r.data, level }));
  wordsCache[level] = { at: Date.now(), words };
  return words;
}

export async function saveWords(level: Level, words: Word[]) {
  delete wordsCache[level];
  if (!sql) return fs.writeFileSync(WORD_FILES[level], JSON.stringify(words, null, 1));
  await setup();
  await replaceLevelInDb(level, words);
}

export function dateForIndex(i: number) {
  return addDays(START_DATE, i);
}

/** The word for a calendar date at one level, or null if outside the course / not yet written. */
export async function wordForDate(date: string, level: Level = 3): Promise<DayWord | null> {
  const i = diffDays(date, START_DATE);
  if (i < 0 || i >= COURSE_DAYS) return null;
  const w = (await getWords(level))[i];
  return w ? { ...w, level, date, day: i + 1 } : null;
}

/** All three words of one day (L1, L2, L3). */
export async function wordsForDate(date: string): Promise<Record<Level, DayWord | null>> {
  const [l1, l2, l3] = await Promise.all([wordForDate(date, 1), wordForDate(date, 2), wordForDate(date, 3)]);
  return { 1: l1, 2: l2, 3: l3 };
}

/** All days from the start up to today (never future), newest first, with each day's three words. */
export async function publishedDays(): Promise<DaySummary[]> {
  const [l1, l2, l3] = await Promise.all([getWords(1), getWords(2), getWords(3)]);
  const last = Math.min(diffDays(courseToday(), START_DATE), l3.length - 1, COURSE_DAYS - 1);
  const out: DaySummary[] = [];
  for (let i = last; i >= 0; i--) {
    const pick = (w?: Word) => (w ? { word: w.word, meaning: w.meaning } : undefined);
    const words: DaySummary["words"] = {};
    if (pick(l1[i])) words[1] = pick(l1[i]);
    if (pick(l2[i])) words[2] = pick(l2[i]);
    if (pick(l3[i])) words[3] = pick(l3[i]);
    out.push({ date: dateForIndex(i), day: i + 1, word: l3[i]?.word ?? "", meaning: l3[i]?.meaning ?? "", words });
  }
  return out;
}

/** Records today's word as published (called by the daily schedule and on page view). */
export async function publishToday() {
  const today = courseToday();
  const w = await wordForDate(today);
  if (!w) return null;
  if (sql) {
    await setup();
    await sql`INSERT INTO published (day, word) VALUES (${today}, ${w.word}) ON CONFLICT (day) DO NOTHING`;
  } else {
    const db = readFileDB();
    if (!db.published[today]) {
      db.published[today] = w.word;
      writeFileDB(db);
    }
  }
  return w;
}

/* ---------------- classes & students ---------------- */

export function newId(len = 6) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < len; i++) s += chars[randomInt(chars.length)];
  return s;
}

export async function listClasses(): Promise<(ClassRoom & { students: number })[]> {
  if (sql) {
    await setup();
    const rows = (await sql`SELECT c.code, c.name, c.created, count(s.id)::int AS students FROM classes c LEFT JOIN students s ON s.class_code = c.code GROUP BY c.code ORDER BY c.created`) as (ClassRoom & { students: number })[];
    return rows;
  }
  const db = readFileDB();
  return db.classes.map((c) => ({ ...c, students: db.students.filter((s) => s.classCode === c.code).length }));
}

export async function createClass(name: string): Promise<ClassRoom> {
  const c = { code: newId(5), name: name.slice(0, 40) || "My class", created: new Date().toISOString() };
  if (sql) {
    await setup();
    await sql`INSERT INTO classes (code, name) VALUES (${c.code}, ${c.name})`;
  } else {
    const db = readFileDB();
    db.classes.push(c);
    writeFileDB(db);
  }
  return c;
}

/** Deletes a class together with its students and their progress. */
export async function deleteClass(code: string): Promise<boolean> {
  if (sql) {
    await setup();
    const found = await sql`SELECT 1 FROM classes WHERE code = ${code}`;
    if (!found.length) return false;
    await sql.transaction([
      sql`DELETE FROM spell_attempts WHERE student_id IN (SELECT id FROM students WHERE class_code = ${code})`,
      sql`DELETE FROM spell_marks WHERE student_id IN (SELECT id FROM students WHERE class_code = ${code})`,
      sql`DELETE FROM progress WHERE student_id IN (SELECT id FROM students WHERE class_code = ${code})`,
      sql`DELETE FROM students WHERE class_code = ${code}`,
      sql`DELETE FROM classes WHERE code = ${code}`,
    ]);
    return true;
  }
  const db = readFileDB();
  if (!db.classes.some((c) => c.code === code)) return false;
  for (const s of db.students.filter((x) => x.classCode === code)) delete db.progress[s.id];
  db.students = db.students.filter((x) => x.classCode !== code);
  db.classes = db.classes.filter((c) => c.code !== code);
  writeFileDB(db);
  return true;
}

/** Joins a class by name; the same name in the same class gets the same record back (e.g. a new phone). */
/** Removes one student with their learned words, quiz scores and Spell Bee marks. */
export async function deleteStudent(id: string): Promise<boolean> {
  if (sql) {
    await setup();
    const found = await sql`SELECT 1 FROM students WHERE id = ${id}`;
    if (!found.length) return false;
    await sql.transaction([
      sql`DELETE FROM spell_attempts WHERE student_id = ${id}`,
      sql`DELETE FROM spell_marks WHERE student_id = ${id}`,
      sql`DELETE FROM progress WHERE student_id = ${id}`,
      sql`DELETE FROM students WHERE id = ${id}`,
    ]);
    return true;
  }
  const db = readFileDB();
  if (!db.students.some((s) => s.id === id)) return false;
  db.students = db.students.filter((s) => s.id !== id);
  delete db.progress[id];
  writeFileDB(db);
  const log = readAttempts();
  if (log.length) fs.writeFileSync(ATTEMPT_FILE, JSON.stringify(log.filter((a) => a.studentId !== id), null, 1));
  const marks = readSpellFile();
  if (marks.length) fs.writeFileSync(SPELL_FILE, JSON.stringify(marks.filter((m) => m.studentId !== id), null, 1));
  return true;
}

export async function joinClass(name: string, code: string): Promise<Student | null> {
  const open = openClassNumber(code); // the open classes are created the first time someone joins
  if (sql) {
    await setup();
    if (open) await sql`INSERT INTO classes (code, name) VALUES (${code}, ${`Class ${open}`}) ON CONFLICT (code) DO NOTHING`;
    const cls = await sql`SELECT 1 FROM classes WHERE code = ${code}`;
    if (!cls.length) return null;
    const found = (await sql`SELECT id, name, class_code AS "classCode", joined FROM students WHERE class_code = ${code} AND lower(name) = lower(${name})`) as Student[];
    if (found.length) return found[0];
    const s = { id: newId(22), name, classCode: code, joined: new Date().toISOString() };
    await sql`INSERT INTO students (id, name, class_code) VALUES (${s.id}, ${s.name}, ${s.classCode})`;
    return s;
  }
  const db = readFileDB();
  if (open && !db.classes.some((c) => c.code === code)) db.classes.push({ code, name: `Class ${open}`, created: new Date().toISOString() });
  if (!db.classes.some((c) => c.code === code)) return null;
  let s = db.students.find((x) => x.classCode === code && x.name.toLowerCase() === name.toLowerCase());
  if (!s) {
    s = { id: newId(22), name, classCode: code, joined: new Date().toISOString() };
    db.students.push(s);
    writeFileDB(db);
  }
  return s;
}

export async function saveProgress(studentId: string, date: string, learned: boolean, quiz?: number): Promise<boolean> {
  if (sql) {
    await setup();
    const ok = await sql`SELECT 1 FROM students WHERE id = ${studentId}`;
    if (!ok.length) return false;
    await sql`INSERT INTO progress (student_id, day, learned, quiz) VALUES (${studentId}, ${date}, ${learned}, ${quiz ?? null})
      ON CONFLICT (student_id, day) DO UPDATE SET learned = progress.learned OR EXCLUDED.learned,
        quiz = GREATEST(progress.quiz, EXCLUDED.quiz), at = now()`;
    return true;
  }
  const db = readFileDB();
  if (!db.students.some((s) => s.id === studentId)) return false;
  const mine = (db.progress[studentId] ||= {});
  const prev = mine[date] || { at: "" };
  mine[date] = { learned: prev.learned || learned, quiz: quiz !== undefined ? Math.max(quiz, prev.quiz ?? 0) : prev.quiz, at: new Date().toISOString() };
  writeFileDB(db);
  return true;
}

export async function classDashboard(code: string, dayCount: number) {
  const days = (await publishedDays()).slice(0, dayCount);
  if (sql) {
    await setup();
    const cls = (await sql`SELECT code, name, created FROM classes WHERE code = ${code}`) as ClassRoom[];
    if (!cls.length) return null;
    const studs = (await sql`SELECT id, name FROM students WHERE class_code = ${code} ORDER BY lower(name)`) as { id: string; name: string }[];
    const rows = (await sql`SELECT p.student_id, to_char(p.day, 'YYYY-MM-DD') AS day, p.learned, p.quiz, p.at FROM progress p JOIN students s ON s.id = p.student_id WHERE s.class_code = ${code} AND p.day >= ${days.at(-1)?.date ?? courseToday()}`) as { student_id: string; day: string; learned: boolean; quiz: number | null; at: string }[];
    const students = studs.map((s) => ({
      ...s,
      progress: Object.fromEntries(rows.filter((r) => r.student_id === s.id).map((r) => [r.day, { learned: r.learned, quiz: r.quiz ?? undefined, at: String(r.at) } as ProgressEntry])),
    }));
    return { class: cls[0], days, students, spell: await spellMarks(studs.map((s) => s.id)), log: await spellAttempts(studs.map((s) => s.id)) };
  }
  const db = readFileDB();
  const cls = db.classes.find((c) => c.code === code);
  if (!cls) return null;
  const students = db.students.filter((s) => s.classCode === code).map((s) => ({ id: s.id, name: s.name, progress: db.progress[s.id] || {} }));
  return { class: cls, days, students, spell: await spellMarks(students.map((s) => s.id)), log: await spellAttempts(students.map((s) => s.id)) };
}

/* ---------------- spell bee marks (best score per student, class book and area) ---------------- */

const SPELL_FILE = path.join(DATA, "spellmarks.json");
const readSpellFile = (): SpellMark[] => (fs.existsSync(SPELL_FILE) ? JSON.parse(fs.readFileSync(SPELL_FILE, "utf8")) : []);

/** Keeps the best score. False if the student does not exist. */
export async function saveSpellMark(m: SpellMark): Promise<boolean> {
  if (sql) {
    await setup();
    const s = await sql`SELECT 1 FROM students WHERE id = ${m.studentId}`;
    if (!s.length) return false;
    await sql`INSERT INTO spell_marks (student_id, grade, area, score, gold, silver) VALUES (${m.studentId}, ${m.grade}, ${m.area}, ${m.score}, ${m.gold ?? Math.floor(m.score)}, ${m.silver ?? 0})
      ON CONFLICT (student_id, grade, area) DO UPDATE SET
        gold = CASE WHEN EXCLUDED.score > spell_marks.score THEN EXCLUDED.gold ELSE spell_marks.gold END,
        silver = CASE WHEN EXCLUDED.score > spell_marks.score THEN EXCLUDED.silver ELSE spell_marks.silver END,
        score = GREATEST(spell_marks.score, EXCLUDED.score), at = now()`;
    return true;
  }
  if (!readFileDB().students.some((s) => s.id === m.studentId)) return false;
  const all = readSpellFile();
  const old = all.find((x) => x.studentId === m.studentId && x.grade === m.grade && x.area === m.area);
  if (old) { if (m.score > old.score) Object.assign(old, m); }
  else all.push(m);
  fs.writeFileSync(SPELL_FILE, JSON.stringify(all, null, 1));
  return true;
}

export async function spellMarks(studentIds: string[]): Promise<SpellMark[]> {
  if (!studentIds.length) return [];
  if (sql) {
    await setup();
    return (await sql`SELECT student_id AS "studentId", grade, area, score, gold, silver FROM spell_marks WHERE student_id = ANY(${studentIds})`) as SpellMark[];
  }
  return readSpellFile().filter((m) => studentIds.includes(m.studentId));
}

/** Every student's marks for one week's test, best first; students who skipped it are listed at the end. */
export type WeeklyRow = { id: string; name: string; className: string; gold: number; silver: number; took: boolean };

export async function weeklyBoard(week: string): Promise<{ rows: WeeklyRow[]; weeks: string[] }> {
  let rows: WeeklyRow[], weeks: string[];
  if (sql) {
    await setup();
    rows = (await sql`SELECT s.id, s.name, c.name AS "className", COALESCE(m.gold, FLOOR(m.score)::int, 0) AS gold, COALESCE(m.silver, CASE WHEN m.score::numeric % 1 > 0 THEN 1 ELSE 0 END, 0) AS silver, (m.student_id IS NOT NULL) AS took
      FROM students s JOIN classes c ON c.code = s.class_code
      LEFT JOIN spell_marks m ON m.student_id = s.id AND m.grade = 0 AND m.area = ${week}`) as WeeklyRow[];
    weeks = ((await sql`SELECT DISTINCT area FROM spell_marks WHERE grade = 0 ORDER BY area DESC`) as { area: string }[]).map((r) => r.area);
  } else {
    const db = readFileDB();
    const marks = readSpellFile().filter((m) => m.grade === 0);
    rows = db.students.map((s) => {
      const m = marks.find((x) => x.studentId === s.id && x.area === week);
      return { id: s.id, name: s.name, className: db.classes.find((c) => c.code === s.classCode)?.name ?? s.classCode, gold: m ? (m.gold ?? Math.floor(m.score)) : 0, silver: m ? (m.silver ?? (m.score % 1 ? 1 : 0)) : 0, took: !!m };
    });
    weeks = [...new Set(marks.map((m) => m.area))].sort().reverse();
  }
  rows.sort((a, b) => Number(b.took) - Number(a.took) || b.gold + b.silver / 2 - (a.gold + a.silver / 2) || a.name.localeCompare(b.name));
  return { rows, weeks };
}

/* every test taken, newest first */

const ATTEMPT_FILE = path.join(DATA, "spellattempts.json");
const readAttempts = (): SpellAttempt[] => (fs.existsSync(ATTEMPT_FILE) ? JSON.parse(fs.readFileSync(ATTEMPT_FILE, "utf8")) : []);

/** Call after saveSpellMark has confirmed that the student exists. */
export async function logSpellAttempt(a: SpellAttempt) {
  if (sql) {
    await setup();
    await sql`INSERT INTO spell_attempts (student_id, grade, area, score, total, answered, wrong, at, gold, silver) VALUES (${a.studentId}, ${a.grade}, ${a.area}, ${a.score}, ${a.total}, ${a.answered}, ${JSON.stringify(a.wrong)}::jsonb, ${a.at}, ${a.gold ?? Math.floor(a.score)}, ${a.silver ?? 0})`;
    return;
  }
  fs.writeFileSync(ATTEMPT_FILE, JSON.stringify([...readAttempts(), a], null, 1));
}

export async function spellAttempts(studentIds: string[], limit = SPELL_LOG_LIMIT): Promise<SpellAttempt[]> {
  if (!studentIds.length) return [];
  if (sql) {
    await setup();
    const rows = (await sql`SELECT student_id AS "studentId", grade, area, score, total, answered, wrong, at, gold, silver FROM spell_attempts WHERE student_id = ANY(${studentIds}) ORDER BY at DESC LIMIT ${limit}`) as (Omit<SpellAttempt, "at"> & { at: string | Date })[];
    return rows.map((r) => ({ ...r, at: new Date(r.at).toISOString() }));
  }
  return readAttempts().filter((a) => studentIds.includes(a.studentId)).reverse().slice(0, limit);
}

/* ---------------- newsletter / పత్రిక ---------------- */

const NEWS_FILE = path.join(DATA, "newsletter.json");
const seedNews = (): NewsItem[] => JSON.parse(fs.readFileSync(NEWS_FILE, "utf8"));

/** Magazine items in their stored order (the manager reorders them within each issue). */
export async function getNews(): Promise<NewsItem[]> {
  if (sql) {
    await setup();
    const rows = (await sql`SELECT value FROM settings WHERE key = 'newsletter'`) as { value: NewsItem[] }[];
    return rows.length ? rows[0].value : seedNews();
  }
  return seedNews();
}

/* Cover headline and intro text for each month's issue, keyed by "YYYY-MM". */
const INTROS_FILE = path.join(DATA, "magazine-intros.json");

export async function getIssueIntros(): Promise<Record<string, IssueIntro>> {
  if (sql) {
    await setup();
    const rows = (await sql`SELECT value FROM settings WHERE key = 'magazine_intros'`) as { value: Record<string, IssueIntro> }[];
    return rows.length ? rows[0].value : {};
  }
  return fs.existsSync(INTROS_FILE) ? JSON.parse(fs.readFileSync(INTROS_FILE, "utf8")) : {};
}

export async function saveIssueIntros(v: Record<string, IssueIntro>) {
  if (!sql) return fs.writeFileSync(INTROS_FILE, JSON.stringify(v, null, 1));
  await setup();
  await sql`INSERT INTO settings (key, value) VALUES ('magazine_intros', ${JSON.stringify(v)}::jsonb)
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`;
}

/** The days of a month (up to today), each with its three words. */
export async function wordsInMonth(ym: string): Promise<{ date: string; day: number; words: Record<Level, DayWord | null> }[]> {
  const today = courseToday();
  const [l1, l2, l3] = await Promise.all([getWords(1), getWords(2), getWords(3)]);
  const out: { date: string; day: number; words: Record<Level, DayWord | null> }[] = [];
  l3.forEach((_, i) => {
    const date = addDays(START_DATE, i);
    if (!date.startsWith(ym) || date > today) return;
    const at = (list: Word[], lv: Level): DayWord | null => (list[i] ? { ...list[i], level: lv, date, day: i + 1 } : null);
    out.push({ date, day: i + 1, words: { 1: at(l1, 1), 2: at(l2, 2), 3: at(l3, 3) } });
  });
  return out;
}

export async function saveNews(items: NewsItem[]) {
  if (!sql) return fs.writeFileSync(NEWS_FILE, JSON.stringify(items, null, 1));
  await setup();
  await sql`INSERT INTO settings (key, value) VALUES ('newsletter', ${JSON.stringify(items)}::jsonb)
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`;
}

/* ---------------- children activities ---------------- */

const ACTIVITIES_FILE = path.join(DATA, "activities.json");
const seedActivities = (): Activity[] => JSON.parse(fs.readFileSync(ACTIVITIES_FILE, "utf8"));

export async function getActivities(): Promise<Activity[]> {
  let items: Activity[];
  if (sql) {
    await setup();
    const rows = (await sql`SELECT value FROM settings WHERE key = 'activities'`) as { value: Activity[] }[];
    items = rows.length ? rows[0].value : seedActivities();
  } else items = seedActivities();
  return [...items].sort((a, b) => b.date.localeCompare(a.date));
}

export async function saveActivities(items: Activity[]) {
  if (!sql) return fs.writeFileSync(ACTIVITIES_FILE, JSON.stringify(items, null, 1));
  await setup();
  await sql`INSERT INTO settings (key, value) VALUES ('activities', ${JSON.stringify(items)}::jsonb)
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`;
}

/* ---------------- visitor reviews ---------------- */

const REVIEWS_FILE = path.join(DATA, "reviews.json");
type ReviewRow = Review & { tokenHash: string };
const readReviewsFile = (): ReviewRow[] => (fs.existsSync(REVIEWS_FILE) ? JSON.parse(fs.readFileSync(REVIEWS_FILE, "utf8")) : []);

/** Public reviews, newest first (the delete-token hash is never returned). */
export async function getReviews(limit = 100): Promise<Review[]> {
  if (sql) {
    await setup();
    const rows = (await sql`SELECT id, name, rating, message, created, reply, reaction FROM reviews ORDER BY created DESC LIMIT ${limit}`) as { id: string; name: string; rating: number; message: string; created: string | Date; reply: string | null; reaction: string | null }[];
    return rows.map((r) => ({ id: r.id, name: r.name, rating: r.rating, message: r.message, created: new Date(r.created).toISOString(), reply: r.reply ?? undefined, reaction: r.reaction ?? undefined }));
  }
  return readReviewsFile()
    .sort((a, b) => b.created.localeCompare(a.created))
    .slice(0, limit)
    .map(({ tokenHash: _t, ...r }) => r);
}

export async function addReview(r: Review, tokenHash: string) {
  if (sql) {
    await setup();
    await sql`INSERT INTO reviews (id, name, rating, message, token_hash, created) VALUES (${r.id}, ${r.name}, ${r.rating}, ${r.message}, ${tokenHash}, ${r.created})`;
    return;
  }
  const all = readReviewsFile();
  all.push({ ...r, tokenHash });
  fs.writeFileSync(REVIEWS_FILE, JSON.stringify(all, null, 1));
}

/** Adds, changes or (with an empty text) removes the author's reply. */
export async function replyReview(id: string, reply: string): Promise<boolean> {
  if (sql) {
    await setup();
    const rows = await sql`UPDATE reviews SET reply = ${reply || null} WHERE id = ${id} RETURNING id`;
    return rows.length > 0;
  }
  const all = readReviewsFile();
  const r = all.find((x) => x.id === id);
  if (!r) return false;
  r.reply = reply || undefined;
  fs.writeFileSync(REVIEWS_FILE, JSON.stringify(all, null, 1));
  return true;
}

/** Sets (or with an empty value clears) the author's reaction to a review. */
export async function reactReview(id: string, reaction: string): Promise<boolean> {
  if (sql) {
    await setup();
    const rows = await sql`UPDATE reviews SET reaction = ${reaction || null} WHERE id = ${id} RETURNING id`;
    return rows.length > 0;
  }
  const all = readReviewsFile();
  const r = all.find((x) => x.id === id);
  if (!r) return false;
  r.reaction = reaction || undefined;
  fs.writeFileSync(REVIEWS_FILE, JSON.stringify(all, null, 1));
  return true;
}

/** Deletes a review. With tokenHash, only if it matches (the reviewer's own); without it (teacher), always. */
export async function deleteReview(id: string, tokenHash?: string): Promise<boolean> {
  if (sql) {
    await setup();
    const rows = tokenHash
      ? await sql`DELETE FROM reviews WHERE id = ${id} AND token_hash = ${tokenHash} RETURNING id`
      : await sql`DELETE FROM reviews WHERE id = ${id} RETURNING id`;
    return rows.length > 0;
  }
  const all = readReviewsFile();
  const keep = all.filter((x) => !(x.id === id && (!tokenHash || x.tokenHash === tokenHash)));
  if (keep.length === all.length) return false;
  fs.writeFileSync(REVIEWS_FILE, JSON.stringify(keep, null, 1));
  return true;
}

/* ---------------- analytics (page views and unique visitors per day) ---------------- */

const ANALYTICS_FILE = path.join(DATA, "analytics.json");
type AnalyticsFile = { views: Record<string, number>; visitors: Record<string, string[]>; chats?: Record<string, number> };
const readAnalytics = (): AnalyticsFile => (fs.existsSync(ANALYTICS_FILE) ? JSON.parse(fs.readFileSync(ANALYTICS_FILE, "utf8")) : { views: {}, visitors: {} });

/** Counts one page view, and the visitor for that day (vhash = hashed random id, never the raw id). */
export async function recordView(day: string, page: string, device: string, ref: string, vhash: string) {
  if (sql) {
    await setup();
    await sql`INSERT INTO pageviews (day, page, device, ref, n) VALUES (${day}::date, ${page}, ${device}, ${ref}, 1)
      ON CONFLICT (day, page, device, ref) DO UPDATE SET n = pageviews.n + 1`;
    await sql`INSERT INTO visitors (day, vhash) VALUES (${day}::date, ${vhash}) ON CONFLICT DO NOTHING`;
    return;
  }
  const a = readAnalytics();
  const key = [day, page, device, ref].join("|");
  a.views[key] = (a.views[key] ?? 0) + 1;
  const seen = (a.visitors[day] ??= []);
  if (!seen.includes(vhash)) seen.push(vhash);
  fs.writeFileSync(ANALYTICS_FILE, JSON.stringify(a));
}

async function analyticsRows(): Promise<PageRow[]> {
  if (sql) {
    await setup();
    return (await sql`SELECT to_char(day, 'YYYY-MM-DD') AS day, page, device, ref, n FROM pageviews`) as PageRow[];
  }
  return Object.entries(readAnalytics().views).map(([k, n]) => {
    const [day, page, device, ref] = k.split("|");
    return { day, page, device, ref, n };
  });
}

/** Distinct visitors since a day (or ever, if no day is given). */
export async function uniqueVisitors(since?: string): Promise<number> {
  if (sql) {
    await setup();
    const rows = since
      ? ((await sql`SELECT count(DISTINCT vhash)::int AS n FROM visitors WHERE day >= ${since}::date`) as { n: number }[])
      : ((await sql`SELECT count(DISTINCT vhash)::int AS n FROM visitors`) as { n: number }[]);
    return rows[0].n;
  }
  const all = new Set<string>();
  for (const [day, hashes] of Object.entries(readAnalytics().visitors)) if (!since || day >= since) hashes.forEach((h) => all.add(h));
  return all.size;
}

async function dailyVisitors(since: string): Promise<DayCount[]> {
  if (sql) {
    await setup();
    return (await sql`SELECT to_char(day, 'YYYY-MM-DD') AS day, count(*)::int AS n FROM visitors WHERE day >= ${since}::date GROUP BY day`) as DayCount[];
  }
  return Object.entries(readAnalytics().visitors).filter(([day]) => day >= since).map(([day, h]) => ({ day, n: h.length }));
}

/** Quiz attempts: one per student per day (the best score is kept). */
async function quizAttempts(): Promise<number> {
  if (sql) {
    await setup();
    const rows = (await sql`SELECT count(*)::int AS n FROM progress WHERE quiz IS NOT NULL`) as { n: number }[];
    return rows[0].n;
  }
  const db = readFileDB();
  return Object.values(db.progress).reduce((s, days) => s + Object.values(days).filter((e) => e.quiz !== undefined).length, 0);
}

/** Everything the admin analytics dashboard shows. */
export async function getAnalyticsStats(): Promise<Stats> {
  const today = courseToday();
  const since7 = addDays(today, -6);
  const since30 = addDays(today, -29);
  const [rows, daily, visitors, todayN, week, month, quizzes] = await Promise.all([
    analyticsRows(),
    dailyVisitors(since30),
    uniqueVisitors(),
    uniqueVisitors(today),
    uniqueVisitors(since7),
    uniqueVisitors(since30),
    quizAttempts(),
  ]);
  return summarize(rows, daily, { visitors, today: todayN, week, month }, quizzes, today, await chatTotals());
}

/** Counts one helper question: "answered" or "refused". Only the count is kept. */
export async function recordChat(day: string, kind: "answered" | "refused") {
  if (sql) {
    await setup();
    await sql`INSERT INTO chats (day, kind, n) VALUES (${day}::date, ${kind}, 1) ON CONFLICT (day, kind) DO UPDATE SET n = chats.n + 1`;
    return;
  }
  const a = readAnalytics();
  const key = `${day}|${kind}`;
  a.chats = { ...(a.chats ?? {}), [key]: (a.chats?.[key] ?? 0) + 1 };
  fs.writeFileSync(ANALYTICS_FILE, JSON.stringify(a));
}

async function chatTotals(): Promise<{ answered: number; refused: number }> {
  if (sql) {
    await setup();
    const rows = (await sql`SELECT kind, sum(n)::int AS n FROM chats GROUP BY kind`) as { kind: string; n: number }[];
    return { answered: rows.find((r) => r.kind === "answered")?.n ?? 0, refused: rows.find((r) => r.kind === "refused")?.n ?? 0 };
  }
  const totals = { answered: 0, refused: 0 };
  for (const [k, n] of Object.entries(readAnalytics().chats ?? {})) totals[k.endsWith("|answered") ? "answered" : "refused"] += n;
  return totals;
}


/* leaderboard a student may see: only the classmates of the student asking (no ids) */
export type ClassBoardRow = { name: string; gold: number; silver: number; me: boolean };

export async function classBoard(studentId: string, kind: "spell" | "weekly", week: string): Promise<{ className: string; rows: ClassBoardRow[] } | null> {
  let className = "", list: { id: string; name: string; gold: number; silver: number }[] = [];
  if (sql) {
    await setup();
    const me = (await sql`SELECT s.class_code AS code, c.name FROM students s JOIN classes c ON c.code = s.class_code WHERE s.id = ${studentId}`) as { code: string; name: string }[];
    if (!me.length) return null;
    className = me[0].name;
    list = (kind === "weekly"
      ? await sql`SELECT s.id, s.name, COALESCE(m.gold, FLOOR(m.score)::int, 0)::int AS gold, COALESCE(m.silver, CASE WHEN m.score::numeric % 1 > 0 THEN 1 ELSE 0 END, 0)::int AS silver
          FROM students s JOIN spell_marks m ON m.student_id = s.id AND m.grade = 0 AND m.area = ${week} WHERE s.class_code = ${me[0].code}`
      : await sql`SELECT s.id, s.name, COALESCE(SUM(COALESCE(m.gold, FLOOR(m.score)::int, 0)), 0)::int AS gold, COALESCE(SUM(COALESCE(m.silver, CASE WHEN m.score::numeric % 1 > 0 THEN 1 ELSE 0 END, 0)), 0)::int AS silver
          FROM students s LEFT JOIN spell_marks m ON m.student_id = s.id AND m.grade > 0 WHERE s.class_code = ${me[0].code} GROUP BY s.id, s.name`) as typeof list;
  } else {
    const db = readFileDB();
    const s = db.students.find((x) => x.id === studentId);
    if (!s) return null;
    className = db.classes.find((c) => c.code === s.classCode)?.name ?? s.classCode;
    const marks = readSpellFile();
    list = db.students.filter((x) => x.classCode === s.classCode).flatMap((x) => {
      const mine = marks.filter((m) => m.studentId === x.id && (kind === "weekly" ? m.grade === 0 && m.area === week : m.grade > 0));
      if (kind === "weekly" && !mine.length) return [];
      return [{ id: x.id, name: x.name, gold: mine.reduce((a, m) => a + (m.gold ?? Math.floor(m.score)), 0), silver: mine.reduce((a, m) => a + (m.silver ?? (m.score % 1 ? 1 : 0)), 0) }];
    });
  }
  list.sort((a, b) => b.gold + b.silver / 2 - (a.gold + a.silver / 2) || a.name.localeCompare(b.name));
  return { className, rows: list.map((r) => ({ name: r.name, gold: r.gold, silver: r.silver, me: r.id === studentId })) };
}

/* ---------------- school radio ---------------- */

const RADIO_FILE = path.join(DATA, "radio.json");
const readRadioFile = (): { items: RadioItem[]; suggestions: RadioSuggestion[] } => (fs.existsSync(RADIO_FILE) ? JSON.parse(fs.readFileSync(RADIO_FILE, "utf8")) : { items: [], suggestions: [] });

async function radioGet<K extends "items" | "suggestions">(k: K): Promise<K extends "items" ? RadioItem[] : RadioSuggestion[]> {
  if (!sql) return readRadioFile()[k] as never;
  await setup();
  const rows = (await sql`SELECT value FROM settings WHERE key = ${"radio_" + k}`) as { value: unknown }[];
  return (rows.length ? rows[0].value : []) as never;
}
async function radioPut(k: "items" | "suggestions", v: unknown[]) {
  if (!sql) return fs.writeFileSync(RADIO_FILE, JSON.stringify({ ...readRadioFile(), [k]: v }, null, 1));
  await setup();
  await sql`INSERT INTO settings (key, value) VALUES (${"radio_" + k}, ${JSON.stringify(v)}::jsonb) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`;
}
export const getRadioItems = async () => [...(await radioGet("items"))].sort((a, b) => b.date.localeCompare(a.date));
export const saveRadioItems = (v: RadioItem[]) => radioPut("items", v);
export const getRadioSuggestions = async () => [...(await radioGet("suggestions"))].sort((a, b) => b.at.localeCompare(a.at));
export const saveRadioSuggestions = (v: RadioSuggestion[]) => radioPut("suggestions", v.slice(0, 300));

/* ---------------- "On this day" highlights (refreshed by the daily cron) ---------------- */

export async function getHistoryOverrides(): Promise<Record<string, import("./history").Highlight[]>> {
  if (!sql) return {};
  await setup();
  const rows = (await sql`SELECT value FROM settings WHERE key = 'history_days_india'`) as { value: Record<string, import("./history").Highlight[]> }[];
  return rows[0]?.value ?? {};
}

export async function saveHistoryOverrides(add: Record<string, import("./history").Highlight[]>) {
  if (!sql) return;
  const all = { ...(await getHistoryOverrides()), ...add };
  await sql`INSERT INTO settings (key, value) VALUES ('history_days_india', ${JSON.stringify(all)}::jsonb)
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`;
}
