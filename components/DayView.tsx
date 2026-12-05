"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { DaySummary, DayWord } from "@/lib/types";
import { AUTHOR, MOTTO, PILLARS, ROOM, SLOGAN, dayColour, msUntilNextISTMidnight, prettyDate, todayIST } from "@/lib/dates";
import { useProgress } from "@/lib/progress";
import Sidebar from "./Sidebar";
import Board, { SECTION_COUNT } from "./Board";
import Quiz from "./Quiz";
import { downloadCard } from "./shareCard";

type Mode = "student" | "teacher";

export default function DayView({ w, days, display }: { w: DayWord; days: DaySummary[]; display: boolean }) {
  const router = useRouter();
  const { progress, ready, markLearned, saveQuiz } = useProgress();
  const [menu, setMenu] = useState(false);
  const [mode, setMode] = useState<Mode>("student");
  const [revealed, setRevealed] = useState(SECTION_COUNT);
  const [quiz, setQuiz] = useState(false);
  const today = todayIST();
  const isToday = w.date === today;

  // Remember Teacher-led / Student-led choice
  useEffect(() => {
    const m = display ? "teacher" : (localStorage.getItem("wordboard-mode") as Mode) || "student";
    setMode(m);
  }, [display]);
  useEffect(() => {
    localStorage.setItem("wordboard-mode", mode);
    setRevealed(mode === "teacher" ? 1 : SECTION_COUNT);
    setQuiz(false);
  }, [mode, w.date]);

  // Daily refresh: at midnight IST move to the new day automatically
  useEffect(() => {
    const t = setTimeout(() => {
      if (isToday) router.push(`/day/${todayIST()}`);
      router.refresh();
    }, msUntilNextISTMidnight());
    const onFocus = () => todayIST() !== today && router.refresh();
    window.addEventListener("focus", onFocus);
    return () => { clearTimeout(t); window.removeEventListener("focus", onFocus); };
  }, [isToday, today, router]);

  // Teacher-led: Space / → reveals next section, ← hides
  useEffect(() => {
    if (mode !== "teacher") return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === "INPUT") return;
      if (e.key === " " || e.key === "ArrowRight") { e.preventDefault(); setRevealed((r) => Math.min(SECTION_COUNT, r + 1)); }
      if (e.key === "ArrowLeft") setRevealed((r) => Math.max(1, r - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode]);

  const wordIndex = useMemo(() => Object.fromEntries(days.map((d) => [d.word.toLowerCase(), d.date])), [days]);
  const pos = days.findIndex((d) => d.date === w.date);
  const newer = pos > 0 ? days[pos - 1] : null;
  const older = pos >= 0 && pos < days.length - 1 ? days[pos + 1] : null;
  const nextMissed = ready ? [...days].reverse().find((d) => d.date !== w.date && d.date !== today && !progress.learned[d.date]) : undefined;
  const learned = progress.learned[w.date];
  const colour = dayColour(w.day);

  return (
    <div className={`shell ${display ? "display" : ""}`} style={{ ["--hero-bg" as string]: colour }}>
      {!display && <Sidebar days={days} current={w.date} open={menu} onClose={() => setMenu(false)} />}
      <main className="main" style={display ? { gridColumn: "1 / -1" } : undefined}>
        {!display && (
          <header className="hero banner-hero">
            <div className="hero-blob a" />
            <div className="robot" aria-hidden>🤖</div>
            <div className="hero-top">
              <button className="btn menu-btn" onClick={() => setMenu(true)} aria-label="Open day history">☰ Days</button>
              <span className="room">{ROOM}</span>
            </div>
            <h1 className="ai-title">
              Artificial <span className="red">Intelligence (AI)</span>
              <br />for Better Life
            </h1>
            <div className="slogan">{SLOGAN}</div>
            <div className="author">
              <span className="av">MV</span>
              <span><small>Author</small><b>{AUTHOR}</b></span>
            </div>{" "}
            <span className="motto">{MOTTO.join(" ")}</span>
            <div className="pillars">{PILLARS.map(([e, t]) => <span key={t}>{e} {t}</span>)}</div>
          </header>
        )}

        <div className="daystrip">
          <span className={`pill`}>{isToday ? "🟢 Today" : "📅 Past day"} · {prettyDate(w.date)}</span>
          <span className="pill">Day {w.day} of 366</span>
          {ready && learned && <span className="pill">✓ Learned{progress.quiz[w.date] !== undefined ? ` · quiz ${progress.quiz[w.date]}/5` : ""}</span>}
          <span className="spacer" />
          <div className="mode" role="tablist" aria-label="Learning mode">
            <button className={mode === "teacher" ? "on" : ""} onClick={() => setMode("teacher")}>👩‍🏫 Teacher-led</button>
            <button className={mode === "student" ? "on" : ""} onClick={() => setMode("student")}>🧑‍🎓 Student-led</button>
          </div>
        </div>

        {!isToday && (
          <div className="banner">
            📅 You are viewing <b>{prettyDate(w.date)}</b>. Absent that day? Learn it now — it counts for that date.
            <span className="spacer" />
            <Link className="btn" href={`/day/${today}`}>Go to today ▶</Link>
          </div>
        )}

        {mode === "teacher" && (
          <div className="teach-bar">
            <button className="btn primary" onClick={() => setRevealed((r) => Math.min(SECTION_COUNT, r + 1))} disabled={revealed >= SECTION_COUNT}>Reveal next ▶</button>
            <button className="btn" onClick={() => setRevealed(SECTION_COUNT)}>Show all</button>
            <button className="btn" onClick={() => setRevealed(1)}>Reset</button>
            <Link className="btn" href={display ? `/day/${w.date}` : `/day/${w.date}?display=1`}>{display ? "⤢ Exit full screen" : "📺 Smart-board view"}</Link>
            <span className="muted small">Step {revealed}/{SECTION_COUNT} · tip: press Space or → to reveal</span>
          </div>
        )}

        <Board w={w} wordIndex={wordIndex} revealed={revealed} onSpoke={() => markLearned(w.date)} />

        {mode === "student" && (
          <>
            <div className="actions">
              <button className="btn primary" onClick={() => setQuiz((q) => !q)}>{quiz ? "Hide quiz" : "📝 Take the quiz"}</button>
              <button className={`btn ${learned ? "good" : ""}`} onClick={() => markLearned(w.date)}>{learned ? "✓ Learned" : "☑️ I learned this word"}</button>
              <button className="btn" onClick={() => downloadCard(w)}>🖼️ Download card</button>
              <a className="btn" target="_blank" rel="noreferrer"
                href={`https://wa.me/?text=${encodeURIComponent(`📘 Word of the Day (${prettyDate(w.date)}): ${w.word.toUpperCase()} — ${w.meaning}\nLearn here: ${typeof window !== "undefined" ? location.origin : ""}/day/${w.date}`)}`}>
                💬 Share on WhatsApp
              </a>
              {nextMissed && <Link className="btn" href={`/day/${nextMissed.date}`}>🧭 Next missed day: {nextMissed.word}</Link>}
            </div>
            {quiz && <Quiz w={w} pool={days} onDone={(s) => saveQuiz(w.date, s)} />}
          </>
        )}

        <div className="actions">
          {older ? <Link className="btn" href={`/day/${older.date}`}>◀ Previous day · {older.word}</Link> : <span />}
          <span className="spacer" />
          {newer && <Link className="btn" href={`/day/${newer.date}`}>Next day · {newer.word} ▶</Link>}
        </div>
        <p className="muted small" style={{ maxWidth: 980 }}>
          A new word appears automatically every day at 12:00 AM (India time). · {ROOM} · AI for Better Life · Author: <b>{AUTHOR}</b>
        </p>
      </main>
    </div>
  );
}
