"use client";
import { useCallback, useEffect, useState } from "react";
import { addDays, todayIST } from "./dates";

export type Progress = {
  learned: Record<string, boolean>;
  quiz: Record<string, number>;
  student?: { id: string; name: string; classCode: string };
};

const KEY = "wordboard-progress";
const EVENT = "wordboard-progress-change";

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

  const markLearned = useCallback((date: string) => {
    const cur = load();
    cur.learned[date] = true;
    save(cur);
    sync(cur, date, { learned: true });
  }, []);

  const saveQuiz = useCallback((date: string, score: number) => {
    const cur = load();
    cur.quiz[date] = Math.max(score, cur.quiz[date] ?? 0);
    cur.learned[date] = true;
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

/** Consecutive learned days ending today (or yesterday, if today isn't done yet). Never goes before `firstDay`. */
export function streak(p: Progress, firstDay = ""): number {
  let d = todayIST();
  if (!p.learned[d]) d = addDays(d, -1);
  let n = 0;
  while (p.learned[d] && (!firstDay || d >= firstDay)) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}
