import SiteHeader from "@/components/SiteHeader";
import WeeklyTest from "@/components/WeeklyTest";
import { pageAlternates } from "@/lib/seo";
import { weekTimes, weekKeyOf } from "@/lib/weekly";
import { START_DATE, courseToday, wordsForDate } from "@/lib/store";
import type { DayWord } from "@/lib/types";
import type { Level } from "@/lib/levels";

export const dynamic = "force-dynamic";
export const metadata = { title: "Weekly test · వారం పరీక్ష", alternates: pageAlternates("/weekly-test") };

export default async function Weekly() {
  // The words of this week (Monday to Friday) that are already published, for each level.
  const now = Date.now();
  const week = weekKeyOf(now);
  const today = courseToday();
  const days = weekTimes(week).days.filter((d) => d <= today && d >= START_DATE);
  const perDay = await Promise.all(days.map((d) => wordsForDate(d)));
  const words: Record<Level, DayWord[]> = { 1: [], 2: [], 3: [] };
  for (const day of perDay) for (const lv of [1, 2, 3] as Level[]) if (day[lv]) words[lv].push(day[lv]!);
  return (
    <div className="main sec-main">
      <SiteHeader />
      <h1>📝 Weekly test</h1>
      <p className="muted">Learn the words Monday to Friday, take the test on <b>Saturday</b>: 10 questions. A right answer wins a <b>gold coin</b>; use the 50-50 hint and it wins a <b>silver coin</b>.</p>
      <WeeklyTest words={words} week={week} serverNow={now} forceOpen={process.env.WEEKLY_TEST_ANY_DAY === "1"} />
    </div>
  );
}
