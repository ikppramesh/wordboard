"use client";
import Link from "next/link";
import type { DaySummary } from "@/lib/types";
import { prettyDate } from "@/lib/dates";
import { useCourse } from "@/components/CourseContext";
import { useProgress } from "@/lib/progress";
import { atLevel, useLevelChoice } from "@/lib/levelChoice";
import { useMemo } from "react";

export default function CatchUp({ days: allDays }: { days: DaySummary[] }) {
  const { progress, ready } = useProgress();
  const [level] = useLevelChoice();
  const days = useMemo(() => atLevel(allDays, level), [allDays, level]); // the words of the chosen level
  if (!ready) return null;
  const { today } = useCourse();
  const missed = days.filter((d) => !progress.learned[d.date] && d.date !== today).reverse(); // oldest first
  return (
    <div className="panel">
      {missed.length ? (
        <>
          <h2>You missed {missed.length} day{missed.length > 1 ? "s" : ""}</h2>
          <p className="muted">Start with the oldest. Each one has a “Next missed day” button, so you can go through them one after another.</p>
          <p><Link className="btn primary" href={`/day/${missed[0].date}`}>▶ Start catch-up with “{missed[0].word}”</Link></p>
          <table>
            <thead><tr><th>Day</th><th>Date</th><th>Word</th><th>Meaning</th></tr></thead>
            <tbody>
              {missed.map((d) => (
                <tr key={d.date}>
                  <td>#{d.day}</td><td>{prettyDate(d.date)}</td>
                  <td><Link href={`/day/${d.date}`}><b>{d.word}</b></Link></td><td className="muted">{d.meaning}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : (
        <h2>🎉 You are all caught up! No missed days.</h2>
      )}
    </div>
  );
}
