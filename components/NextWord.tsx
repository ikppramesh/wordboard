"use client";
import { useCourse } from "./CourseContext";

/** "Next word at 6:00 PM IST · in 2 h 8 min" */
export default function NextWord() {
  const { next, now } = useCourse();
  const ms = Math.max(0, next - now);
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  return <span className="next-word">Next word at 6:00 PM IST · in {h} h {m} min</span>;
}
