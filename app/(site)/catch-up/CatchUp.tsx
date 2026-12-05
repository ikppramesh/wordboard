"use client";
import Link from "next/link";
import type { DaySummary } from "@/lib/types";
import { prettyDate } from "@/lib/dates";
import { useCourse } from "@/components/CourseContext";
import { learnedOn, useProgress } from "@/lib/progress";
import { LEVELS, LEVEL_LIST } from "@/lib/levels";
import { useLevelChoice } from "@/lib/levelChoice";

/** Every word not yet learned, one line per level, oldest first. Each line opens that day at that level. */
export default function CatchUp({ days }: { days: DaySummary[] }) {
  const { progress, ready } = useProgress();
  const { today } = useCourse();
  const [, setLevel] = useLevelChoice();
  if (!ready) return null;

  const missed = days
    .filter((d) => d.date !== today)
    .slice()
    .reverse()
    .flatMap((d) => LEVEL_LIST.filter((lv) => d.words[lv] && !learnedOn(progress, d.date, lv)).map((lv) => ({ d, lv })));
  const first = missed[0];

  return (
    <div className="panel">
      {first ? (
        <>
          <h2>You missed {missed.length} word{missed.length > 1 ? "s" : ""}</h2>
          <p className="muted">Start with the oldest. Each line opens that day at that level.</p>
          <p>
            <Link className="btn primary" href={`/day/${first.d.date}`} onClick={() => setLevel(first.lv)}>
              ▶ Start catch-up with “{first.d.words[first.lv]!.word}” (L{first.lv})
            </Link>
          </p>
          <table>
            <thead><tr><th>Day</th><th>Date</th><th>Level</th><th>Word</th><th>Meaning</th></tr></thead>
            <tbody>
              {missed.map(({ d, lv }) => (
                <tr key={`${d.date}-${lv}`}>
                  <td>#{d.day}</td>
                  <td>{prettyDate(d.date)}</td>
                  <td><span className={`lvl-tag ${LEVELS[lv].cls}`}>L{lv}</span></td>
                  <td><Link href={`/day/${d.date}`} onClick={() => setLevel(lv)}><b>{d.words[lv]!.word}</b></Link></td>
                  <td className="muted">{d.words[lv]!.meaning}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : (
        <h2>🎉 You are all caught up! No missed words.</h2>
      )}
    </div>
  );
}
