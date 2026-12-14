"use client";
import Link from "next/link";
import { OPEN_CLASSES, openClassCode, openClassNumber } from "@/lib/classes";
import Contact from "./Contact";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { DaySummary } from "@/lib/types";
import { AUTHOR, SITE_NAME_EN, SITE_NAME_TE, TAGLINE, SUBTITLE, prettyDate } from "@/lib/dates";
import { useCourse } from "./CourseContext";
import { learnedOn, streak, useProgress } from "@/lib/progress";
import { LEVELS, LEVEL_LIST, type Level } from "@/lib/levels";
import { useLevelChoice } from "@/lib/levelChoice";

type Filter = "all" | Level;

/** The day history: every day with its three words (one line per level). Search and level chips narrow it down. */
export default function Sidebar({ days, current, open, onClose, mini, onToggleMini }: { days: DaySummary[]; current: string; open: boolean; onClose: () => void; mini: boolean; onToggleMini: () => void }) {
  const { progress, ready } = useProgress();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [, setLevel] = useLevelChoice(); // tapping a level line opens that day at that level
  const router = useRouter();
  const { today } = useCourse();
  const s = q.trim().toLowerCase();
  const levels: Level[] = filter === "all" ? LEVEL_LIST : [filter];

  // each day with the lines that match the chips and the search (a word at any level can match)
  const rows = useMemo(
    () =>
      days
        .map((d) => ({
          d,
          lines: levels.flatMap((lv) => {
            const x = d.words[lv];
            if (!x) return [];
            if (s && !x.word.toLowerCase().includes(s) && !x.meaning.toLowerCase().includes(s)) return [];
            return [{ lv, word: x.word }];
          }),
        }))
        .filter((r) => r.lines.length > 0),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [days, filter, s],
  );

  const groups = useMemo(() => {
    const m = new Map<string, typeof rows>();
    for (const r of rows) {
      const k = prettyDate(r.d.date, { month: "long", year: "numeric" });
      if (!m.has(k)) m.set(k, []);
      m.get(k)!.push(r);
    }
    return [...m.entries()];
  }, [rows]);

  const learnedCount = days.filter((d) => learnedOn(progress, d.date)).length;
  const missed = days.filter((d) => d.date !== today && !learnedOn(progress, d.date)).length;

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
          {!mini && <div className="brand-subtitle">✨ {SUBTITLE}</div>}
          <div className="brand-tag">{TAGLINE}</div>
          <div className="author-side">✍️ Created by <b>{AUTHOR}</b></div>
          <div className="side-stats">
            <div><b>{ready ? streak(progress, today, days.at(-1)?.date) : "–"}🔥</b>streak</div>
            <div><b>{ready ? learnedCount : "–"}</b>learned</div>
            <div><b>{ready ? missed : "–"}</b>missed</div>
          </div>
          <input type="search" placeholder="Search a word (any level)…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search words" />
          <div className="lvl-filter" role="group" aria-label="Show level">
            <button className={filter === "all" ? "on" : ""} onClick={() => setFilter("all")} aria-pressed={filter === "all"}>All</button>
            {LEVEL_LIST.map((l) => (
              <button key={l} className={`${LEVELS[l].cls} ${filter === l ? "on" : ""}`} onClick={() => setFilter(l)} aria-pressed={filter === l} title={`Level ${l} · ${LEVELS[l].en}`}>
                L{l}
              </button>
            ))}
          </div>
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
              {list.map(({ d, lines }) => {
                const isToday = d.date === today;
                return (
                  <div key={d.date} className={`day-block ${d.date === current ? "active" : ""}`}>
                    <div className="day-head">
                      <span className="day-num">Day {d.day} · {prettyDate(d.date, { day: "numeric", month: "short" })}</span>
                      {isToday && <span className="d">🟢 Today</span>}
                    </div>
                    {lines.map((ln) => {
                      const done = ready && learnedOn(progress, d.date, ln.lv);
                      const cls = done ? "done" : isToday ? "now" : "miss";
                      const status = done ? "Learned" : isToday ? "Today" : "Missed";
                      return (
                        <Link
                          key={ln.lv}
                          href={`/day/${d.date}`}
                          onClick={() => { setLevel(ln.lv); onClose(); }}
                          title={`Day ${d.day} · Level ${ln.lv} · ${ln.word} · ${status}`}
                          className={`lv-line ${LEVELS[ln.lv].cls}`}
                        >
                          <span className={`mark ${ready ? cls : ""}`} title={status}>{ready ? (done ? "✓" : isToday ? "●" : "✗") : ""}</span>
                          <span className="lv-chip">L{ln.lv}</span>
                          <span className="w">{ln.word}</span>
                        </Link>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          ))}
          {!rows.length && <p className="muted small" style={{ padding: 10 }}>No words found.</p>}
        </nav>

        <div className="side-foot">
          <div className="lbl"><Contact compact /></div>
          <div className="muted small lbl" style={{ padding: "0 8px" }}>{SITE_NAME_EN} · © {AUTHOR}</div>
        </div>
      </aside>
    </>
  );
}

export function JoinClass({ student, onJoin, startOpen = false }: { student?: { name: string; classCode: string; id: string }; onJoin: (s: { name: string; classCode: string; id: string } | undefined) => void; startOpen?: boolean }) {
  const [open, setOpen] = useState(startOpen);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [byCode, setByCode] = useState(false);
  const [err, setErr] = useState("");

  if (student)
    return (
      <div className="join">
        🧑‍🎓 <b>{student.name}</b> · <b>{openClassNumber(student.classCode) ? `Class ${openClassNumber(student.classCode)}` : `class ${student.classCode}`}</b>{" "}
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
      {byCode ? (
        <input placeholder="Class code from teacher" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} required />
      ) : (
        <select aria-label="Class" value={code} onChange={(e) => setCode(e.target.value)} required>
          <option value="" disabled>Class</option>
          {OPEN_CLASSES.map((n) => <option key={n} value={openClassCode(n)}>Class {n}</option>)}
        </select>
      )}
      <button type="button" className="join-alt" onClick={() => { setByCode((v) => !v); setCode(""); setErr(""); }}>{byCode ? "Choose my class from the list" : "I have a code from my teacher"}</button>
      {err && <div style={{ color: "var(--bad)" }}>{err}</div>}
      <button className="btn primary" style={{ width: "100%", justifyContent: "center" }}>Join</button>
    </form>
  );
}
