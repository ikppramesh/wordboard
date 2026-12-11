"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import type { DaySummary, DayWord } from "@/lib/types";
import { AUTHOR, SITE_NAME_EN, SITE_NAME_TE, addDays, dayColour, prettyDate } from "@/lib/dates";
import { useCourse } from "./CourseContext";
import NextWord from "./NextWord";
import { learnedOn, lvKey, useProgress } from "@/lib/progress";
import { speak } from "@/lib/speech";
import { JoinClass } from "./Sidebar";
import Board, { SECTION_COUNT } from "./Board";
import dynamic from "next/dynamic";
import Contact from "./Contact";
import Tabs from "./Tabs";
import SiteHeader from "./SiteHeader";
import NavButtons from "./NavButtons";
import { downloadCard } from "./shareCard";
import LevelTabs from "./LevelTabs";
import WordBuddy from "./WordBuddy";
import { atLevel, useLevelChoice } from "@/lib/levelChoice";
import type { Level } from "@/lib/levels";
import { LEVELS } from "@/lib/levels";

// The quiz code loads only when a student opens it.
const Quiz = dynamic(() => import("./Quiz"), { ssr: false, loading: () => <p className="muted small">Loading quiz…</p> });

type Mode = "student" | "teacher";

/** The Word of the Day page: the chosen level's word (L1, L2 or L3), with the level switcher above it. */
export default function DayView({ words, days, display }: { words: Record<Level, DayWord | null>; days: DaySummary[]; display: boolean }) {
  const [level, setLevel] = useLevelChoice();
  const w = words[level];
  const levelDays = useMemo(() => atLevel(days, level), [days, level]);
  // Chips and links find a word at any level, so index every day's words, not just this level's.
  const wordIndex = useMemo(() => Object.fromEntries(days.flatMap((d) => Object.values(d.words).map((x) => [x!.word.toLowerCase(), d.date]))), [days]);
  const tabs = display ? null : <LevelTabs level={level} onChange={setLevel} />;
  if (!w)
    return (
      <div className="day-page main" style={{ ["--hero-bg" as string]: "#5c6bd8" }}>
        {tabs}
        <div className="panel">
          <h2>✍️ Not added yet</h2>
          <p>The {LEVELS[level].en} ({LEVELS[level].te}) word for this day has not been added yet. Try another level above, or check back later.</p>
        </div>
      </div>
    );
  return <DayBody w={w} words={words} level={level} days={levelDays} display={display} wordIndex={wordIndex} levelTabs={tabs} />;
}

function DayBody({ w, words, level, days, display, wordIndex, levelTabs }: { w: DayWord; words: Record<Level, DayWord | null>; level: Level; days: DaySummary[]; display: boolean; wordIndex: Record<string, string>; levelTabs: React.ReactNode }) {
  const router = useRouter();
  const { progress, ready, markLearned, saveQuiz, setStudent } = useProgress();
  const [joinOpen, setJoinOpen] = useState(false);
  const [mode, setMode] = useState<Mode>("student");
  const [revealed, setRevealed] = useState(SECTION_COUNT);
  const [quiz, setQuiz] = useState(false);
  const { today } = useCourse();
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

  // At 6:00 AM IST the course day changes. A page still on the old word moves to the new one.
  const shownToday = useRef(today);
  useEffect(() => {
    if (shownToday.current === today) return;
    shownToday.current = today;
    if (w.date === addDays(today, -1)) router.push("/day/today");
    else router.refresh();
  }, [today, w.date, router]);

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

  // Swipe left/right on phones to move between days
  const [touch, setTouch] = useState<{ x: number; y: number } | null>(null);
  function onTouchEnd(e: React.TouchEvent) {
    if (!touch) return;
    const dx = e.changedTouches[0].clientX - touch.x, dy = e.changedTouches[0].clientY - touch.y;
    setTouch(null);
    if (Math.abs(dx) < 70 || Math.abs(dy) > 50) return;
    if (dx < 0 && newer) router.push(`/day/${newer.date}`);
    if (dx > 0 && older) router.push(`/day/${older.date}`);
  }

  const pos = days.findIndex((d) => d.date === w.date);
  const newer = pos > 0 ? days[pos - 1] : null;
  const older = pos >= 0 && pos < days.length - 1 ? days[pos + 1] : null;
  const nextMissed = ready ? [...days].reverse().find((d) => d.date !== w.date && d.date !== today && !learnedOn(progress, d.date, level)) : undefined;
  const learned = learnedOn(progress, w.date, level);
  const colour = dayColour(w.day);

  return (
    <div className="main day-page" style={{ ["--hero-bg" as string]: colour }}>
        {!display && <SiteHeader className="desk-header" />}

        {!display && <Tabs active="words" />}
        {!display && (
          <nav className="quick-links tiles" aria-label="Quick links">
            <button type="button" className="ql" aria-expanded={joinOpen} onClick={() => setJoinOpen((o) => !o)}>
              <span className="ql-ic" aria-hidden="true">🏫</span><span className="ql-txt">Join your class <span className="te">తరగతిలో చేరండి</span></span>
            </button>
            <Link className="ql" href="/newsletter">
              <span className="ql-ic" aria-hidden="true">📰</span><span className="ql-txt">Educational Magazine <span className="te">విద్యా వికాస పత్రిక</span></span>
            </Link>
            <Link className="ql" href="/activities">
              <span className="ql-ic" aria-hidden="true">🎨</span><span className="ql-txt">Children Activities <span className="te">పిల్లల కార్యకలాపాలు</span></span>
            </Link>
            <Link className="ql" href="/ai-knowledge">
              <span className="ql-ic" aria-hidden="true">🧠</span><span className="ql-txt">AI Knowledge Center <span className="te">AI జ్ఞాన కేంద్రం</span></span>
            </Link>
            <Link className="ql" href="/catch-up">
              <span className="ql-ic" aria-hidden="true">🧭</span><span className="ql-txt">Catch up on missed days <span className="te">మిస్ అయిన రోజులు</span></span>
            </Link>
          </nav>
        )}
        {!display && joinOpen && <div className="join-panel"><JoinClass student={progress.student} onJoin={setStudent} startOpen /></div>}
        <div className="daystrip">
          <span className={`pill`}>{isToday ? "🟢 Today" : "📅"} · {prettyDate(w.date, { weekday: "short", day: "numeric", month: "short" })}<span className="long"> {w.date.slice(0, 4)}</span></span>
          <span className="pill long">Day {w.day} of 366</span>
          {ready && learned && <span className="pill">✓ Learned{progress.quiz[lvKey(w.date, level)] !== undefined ? ` · quiz ${progress.quiz[lvKey(w.date, level)]}/5` : ""}</span>}
          <span className="spacer" />
          <div className="mode" role="tablist" aria-label="Learning mode">
            <button className={mode === "teacher" ? "on" : ""} onClick={() => setMode("teacher")}>👩‍🏫 Teacher<span className="long">-led</span></button>
            <button className={mode === "student" ? "on" : ""} onClick={() => setMode("student")}>🧑‍🎓 Student<span className="long">-led</span></button>
          </div>
        </div>

        {!isToday && (
          <div className="banner">
            <span>📅 Viewing <b>{prettyDate(w.date)}</b>. Absent that day? Learn it now — it counts for that date.</span>
            <span className="spacer" />
            <Link className="btn" href="/day/today">Go to today ▶</Link>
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

        {levelTabs}
        <div onTouchStart={(e) => setTouch({ x: e.touches[0].clientX, y: e.touches[0].clientY })} onTouchEnd={onTouchEnd}>
        <Board w={w} wordIndex={wordIndex} revealed={revealed} onSpoke={() => markLearned(w.date, level)} />
        </div>
        <p className="swipe-hint">👆 Swipe the board left / right to change day</p>
        <WordBuddy w={w} words={words} />

        {mode === "student" && (
          <>
            <div className="actions student-actions">
              <button className="btn primary" onClick={() => setQuiz((q) => !q)}>{quiz ? "Hide quiz" : "📝 Take the quiz"}</button>
              <button className={`btn ${learned ? "good" : ""}`} onClick={() => markLearned(w.date, level)}>{learned ? "✓ Learned" : "☑️ I learned this word"}</button>
              <button className="btn" onClick={() => downloadCard(w)}>🖼️ Download card</button>
              <button className="btn" onClick={() => downloadCard(w, "png", true)}>📤 Share card</button>
              <button className="btn" onClick={() => downloadCard(w, "pdf")}>📄 Download PDF</button>
              <a className="btn" target="_blank" rel="noreferrer"
                href={`https://wa.me/?text=${encodeURIComponent(`📘 Word of the Day (${prettyDate(w.date)}): ${w.word.toUpperCase()} — ${w.meaning}\nLearn here: ${typeof window !== "undefined" ? location.origin : ""}/day/${w.date}`)}`}>
                💬 Share on WhatsApp
              </a>
              {nextMissed && <Link className="btn" href={`/day/${nextMissed.date}`}>🧭 Next missed day: {nextMissed.word}</Link>}
            </div>
            {quiz && <Quiz w={w} pool={days} onDone={(s) => saveQuiz(w.date, s, level)} />}
          </>
        )}

        <div className="actions daynav">
          {older ? <Link className="btn" href={`/day/${older.date}`}>◀ Previous day · {older.word}</Link> : <span />}
          <span className="spacer" />
          {newer && <Link className="btn" href={`/day/${newer.date}`}>Next day · {newer.word} ▶</Link>}
        </div>
        {!display && (
          <nav className="bottom-bar" aria-label="Quick actions">
            {older ? <Link href={`/day/${older.date}`} aria-label="Previous day">◀<small>Prev</small></Link> : <span className="off">◀<small>Prev</small></span>}
            <button onClick={() => speak(w.word, 0.85)}>🔊<small>Listen</small></button>
            <button onClick={() => { setMode("student"); setQuiz(true); setTimeout(() => document.getElementById("quiz")?.scrollIntoView({ behavior: "smooth" }), 50); }}>📝<small>Quiz</small></button>
            <button className={learned ? "on" : ""} onClick={() => markLearned(w.date, level)}>{learned ? "✅" : "☑️"}<small>{learned ? "Done" : "Learned"}</small></button>
            {newer ? <Link href={`/day/${newer.date}`} aria-label="Next day">▶<small>Next</small></Link> : <span className="off">▶<small>Next</small></span>}
          </nav>
        )}
        <div className="mobile-contact"><Contact compact /></div>
        <p className="muted small foot-note" style={{ maxWidth: 980 }}>
          A new word appears automatically every day at 6:00 AM (India time). <NextWord /> · AI for Better Life · Author: <b>{AUTHOR}</b>
        </p>
    </div>
  );
}
