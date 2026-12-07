/* The course day. A word is on the board from 6:00 AM IST on its day until 6:00 AM IST the next day,
 * so Day 1 (5 Dec 2026) starts at 6:00 AM on 5 Dec and Day 2 at 6:00 AM on 6 Dec.
 * 6:00 AM India time is 00:30 UTC. Pure functions, used by the server and the browser alike. */

const DAY_MS = 86_400_000;
const IST_OFFSET_MS = 5.5 * 3600_000; // India has no daylight saving time

function addDaysStr(date: string, n: number): string {
  const t = new Date(date + "T00:00:00Z");
  t.setUTCDate(t.getUTCDate() + n);
  return t.toISOString().slice(0, 10);
}

/** The moment a course day starts: 6:00 AM IST on its date (00:30 UTC). */
export function dayStartMs(date: string): number {
  return Date.parse(`${date}T06:00:00+05:30`);
}

/** Which course day is live at this moment: 0 = Day 1. Negative before the course starts.
 * The day number only ever moves forward, one step per 24 hours, so it never jumps back or skips. */
export function courseIndexAt(nowMs: number, start: string): number {
  return Math.floor((nowMs - dayStartMs(start)) / DAY_MS);
}

/** The date key of the course day that is live now. Before the course starts, Day 1 is shown. */
export function courseDateAt(nowMs: number, start: string): string {
  return addDaysStr(start, Math.max(0, courseIndexAt(nowMs, start)));
}

/** The next moment the day changes: the next 6:00 AM IST. */
export function nextChangeAt(nowMs: number): number {
  const istDate = new Date(nowMs + IST_OFFSET_MS).toISOString().slice(0, 10);
  let t = dayStartMs(istDate);
  if (t <= nowMs) t += DAY_MS;
  return t;
}
