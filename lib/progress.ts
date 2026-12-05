"use client";
import { useCallback, useEffect, useState } from "react";
import { addDays } from "./dates";
import type { Level } from "./levels";

export type Progress = {
  learned: Record<string, boolean>;
  quiz: Record<string, number>;
  student?: { id: string; name: string; classCode: string };
};

const KEY = "wordboard-progress";
const EVENT = "wordboard-progress-change";

/** The key of one word's progress. Level 3 keeps the plain date (its progress from before there were three levels). */
export const lvKey = (date: string, lv: Level = 3) => (lv === 3 ? date : `${date}|${lv}`);

/** Learned at this level; with no level, learned at any level (the day counts). */
export function learnedOn(p: Progress, date: string, lv?: Level): boolean {
  if (lv) return !!p.learned[lvKey(date, lv)];
  return !!(p.learned[lvKey(date, 1)] || p.learned[lvKey(date, 2)] || p.learned[lvKey(date, 3)]);
}

function load(): Progress {
  try {
    return { learned: {}, quiz: {}, ...JSON.parse(localStorage.getItem(KEY) || "{}") };
  } catch {
    return { learned: {}, quiz: {} };
  }
}
function save(p: Progress) {
  localStorage.setItem(KEY, JSON.stringify(p));
  window.dispatchEvent(new Event(EVENT));
}

/** Sends the day to the teacher dashboard (per day: learned if any level was learned). */
async function sync(p: Progress, date: string, entry: object) {
  if (!p.student) return;
  fetch("/api/progress", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ studentId: p.student.id, date, ...entry }),
  }).catch(() => {});
}

export function useProgress() {
  const [p, setP] = useState<Progress>({ learned: {}, quiz: {} });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const update = () => setP(load());
    update();
    setReady(true);
    window.addEventListener(EVENT, update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener(EVENT, update);
      window.removeEventListener("storage", update);
    };
  }, []);

  const markLearned = useCallback((date: string, lv: Level = 3) => {
    const cur = load();
    cur.learned[lvKey(date, lv)] = true;
    save(cur);
    sync(cur, date, { learned: true });
  }, []);

  const saveQuiz = useCallback((date: string, score: number, lv: Level = 3) => {
    const cur = load();
    const k = lvKey(date, lv);
    cur.quiz[k] = Math.max(score, cur.quiz[k] ?? 0);
    cur.learned[k] = true;
    save(cur);
    sync(cur, date, { learned: true, quiz: score });
  }, []);

  const setStudent = useCallback((student: Progress["student"]) => {
    const cur = load();
    cur.student = student;
    save(cur);
  }, []);

  return { progress: p, ready, markLearned, saveQuiz, setStudent };
}

/** Consecutive days with a word learned, ending today (or yesterday, if today isn't done yet). Never goes before `firstDay`. */
export function streak(p: Progress, today: string, firstDay = ""): number {
  let d = today;
  if (!learnedOn(p, d)) d = addDays(d, -1);
  let n = 0;
  while (learnedOn(p, d) && (!firstDay || d >= firstDay)) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}
