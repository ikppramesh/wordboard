"use client";
import Link from "next/link";
import Contact from "./Contact";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { DaySummary } from "@/lib/types";
import { AUTHOR, SITE_NAME_EN, SITE_NAME_TE, TAGLINE, prettyDate, todayIST } from "@/lib/dates";
import { streak, useProgress } from "@/lib/progress";
import { LEVELS, LEVEL_LIST, type Level } from "@/lib/levels";

export default function Sidebar({ days, current, open, onClose, mini, onToggleMini }: { days: DaySummary[]; current: string; open: boolean; onClose: () => void; mini: boolean; onToggleMini: () => void }) {
  const { progress, ready, setStudent } = useProgress();
  const [q, setQ] = useState("");
  const [level, setLevel] = useState<Level | 0>(0); // 0 = all levels
  const router = useRouter();
  const today = todayIST();

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return days.filter((d) => (!level || d.level === level) && (!s || d.word.toLowerCase().includes(s) || d.meaning.toLowerCase().includes(s)));
  }, [days, q, level]);

  const groups = useMemo(() => {
    const m = new Map<string, DaySummary[]>();
    for (const d of filtered) {
      const k = prettyDate(d.date, { month: "long", year: "numeric" });
      if (!m.has(k)) m.set(k, []);
      m.get(k)!.push(d);
    }
    return [...m.entries()];
  }, [filtered]);

  const learnedCount = days.filter((d) => progress.learned[d.date]).length;
  const missed = days.filter((d) => d.date !== today && !progress.learned[d.date]).length;

  return (
    <>
      {open && <div className="scrim" onClick={onClose} />}
      <aside className={`side ${open ? "open" : ""} ${mini ? "mini" : ""}`} aria-label="Day history">
        <div className="side-head">
          <div className="side-top">
            <Link href="/" className="brand">{mini ? <span className="te">నే</span> : <><span className="te">{SITE_NAME_TE}</span><small className="brand-en">{SITE_NAME_EN}</small></>}</Link>
            <button className="side-toggle desk-only" onClick={onToggleMini} title={mini ? "Expand menu" : "Collapse menu"} aria-label={mini ? "Expand menu" : "Collapse menu"}>{mini ? "»" : "«"}</button>
            <button className="side-toggle mob-only" onClick={onClose} aria-label="Close menu">✕</button>
          </div>
          <div className="brand-tag te">విద్యా వికాస మాస పత్రిక</div>
          <div className="brand-tag">{TAGLINE}</div>
          <div className="author-side">✍️ Created by <b>{AUTHOR}</b></div>
          <div className="side-stats">
            <div><b>{ready ? streak(progress) : "–"}🔥</b>streak</div>
            <div><b>{ready ? learnedCount : "–"}</b>learned</div>
            <div><b>{ready ? missed : "–"}</b>missed</div>
          </div>
          <input type="search" placeholder="Search a word…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search words" />
          {!mini && (
            <div className="lvl-filter" role="group" aria-label="Filter by level">
              <button className={level === 0 ? "on" : ""} onClick={() => setLevel(0)}>All</button>
              {LEVEL_LIST.map((l) => (
                <button key={l} className={`${LEVELS[l].cls} ${level === l ? "on" : ""}`} onClick={() => setLevel(l)} title={`Level ${l} · ${LEVELS[l].en}`}>
                  L{l} <span className="long">{LEVELS[l].en}</span>
                </button>
              ))}
            </div>
          )}
          <input
            type="date"
            aria-label="Go to date"
            min={days[days.length - 1]?.date}
            max={today}
            value={current}
            onChange={(e) => e.target.value && router.push(`/day/${e.target.value}`)}
          />
        </div>

        <nav className="day-list">
          {groups.map(([month, list]) => (
            <div key={month}>
              <div className="month">{month}</div>
              {list.map((d) => {
                const done = progress.learned[d.date];
                const isToday = d.date === today;
                const cls = done ? "done" : isToday ? "now" : "miss";
                return (
                  <Link key={d.date} href={`/day/${d.date}`} onClick={onClose} title={`#${d.day} ${d.word} · ${prettyDate(d.date)}`} className={`day ${d.date === current ? "active" : ""}`}>
                    <span className={`mark ${ready ? cls : ""}`} title={done ? "Learned" : isToday ? "Today" : "Missed"}>
                      {ready ? (done ? "✓" : isToday ? "●" : "✗") : ""}
                    </span>
                    <span className="day-text">
                      <div className="w">{d.word}</div>
                      <div className="d">{isToday ? "Today" : prettyDate(d.date, { weekday: "short", day: "numeric", month: "short" })} · <span className={`lvl-dot ${LEVELS[d.level].cls}`} title={`Level ${d.level} · ${LEVELS[d.level].en}`}>L{d.level}</span></div>
                    </span>
                    <span className="d day-num">#{d.day}</span>
                  </Link>
                );
              })}
            </div>
          ))}
          {!filtered.length && <p className="muted small" style={{ padding: 10 }}>No words found.</p>}
        </nav>

        <div className="side-foot">
          {!mini && <JoinClass student={progress.student} onJoin={setStudent} />}
          <Link href="/newsletter">📰<span className="lbl"> Newsletter / మాస పత్రిక</span></Link>
          <Link href="/activities">🎨<span className="lbl"> Language activities</span></Link>
          <Link href="/ai-knowledge">🧠<span className="lbl"> AI Knowledge Center</span></Link>
          <Link href="/catch-up">🧭<span className="lbl"> Catch up on missed days</span></Link>
          <Link href="/worksheet">🖨️<span className="lbl"> Weekly worksheet</span></Link>
          <Link href="/teacher">👩‍🏫<span className="lbl"> Teacher dashboard</span></Link>
          <Link href="/admin">⚙️<span className="lbl"> Manage words</span></Link>
          <Link href="/admin/news">🗞️<span className="lbl"> Manage newsletter</span></Link>
          <Link href="/admin/analytics">📊<span className="lbl"> Analytics</span></Link>
          <Link href="/admin/activities">🎨<span className="lbl"> Manage language activities</span></Link>
          <div className="lbl"><Contact compact /></div>
          <div className="muted small lbl" style={{ padding: "0 8px" }}>{SITE_NAME_EN} · © {AUTHOR}</div>
        </div>
      </aside>
    </>
  );
}

function JoinClass({ student, onJoin }: { student?: { name: string; classCode: string; id: string }; onJoin: (s: { name: string; classCode: string; id: string } | undefined) => void }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");

  if (student)
    return (
      <div className="join">
        🧑‍🎓 <b>{student.name}</b> · class <b>{student.classCode}</b>{" "}
        <button className="icon-btn mini" style={{ color: "var(--ink)" }} onClick={() => onJoin(undefined)}>leave</button>
      </div>
    );
  if (!open) return <a href="#" onClick={(e) => { e.preventDefault(); setOpen(true); }}>🏫 Join your class</a>;

  async function join(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    const r = await fetch("/api/join", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name, classCode: code }) });
    const j = await r.json();
    if (!r.ok) return setErr(j.error || "Could not join");
    onJoin(j.student);
  }
  return (
    <form className="join" onSubmit={join}>
      <b>Join your class</b>
      <input placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} required />
      <input placeholder="Class code from teacher" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} required />
      {err && <div style={{ color: "var(--bad)" }}>{err}</div>}
      <button className="btn primary" style={{ width: "100%", justifyContent: "center" }}>Join</button>
    </form>
  );
}
