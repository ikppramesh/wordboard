import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import { notFound, redirect } from "next/navigation";
import DayView from "@/components/DayView";
import AppShell from "@/components/AppShell";
import { isValidDate, prettyDate } from "@/lib/dates";
import { courseToday, publishedDays, publishToday, START_DATE, wordForDate, wordsForDate } from "@/lib/store";
import { pageAlternates, wordPreview } from "@/lib/seo";

export const dynamic = "force-dynamic";

/** "/day/today" is the course day that is live now (it changes at 6:00 AM IST). */
export async function generateMetadata({ params }: { params: Promise<{ date: string }> }) {
  const { date: raw } = await params;
  const date = raw === "today" ? courseToday() : raw;
  const open = isValidDate(date) && date <= courseToday();
  const w = open ? await wordForDate(date) : null;
  const words = open ? Object.values(await wordsForDate(date)).filter((x) => !!x) : [];
  return { title: w ? `${w.word} · ${prettyDate(date)}` : undefined, alternates: pageAlternates(`/day/${date}`), ...(words.length ? wordPreview(`/day/${date}`, date, words) : {}) };
}

export default async function DayPage({ params, searchParams }: { params: Promise<{ date: string }>; searchParams: Promise<{ display?: string }> }) {
  const { date: raw } = await params;
  const { display } = await searchParams;
  if (raw === "today") redirect(`/day/${courseToday()}${display === "1" ? "?display=1" : ""}`);
  if (!isValidDate(raw)) notFound();
  const date = raw;
  const today = courseToday();
  await publishToday();

  // A day's word unlocks at 6:00 AM IST on its date.
  if (date > today)
    return <Message title="🔒 Not yet!" text={`The word for ${prettyDate(date)} unlocks at 6:00 AM IST on that day. Come back then.`} />;
  if (date < START_DATE)
    return <Message title="📅 Before the course started" text={`Day 1 was ${prettyDate(START_DATE)}.`} />;

  const words = await wordsForDate(date);
  if (!words[1] && !words[2] && !words[3]) return <Message title="✍️ Word not added yet" text={`The words for ${prettyDate(date)} have not been added yet. Please check back later.`} />;

  const days = await publishedDays();
  // The Word of the Day page is the only page with the day history menu (sidebar on desktop, drawer on phones).
  return (
    <AppShell days={days}>
      <DayView words={words} days={days} display={display === "1"} />
    </AppShell>
  );
}

function Message({ title, text }: { title: string; text: string }) {
  return (
    <div className="main day-main">
      <SiteHeader />
      <div style={{ maxWidth: 640, margin: "6vh auto" }}>
        <div className="panel">
          <h2>{title}</h2>
          <p>{text}</p>
          <Link className="btn primary" href="/day/today">Go to today’s word</Link>
        </div>
      </div>
    </div>
  );
}
