"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import PageFrame from "@/components/PageFrame";
import AdminGate from "@/components/AdminGate";
import { prettyDate } from "@/lib/dates";
import type { DaySummary, ProgressEntry } from "@/lib/types";
import SpellLog from "@/components/SpellLog";
import WeeklyBoard from "@/components/WeeklyBoard";
import { WEEKLY_GRADE, findArea, coinsOf, type SpellAttempt, type SpellMark } from "@/lib/spellbee";

type Cls = { code: string; name: string; students: number };
type Dash = { class: { code: string; name: string }; days: DaySummary[]; students: { id: string; name: string; progress: Record<string, ProgressEntry> }[]; spell?: SpellMark[]; log?: SpellAttempt[] };

function Teacher() {
  const [ok, setOk] = useState(false);
  const [classes, setClasses] = useState<Cls[]>([]);
  const [newName, setNewName] = useState("");
  const [dash, setDash] = useState<Dash | null>(null);
  const [err, setErr] = useState("");

  useEffect(() => { load(); }, []);

  async function load() {
    setErr("");
    const r = await fetch("/api/classes");
    const j = await r.json();
    if (!r.ok) return setErr(j.error);
    setOk(true);
    setClasses(j.classes);
  }
  async function create(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/classes", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: newName }) });
    setNewName("");
    load();
  }
  async function remove(c: Cls) {
    const warn = c.students ? ` Its ${c.students} student${c.students > 1 ? "s" : ""} and all their progress will also be deleted.` : "";
    if (!confirm(`Delete class “${c.name}” (${c.code})?${warn} This cannot be undone.`)) return;
    const r = await fetch(`/api/classes?code=${c.code}`, { method: "DELETE" });
    if (!r.ok) return setErr((await r.json()).error);
    if (dash?.class.code === c.code) setDash(null);
    load();
  }
  async function open(code: string) {
    const r = await fetch(`/api/teacher?code=${code}&days=14`);
    setDash(await r.json());
  }

  async function removeStudent(s: { id: string; name: string }) {
    if (!dash || !confirm(`Delete student “${s.name}”? Their learned words and coins will also be deleted. This cannot be undone.`)) return;
    const r = await fetch(`/api/teacher?student=${encodeURIComponent(s.id)}`, { method: "DELETE" });
    if (!r.ok) return setErr((await r.json()).error);
    await open(dash.class.code);
    load();
  }

  if (!ok) return <PageFrame title="👩‍🏫 Teacher dashboard" back><p className="muted">Loading…</p></PageFrame>;

  const origin = typeof window !== "undefined" ? location.origin : "";
  return (
    <PageFrame title="👩‍🏫 Teacher dashboard" back>
      <WeeklyBoard />

      <div className="panel">
        <h2>Your classes</h2>
        <table>
          <thead><tr><th>Class</th><th>Code (give to students)</th><th>Students</th><th /></tr></thead>
          <tbody>
            {classes.map((c) => (
              <tr key={c.code}>
                <td>{c.name}</td><td><b style={{ fontSize: "1.2rem", letterSpacing: ".1em" }}>{c.code}</b></td><td>{c.students}</td>
                <td style={{ whiteSpace: "nowrap" }}>
                  <button className="btn" onClick={() => open(c.code)}>View progress</button>{" "}
                  <button className="btn" style={{ color: "var(--bad)" }} onClick={() => remove(c)}>🗑️ Delete</button>
                </td>
              </tr>
            ))}
            {!classes.length && <tr><td colSpan={4} className="muted">No classes yet — create one below.</td></tr>}
          </tbody>
        </table>
        <form onSubmit={create} style={{ marginTop: 12 }}>
          <input placeholder="New class name, e.g. 7-B" value={newName} onChange={(e) => setNewName(e.target.value)} required />{" "}
          <button className="btn primary">+ Create class</button>
        </form>
        {err && <p style={{ color: "var(--bad)" }}>{err}</p>}
      </div>

      {dash && (() => {
        const rows = dash.students
          .map((st) => {
            const mine = (dash.spell ?? []).filter((m) => m.studentId === st.id);
            const c = mine.map(coinsOf);
            return { st, mine, gold: c.reduce((t, x) => t + x.gold, 0), silver: c.reduce((t, x) => t + x.silver, 0) };
          })
          .sort((x, y) => y.gold - x.gold || y.silver - x.silver || x.st.name.localeCompare(y.st.name));
        const rank = (i: number): number => (i > 0 && rows[i].gold === rows[i - 1].gold && rows[i].silver === rows[i - 1].silver ? rank(i - 1) : i + 1);
        return (
          <div className="panel">
            <h2>🏆 {dash.class.name} · Spell Bee leaderboard</h2>
            <p className="muted small">Ranked by gold coins, then silver coins (best score in each activity). A silver coin is an answer won with the hint.</p>
            <div className="grid-wrap">
              <table>
                <thead><tr><th>#</th><th>Student</th><th>Gold</th><th>Silver</th><th>Activities</th></tr></thead>
                <tbody>
                  {rows.map((r, i) => (
                    <tr key={r.st.id} className={rank(i) <= 3 && (r.gold || r.silver) ? "lb-top" : ""}>
                      <td><b>{rank(i) === 1 ? "🥇" : rank(i) === 2 ? "🥈" : rank(i) === 3 ? "🥉" : rank(i)}</b></td>
                      <td><b>{r.st.name}</b></td>
                      <td><span className="coin gold" aria-hidden /> <b>{r.gold}</b></td>
                      <td><span className="coin silver" aria-hidden /> <b>{r.silver}</b></td>
                      <td className="small">{r.mine.length ? r.mine.sort((p, q) => p.grade - q.grade).map((m) => { const a = findArea(m.grade, m.area); const c = coinsOf(m); return `${m.grade === WEEKLY_GRADE ? "Weekly" : `G${m.grade}`} ${m.grade === WEEKLY_GRADE ? m.area.slice(1) : a?.title ?? m.area}: ${c.gold} gold${c.silver ? `, ${c.silver} silver` : ""}`; }).join(" · ") : "No tests yet"}</td>
                    </tr>
                  ))}
                  {!rows.length && <tr><td colSpan={5} className="muted">No students yet.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        );
      })()}

      {dash && (
        <div className="panel">
          <h2>📒 {dash.class.name} · test log</h2>
          <p className="muted small">Every Spell Bee test, newest first (India time), with the coins won. Open “wrong” to see the words missed.</p>
          <SpellLog log={dash.log ?? []} names={Object.fromEntries(dash.students.map((s) => [s.id, s.name]))} />
        </div>
      )}

      {dash && (
        <div className="panel">
          <h2>{dash.class.name} · last 14 days</h2>
          <p className="muted small">✓ = learned (number = quiz score out of 5). Red = missed — tap 💬 to send that student the missed day on WhatsApp.</p>
          <div className="grid-wrap">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  {dash.days.map((d) => (
                    <th key={d.date} title={d.word} className="small">
                      <Link href={`/day/${d.date}`}>{prettyDate(d.date, { day: "numeric", month: "short" })}<br />{d.word}</Link>
                    </th>
                  ))}
                  <th>Missed</th>
                </tr>
              </thead>
              <tbody>
                {dash.students.map((s) => {
                  const missed = dash.days.filter((d) => !s.progress[d.date]?.learned);
                  const msg = `Hi ${s.name}, you missed these Word of the Day lessons:\n` + missed.map((d) => `• ${d.word}: ${origin}/day/${d.date}`).join("\n");
                  return (
                    <tr key={s.id}>
                      <td style={{ whiteSpace: "nowrap" }}>
                        <b>{s.name}</b>{" "}
                        <button className="btn" style={{ color: "var(--bad)", padding: "2px 8px" }} onClick={() => removeStudent(s)} aria-label={`Delete student ${s.name}`} title="Delete student">🗑️</button>
                      </td>
                      {dash.days.map((d) => {
                        const p = s.progress[d.date];
                        return <td key={d.date}><span className={`cell ${p?.learned ? "y" : "n"}`}>{p?.learned ? (p.quiz ?? "✓") : ""}</span></td>;
                      })}
                      <td>
                        {missed.length}{" "}
                        {missed.length > 0 && <a href={`https://wa.me/?text=${encodeURIComponent(msg)}`} target="_blank" rel="noreferrer">💬</a>}
                      </td>
                    </tr>
                  );
                })}
                {!dash.students.length && <tr><td colSpan={99} className="muted">No students yet. Share code <b>{dash.class.code}</b> — students tap “Join your class” in the left menu.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </PageFrame>
  );
}

export default function TeacherPage() {
  return (
    <AdminGate title="👩‍🏫 Teacher dashboard">
      <Teacher />
    </AdminGate>
  );
}
