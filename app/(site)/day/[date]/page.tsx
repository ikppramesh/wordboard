import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import { notFound } from "next/navigation";
import DayView from "@/components/DayView";
import { isValidDate, prettyDate, todayIST } from "@/lib/dates";
import { publishedDays, publishToday, START_DATE, wordForDate, wordsForDate } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ date: string }> }) {
  const { date } = await params;
  const w = isValidDate(date) && date <= todayIST() ? await wordForDate(date) : null;
  return { title: w ? `${w.word} · ${prettyDate(date)}` : undefined };
}

export default async function DayPage({ params, searchParams }: { params: Promise<{ date: string }>; searchParams: Promise<{ display?: string }> }) {
  const { date } = await params;
  const { display } = await searchParams;
  if (!isValidDate(date)) notFound();
  const today = todayIST();
  await publishToday();

  if (date > today)
    return (
      <Message title="🔒 Not yet!" text={`The word for ${prettyDate(date)} unlocks at 12:00 AM that day. Come back then.`} />
    );
  if (date < START_DATE)
    return <Message title="📅 Before the course started" text={`Day 1 was ${prettyDate(START_DATE)}.`} />;

  const words = await wordsForDate(date);
  if (!words[1] && !words[2] && !words[3]) return <Message title="✍️ Word not added yet" text={`The words for ${prettyDate(date)} have not been added yet. Please check back later.`} />;

  return <DayView words={words} days={await publishedDays()} display={display === "1"} />;
}

function Message({ title, text }: { title: string; text: string }) {
  return (
    <div className="main">
      <SiteHeader />
    <div style={{ maxWidth: 640, margin: "6vh auto" }}>
      <div className="panel">
        <h2>{title}</h2>
        <p>{text}</p>
        <Link className="btn primary" href={`/day/${todayIST()}`}>Go to today’s word</Link>
      </div>
    </div>
    </div>
  );
}
