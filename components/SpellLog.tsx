"use client";
import { WEEKLY_GRADE, findArea, coinsOf, gradeName, type SpellAttempt, type WrongAnswer } from "@/lib/spellbee";
import { speak } from "@/lib/speech";

/** 7.5 → "7½", 0.5 → "½". */
export const fmtMarks = (n: number) => (n % 1 ? `${Math.floor(n) || ""}½` : String(n));

/** Marks: each full answer is 1 mark, each answer won with the hint is ½ mark. */
export function Marks({ gold, silver }: { gold: number; silver: number }) {
  return <span className="marks-val">{fmtMarks(gold + silver / 2)}</span>;
}

const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export function WrongList({ wrong, teacher = false }: { wrong: WrongAnswer[]; teacher?: boolean }) {
  if (!wrong.length) return null;
  return (
    <ul className="sb-wrong">
      {wrong.map((w, i) => (
        <li key={i}>
          <span className="small">{w.q}</span>
          <span>✅ <b>{w.a}</b> <button type="button" className="sb-say" onClick={() => speak(w.a, 0.8)} aria-label={`Listen to ${w.a}`}>🔊</button></span>
          <span className="sb-given">❌ {w.given ? `${teacher ? "Answered" : "You answered"} “${w.given}”` : "Skipped"}</span>
        </li>
      ))}
    </ul>
  );
}

/** The tests taken, newest first. With `names`, the teacher's view of a whole class. */
export default function SpellLog({ log, names }: { log: SpellAttempt[]; names?: Record<string, string> }) {
  if (!log.length) return <p className="muted">No tests taken yet.</p>;
  return (
    <ul className="sb-log">
      {log.map((a) => {
        const title = findArea(a.grade, a.area)?.title ?? a.area;
        return (
          <li key={`${a.studentId}-${a.at}`}>
            <div className="sb-log-row">
              {names && <b>{names[a.studentId] ?? "?"}</b>}
              <span>{a.grade === WEEKLY_GRADE ? `Weekly test · week of ${a.area.slice(1)}` : `${gradeName(a.grade)} · ${title}`}</span>
              <b className="sb-log-score"><Marks {...coinsOf(a)} /> / {a.total}</b><span className="small">{a.answered} of {a.total} answered</span>
              <span className="muted small">{when(a.at)}{a.answered < a.total ? " · stopped early" : ""}</span>
            </div>
            {a.wrong.length > 0 && (
              <details>
                <summary>{a.wrong.length} wrong</summary>
                <WrongList wrong={a.wrong} teacher={!!names} />
              </details>
            )}
          </li>
        );
      })}
    </ul>
  );
}
