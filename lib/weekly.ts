/* The weekly test follows one timetable, all in India time (IST):
 *   Monday – Friday   learn the week's words
 *   Saturday          the weekly test is open (midnight to midnight)
 *   Sunday 6:00 PM    the leaderboard of all students is published for the teachers
 * The server uses this to accept or refuse a test, and the page to show the countdowns. */

const IST_MS = 5.5 * 3600_000;
const DAY_MS = 86_400_000;

/** The calendar date (YYYY-MM-DD) in India at this moment. */
export const istDate = (ms: number) => new Date(ms + IST_MS).toISOString().slice(0, 10);

/** Midnight (IST) at the start of a date, as a time in ms. */
const startOf = (date: string) => Date.parse(date + "T00:00:00Z") - IST_MS;

/** The Monday on or before a date. */
export function mondayOf(date: string): string {
  const d = new Date(date + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}
const plus = (date: string, n: number) => new Date(Date.parse(date + "T00:00:00Z") + n * DAY_MS).toISOString().slice(0, 10);

/** The key the marks of a week are stored under: "w" + its Monday. */
export const weekKeyOf = (ms: number) => "w" + mondayOf(istDate(ms));

export type WeekTimes = { monday: string; days: string[]; opensAt: number; closesAt: number; boardAt: number };

/** Everything about one week, from its Monday (or its key). */
export function weekTimes(mondayOrKey: string): WeekTimes {
  const monday = mondayOf(mondayOrKey.replace(/^w/, ""));
  return {
    monday,
    days: [0, 1, 2, 3, 4].map((i) => plus(monday, i)), // Monday to Friday: the words that are tested
    opensAt: startOf(plus(monday, 5)), // Saturday 00:00
    closesAt: startOf(plus(monday, 6)), // Sunday 00:00
    boardAt: startOf(plus(monday, 6)) + 18 * 3600_000, // Sunday 6:00 PM
  };
}

export type Phase = "learn" | "open" | "closed";
export const phaseAt = (ms: number, t: WeekTimes): Phase => (ms < t.opensAt ? "learn" : ms < t.closesAt ? "open" : "closed");
