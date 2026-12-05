"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import PageFrame from "@/components/PageFrame";
import { prettyDate } from "@/lib/dates";
import type { DaySummary, ProgressEntry } from "@/lib/types";

type Cls = { code: string; name: string; students: number };
type Dash = { class: { code: string; name: string }; days: DaySummary[]; students: { id: string; name: string; progress: Record<string, ProgressEntry> }[] };

export default function Teacher() {
  const [pin, setPin] = useState("");
  const [ok, setOk] = useState(false);
  const [classes, setClasses] = useState<Cls[]>([]);
  const [newName, setNewName] = useState("");
  const [dash, setDash] = useState<Dash | null>(null);
  const [err, setErr] = useState("");

  useEffect(() => { const p = sessionStorage.getItem("wb-pin"); if (p) { setPin(p); load(p); } }, []);

  async function load(p = pin) {
    setErr("");
    const r = await fetch("/api/classes", { headers: { "x-pin": p } });
    const j = await r.json();
    if (!r.ok) return setErr(j.error);
    sessionStorage.setItem("wb-pin", p);
    setOk(true);
    setClasses(j.classes);
  }
  async function create(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/classes", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ pin, name: newName }) });
    setNewName("");
    load();
  }
  async function remove(c: Cls) {
    const warn = c.students ? ` Its ${c.students} student${c.students > 1 ? "s" : ""} and all their progress will also be deleted.` : "";
    if (!confirm(`Delete class “${c.name}” (${c.code})?${warn} This cannot be undone.`)) return;
    const r = await fetch(`/api/classes?code=${c.code}`, { method: "DELETE", headers: { "x-pin": pin } });
    if (!r.ok) return setErr((await r.json()).error);
    if (dash?.class.code === c.code) setDash(null);
    load();
  }
  async function open(code: string) {
    const r = await fetch(`/api/teacher?code=${code}&days=14`, { headers: { "x-pin": pin } });
    setDash(await r.json());
  }

  if (!ok)
    return (
      <PageFrame title="👩‍🏫 Teacher dashboard">
        <form className="panel" onSubmit={(e) => { e.preventDefault(); load(); }}>
          <h2>Enter teacher PIN</h2>
          <input type="password" value={pin} onChange={(e) => setPin(e.target.value)} placeholder="PIN" autoFocus />{" "}
          <button className="btn primary">Open</button>
          {err && <p style={{ color: "var(--bad)" }}>{err}</p>}
          <p className="muted small">The PIN is set with ADMIN_PIN (default 1234 for local testing).</p>
        </form>
      </PageFrame>
    );

  const origin = typeof window !== "undefined" ? location.origin : "";
  return (
    <PageFrame title="👩‍🏫 Teacher dashboard">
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
                      <td><b>{s.name}</b></td>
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
