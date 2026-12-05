"use client";
import { useCallback, useEffect, useState } from "react";
import type { DaySummary } from "./types";
import type { Level } from "./levels";

const KEY = "wordboard-level"; // the level the visitor picked last (kept in this browser)
const EVENT = "wordboard-level-change";

/** The level the visitor is working at (L1 by default). Every screen follows it. */
export function useLevelChoice(): [Level, (l: Level) => void] {
  const [level, setLevel] = useState<Level>(1);
  useEffect(() => {
    const read = () => {
      const v = Number(localStorage.getItem(KEY));
      setLevel(v === 2 || v === 3 ? v : 1);
    };
    read();
    window.addEventListener(EVENT, read);
    return () => window.removeEventListener(EVENT, read);
  }, []);
  const set = useCallback((l: Level) => {
    localStorage.setItem(KEY, String(l));
    window.dispatchEvent(new Event(EVENT));
  }, []);
  return [level, set];
}

/** The same days, each showing its word for one level (a day with no word at that level shows a dash). */
export function atLevel(days: DaySummary[], level: Level): DaySummary[] {
  return days.map((d) => {
    const x = d.words[level];
    return x ? { ...d, word: x.word, meaning: x.meaning } : { ...d, word: "—", meaning: "Not added yet" };
  });
}
