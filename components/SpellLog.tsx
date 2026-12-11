"use client";
import { SPELL_AREAS, type SpellAttempt, type WrongAnswer } from "@/lib/spellbee";
import { speak } from "@/lib/speech";

const half = (n: number) => (n % 1 ? `${Math.floor(n) || ""}½` : String(n));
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
        const title = SPELL_AREAS[a.grade]?.find((x) => x.key === a.area)?.title ?? a.area;
        return (
          <li key={`${a.studentId}-${a.at}`}>
            <div className="sb-log-row">
              {names && <b>{names[a.studentId] ?? "?"}</b>}
              <span>Grade {a.grade} · {title}</span>
              <b className="sb-log-score">{half(a.score)} / {a.total}</b>
              <span className="muted small">{when(a.at)}{a.answered < a.total ? ` · stopped after ${a.answered}` : ""}</span>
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
