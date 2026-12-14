"use client";
import { useEffect, useState } from "react";
import { Marks, fmtMarks } from "./SpellLog";
import { Countdown } from "./WeeklyTest";
import { WEEKLY_MARKS } from "@/lib/spellbee";

type Row = { name: string; gold: number; silver: number; me: boolean };
type Data = { className?: string; rows: Row[]; locked?: boolean; unlocksAt?: number; now?: number; week?: string };
const total = (r: Row) => r.gold + r.silver / 2;

/** Classmates' leaderboard for a student. kind "spell" = all Spell Bee marks; "weekly" = last published weekly test. */
export default function ClassBoard({ studentId, kind, reload }: { studentId: string; kind: "spell" | "weekly"; reload?: number }) {
  const [d, setD] = useState<Data | null>(null);
  useEffect(() => {
    fetch(`/api/class-board?kind=${kind}&studentId=${encodeURIComponent(studentId)}`, { cache: "no-store" }).then((r) => r.json()).then((j) => !j.error && setD(j)).catch(() => {});
  }, [studentId, kind, reload]);
  if (!d) return null;
  const rank = (i: number): number => (i > 0 && total(d.rows[i]) === total(d.rows[i - 1]) ? rank(i - 1) : i + 1);
  const medal = (n: number) => (n === 1 ? "🥇" : n === 2 ? "🥈" : n === 3 ? "🥉" : n);
  return (
    <div className="panel">
      <h3>🏆 {kind === "weekly" ? "Weekly test" : "Spell Bee"} leaderboard{d.className ? ` · ${d.className}` : ""}</h3>
      {d.locked ? (
        <p className="wk-lock">🔒 The weekly leaderboard opens Sunday 6:00 PM (India time): <Countdown to={d.unlocksAt!} serverNow={d.now!} /></p>
      ) : (
        <div className="grid-wrap">
          <table>
            <thead><tr><th>#</th><th>Student</th><th>Marks{kind === "weekly" ? ` / ${WEEKLY_MARKS}` : ""}</th></tr></thead>
            <tbody>
              {d.rows.map((r, i) => (
                <tr key={i} className={r.me ? "lb-top" : ""}>
                  <td><b>{medal(rank(i))}</b></td>
                  <td><b>{r.name}</b>{r.me ? " (you)" : ""}</td>
                  <td><b><Marks gold={r.gold} silver={r.silver} /></b> <span className="muted small">{fmtMarks(total(r))}</span></td>
                </tr>
              ))}
              {!d.rows.length && <tr><td colSpan={3} className="muted">No marks in your class yet. Be the first!</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
