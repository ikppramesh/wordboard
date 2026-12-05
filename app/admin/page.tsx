"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import PageFrame from "@/components/PageFrame";
import { prettyDate } from "@/lib/dates";
import type { Word } from "@/lib/types";
import { LEVELS, LEVEL_LIST } from "@/lib/levels";

type Row = Word & { index: number; date: string; locked: boolean };
const EMPTY = { word: "", level: 2, ipa: "", easy: "", pos: "Adjective", meaning: "", telugu: "", teluguSay: "", synonyms: "", antonyms: "", sentences: "", emoji: "📘", tip: "" };
type Form = typeof EMPTY;

export default function Admin() {
  const [pin, setPin] = useState("");
  const [rows, setRows] = useState<Row[] | null>(null);
  const [form, setForm] = useState<Form>(EMPTY);
  const [editing, setEditing] = useState<number | null>(null);
  const [msg, setMsg] = useState("");
  const [showPast, setShowPast] = useState(false);

  useEffect(() => { const p = sessionStorage.getItem("wb-pin"); if (p) { setPin(p); load(p); } }, []);

  async function load(p = pin) {
    const r = await fetch("/api/admin/words", { headers: { "x-pin": p } });
    const j = await r.json();
    if (!r.ok) return setMsg(j.error);
    sessionStorage.setItem("wb-pin", p);
    setRows(j.words);
    setMsg("");
  }
  async function call(method: string, body: object) {
    const r = await fetch("/api/admin/words", { method, headers: { "x-pin": pin, "content-type": "application/json" }, body: JSON.stringify(body) });
    const j = await r.json();
    setMsg(r.ok ? "✅ Saved" : "⚠️ " + j.error);
    if (r.ok) load();
    return r.ok;
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const ok = editing === null ? await call("POST", form) : await call("PUT", { ...form, index: editing });
    if (ok) { setForm(EMPTY); setEditing(null); }
  }
  function edit(r: Row) {
    setEditing(r.index);
    setForm({ ...r, synonyms: r.synonyms.join(", "), antonyms: r.antonyms.join(", "), sentences: r.sentences.join("\n") });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (!rows)
    return (
      <PageFrame title="⚙️ Manage words">
        <form className="panel" onSubmit={(e) => { e.preventDefault(); load(); }}>
          <h2>Enter teacher PIN</h2>
          <input type="password" value={pin} onChange={(e) => setPin(e.target.value)} autoFocus />{" "}
          <button className="btn primary">Open</button> {msg && <span style={{ color: "var(--bad)" }}>{msg}</span>}
        </form>
      </PageFrame>
    );

  const f = (k: keyof Form, label: string, area = false, ph = "") => (
    <label>
      {label}
      {area ? <textarea rows={3} value={form[k]} placeholder={ph} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
        : <input value={form[k]} placeholder={ph} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />}
    </label>
  );
  const upcoming = rows.filter((r) => !r.locked);
  const nextDate = rows.length ? rows[rows.length - 1].date : "";

  return (
    <PageFrame title="⚙️ Manage words">
      <p className="small"><Link href="/admin/activities">🎨 Manage language activities →</Link> · <Link href="/admin/news">🗞️ Manage newsletter →</Link> · <Link href="/admin/analytics">📊 Analytics →</Link></p>
      <form className="panel" onSubmit={submit}>
        <h2>{editing === null ? `➕ Add a new word (${rows.length}/366 days filled)` : `✏️ Edit Day ${editing + 1}`}</h2>
        <div className="form-grid">
          {f("word", "Word *")}
          <label>Level
            <select value={form.level} onChange={(e) => setForm({ ...form, level: Number(e.target.value) })}>
              {LEVEL_LIST.map((l) => <option key={l} value={l}>Level {l} · {LEVELS[l].en} · {LEVELS[l].te}</option>)}
            </select>
          </label>
          {f("pos", "Part of speech")}{f("ipa", "IPA", false, "/ˈɒp.jʊ.lənt/")}{f("easy", "Easy spelling (stress in CAPS)", false, "OP-yoo-lunt")}
          {f("meaning", "Meaning *")}{f("telugu", "Telugu meaning")}{f("teluguSay", "Pronunciation in Telugu script")}{f("emoji", "Emoji")}
          {f("synonyms", "Synonyms (comma separated)")}{f("antonyms", "Antonyms (comma separated)")}{f("sentences", "Sentences (one per line)", true)}{f("tip", "Memory trick", true)}
        </div>
        <div className="actions">
          <button className="btn primary">{editing === null ? "Add word" : "Save changes"}</button>
          {editing !== null && <button type="button" className="btn" onClick={() => { setEditing(null); setForm(EMPTY); }}>Cancel</button>}
          <span>{msg}</span>
        </div>
      </form>

      <div className="panel">
        <h2>Upcoming words ({upcoming.length})</h2>
        <p className="muted small">These are not published yet, so you can edit, reorder or remove them. Each one goes live automatically at 12:00 AM on its date. Published days are locked so the history never changes.</p>
        <table>
          <thead><tr><th>Day</th><th>Date</th><th>Word</th><th>Meaning</th><th /></tr></thead>
          <tbody>
            {upcoming.map((r) => (
              <tr key={r.index}>
                <td>#{r.index + 1}</td><td>{prettyDate(r.date)}</td><td><b>{r.emoji} {r.word}</b> <span className={`lvl-tag ${LEVELS[r.level].cls}`}>L{r.level} {LEVELS[r.level].en}</span></td><td className="muted">{r.meaning}</td>
                <td style={{ whiteSpace: "nowrap" }}>
                  <button className="btn" onClick={() => call("PUT", { index: r.index, move: "up" })}>↑</button>{" "}
                  <button className="btn" onClick={() => call("PUT", { index: r.index, move: "down" })}>↓</button>{" "}
                  <button className="btn" onClick={() => edit(r)}>Edit</button>{" "}
                  <button className="btn" onClick={() => confirm(`Remove “${r.word}”?`) && call("PUT", { index: r.index, remove: true })}>✕</button>
                </td>
              </tr>
            ))}
            {!upcoming.length && <tr><td colSpan={5} className="muted">No upcoming words! Add words above — the next one will be for the day after {nextDate && prettyDate(nextDate)}.</td></tr>}
          </tbody>
        </table>
        <p><button className="btn" onClick={() => setShowPast(!showPast)}>{showPast ? "Hide" : "Show"} published days ({rows.length - upcoming.length})</button></p>
        {showPast && (
          <table><tbody>
            {rows.filter((r) => r.locked).reverse().map((r) => (
              <tr key={r.index}><td>#{r.index + 1}</td><td>{prettyDate(r.date)}</td><td><Link href={`/day/${r.date}`}>{r.word}</Link></td><td>🔒</td></tr>
            ))}
          </tbody></table>
        )}
      </div>
    </PageFrame>
  );
}
