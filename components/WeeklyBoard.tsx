"use client";
import { useEffect, useState } from "react";
import { Marks, fmtMarks } from "./SpellLog";
import { Countdown } from "./WeeklyTest";
import type { WeeklyRow } from "@/lib/store";
import { WEEKLY_MARKS } from "@/lib/spellbee";
import { printElement } from "@/lib/print";

type Data = { week: string; weeks: string[]; locked: boolean; unlocksAt: number; now: number; rows: WeeklyRow[] };
const total = (r: { gold: number; silver: number }) => r.gold + r.silver / 2;
const label = (w: string) => new Date(w.slice(1) + "T00:00:00Z").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** Control Center: the weekly leaderboard of all students, from Sunday 6:00 PM. */
export default function WeeklyBoard() {
  const [data, setData] = useState<Data | null>(null);
  const [week, setWeek] = useState("");

  useEffect(() => {
    fetch(`/api/weekly-leaderboard${week ? `?week=${week}` : ""}`, { cache: "no-store" }).then((r) => r.json()).then((j) => !j.error && setData(j)).catch(() => {});
  }, [week]);

  if (!data) return null;
  const rank = (i: number): number => (i > 0 && data.rows[i].took && data.rows[i - 1].took && total(data.rows[i]) === total(data.rows[i - 1]) ? rank(i - 1) : i + 1);
  const text = `🏆 Weekly test leaderboard · week of ${label(data.week)}\n` + data.rows.filter((r) => r.took).map((r, i) => `${rank(i)}. ${r.name} (${r.className}): ${fmtMarks(total(r))} / ${WEEKLY_MARKS}`).join("\n");

  return (
    <div className="panel">
      <h2>🏆 Weekly test leaderboard · all students</h2>
      <p className="muted small">The weekly test is on Saturday. The leaderboard is published every Sunday at 6:00 PM (India time).</p>
      {data.weeks.length > 1 && (
        <select aria-label="Week" value={data.week} onChange={(e) => setWeek(e.target.value)}>
          {data.weeks.map((w) => <option key={w} value={w}>Week of {label(w)}</option>)}
        </select>
      )}
      {data.locked ? (
        <p className="wk-lock">🔒 Week of {label(data.week)}: the leaderboard unlocks in <Countdown to={data.unlocksAt} serverNow={data.now} /></p>
      ) : (
        <>
          <div className="grid-wrap print-target">
            <h3 className="print-only">Weekly test leaderboard · week of {label(data.week)}</h3>
            <table>
              <thead><tr><th>#</th><th>Student</th><th>Class</th><th>Marks</th></tr></thead>
              <tbody>
                {data.rows.map((r, i) => (
                  <tr key={r.id} className={r.took && rank(i) <= 3 ? "lb-top" : ""}>
                    <td><b>{!r.took ? "–" : rank(i) === 1 ? "🥇" : rank(i) === 2 ? "🥈" : rank(i) === 3 ? "🥉" : rank(i)}</b></td>
                    <td><b>{r.name}</b></td>
                    <td>{r.className}</td>
                    <td>{r.took ? <b><Marks gold={r.gold} silver={r.silver} /> / {WEEKLY_MARKS}</b> : <span className="muted">Did not take the test</span>}</td>
                  </tr>
                ))}
                {!data.rows.length && <tr><td colSpan={4} className="muted">No students yet.</td></tr>}
              </tbody>
            </table>
          </div>
          <p><a className="btn" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(text)}`}>💬 Share on WhatsApp</a>{" "}<button className="btn" onClick={() => printElement()}>🖨️ Print / Save PDF</button></p>
        </>
      )}
    </div>
  );
}
