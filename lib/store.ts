import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { DB, DayWord, DaySummary, Word } from "./types";
import { addDays, diffDays, todayIST } from "./dates";

const DATA = path.join(process.cwd(), "data");
const WORDS_FILE = path.join(DATA, "words.json");
const DB_FILE = path.join(DATA, "db.json");

export const START_DATE = process.env.START_DATE || "2026-10-31";
export const ADMIN_PIN = process.env.ADMIN_PIN || "1234";
export const COURSE_DAYS = 366;

export function readWords(): Word[] {
  return JSON.parse(fs.readFileSync(WORDS_FILE, "utf8"));
}
export function writeWords(words: Word[]) {
  fs.writeFileSync(WORDS_FILE, JSON.stringify(words, null, 1));
}

export function readDB(): DB {
  if (!fs.existsSync(DB_FILE)) return { classes: [], students: [], progress: {}, published: {} };
  return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
}
export function writeDB(db: DB) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 1));
}

export function dateForIndex(i: number) {
  return addDays(START_DATE, i);
}

/** The word for a calendar date, or null if before the course / not yet written. */
export function wordForDate(date: string): DayWord | null {
  const i = diffDays(date, START_DATE);
  if (i < 0 || i >= COURSE_DAYS) return null;
  const w = readWords()[i];
  return w ? { ...w, date, day: i + 1 } : null;
}

/** All days from the start up to today (never future), newest first. */
export function publishedDays(): DaySummary[] {
  const today = todayIST();
  const words = readWords();
  const out: DaySummary[] = [];
  const last = Math.min(diffDays(today, START_DATE), words.length - 1, COURSE_DAYS - 1);
  for (let i = last; i >= 0; i--) out.push({ date: dateForIndex(i), day: i + 1, word: words[i].word, meaning: words[i].meaning });
  return out;
}

/** Records today's word as published (called by the daily scheduled job and on page view). */
export function publishToday() {
  const today = todayIST();
  const w = wordForDate(today);
  if (!w) return null;
  const db = readDB();
  if (!db.published[today]) {
    db.published[today] = w.word;
    writeDB(db);
  }
  return w;
}

export function newId(len = 6) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < len; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}
