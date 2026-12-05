"use client";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { courseDateAt, nextChangeAt } from "@/lib/course";

type Course = { start: string; now: number; today: string; next: number };
const CourseCtx = createContext<Course | null>(null);

/** Gives every client component the course start (from the server) and the current course day. */
export function CourseProvider({ start, children }: { start: string; children: React.ReactNode }) {
  const [now, setNow] = useState(() => Date.now());

  // Wake up at the next 6 PM IST to move to the new day; refresh every minute for the countdown.
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const boundary = setTimeout(tick, Math.max(1000, nextChangeAt(Date.now()) - Date.now() + 500));
    const minute = setInterval(tick, 60_000);
    return () => { clearTimeout(boundary); clearInterval(minute); };
  }, [now]);

  // memoized: consumers re-render only when the minute actually changes
  const value = useMemo<Course>(() => ({ start, now, today: courseDateAt(now, start), next: nextChangeAt(now) }), [start, now]);
  return <CourseCtx.Provider value={value}>{children}</CourseCtx.Provider>;
}

/** The current course day (the date key of today's word), kept up to date across 6 PM IST. */
export function useCourse(): Course {
  const c = useContext(CourseCtx);
  if (!c) throw new Error("useCourse must be used inside CourseProvider");
  return c;
}
