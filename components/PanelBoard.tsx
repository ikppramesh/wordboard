"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { DaySummary, DayWord } from "@/lib/types";
import { SITE_NAME_EN, SITE_NAME_TE, addDays, prettyDate } from "@/lib/dates";
import { LEVELS, LEVEL_LIST, type Level } from "@/lib/levels";
import { useProgress } from "@/lib/progress";
import { speak } from "@/lib/speech";
import { Easy, SECTION_COUNT, useSayIt } from "./Board";
import { useCourse } from "./CourseContext";
import WordBuddy from "./WordBuddy";

/* Older panel browsers only know the webkit names. */
type FsDoc = Document & { webkitFullscreenElement?: Element; webkitExitFullscreen?: () => void };
type FsEl = HTMLElement & { webkitRequestFullscreen?: () => void };
const isFull = () => Boolean(document.fullscreenElement || (document as FsDoc).webkitFullscreenElement);
async function enterFull() {
  const el = document.documentElement as FsEl;
  try { if (el.requestFullscreen) await el.requestFullscreen(); else el.webkitRequestFullscreen?.(); } catch { /* the browser said no: the view still fills the window */ }
}
async function leaveFull() {
  const d = document as FsDoc;
  try { if (isFull()) { if (d.exitFullscreen) await d.exitFullscreen(); else d.webkitExitFullscreen?.(); } } catch { /* ignore */ }
}

/** Opens the classroom panel view, in full screen (browsers allow full screen only from a tap). */
export function PanelLink({ date, className }: { date: string; className?: string }) {
  return <Link className={className} href={`/day/${date}?display=1`} onClick={() => { enterFull(); }}>📺 Classroom panel</Link>;
}

/**
 * The word board for interactive flat panels and smart boards. It always fills the screen without scrolling:
 * every size is a multiple of --u (see .pb in globals.css), so 1080p, 4K, landscape and portrait look the same.
 * Everything works by touch: tap a card to reveal it, big buttons along the bottom.
 */
export default function PanelBoard({ words, level, setLevel, days }: { words: Record<Level, DayWord | null>; level: Level; setLevel: (l: Level) => void; days: DaySummary[] }) {
  const any = words[level] ?? words[1] ?? words[2] ?? words[3];
  if (!any) return null; // the page shows its own message when a day has no words
  const w = words[level] ?? any;
  return <Panel key={`${w.date}-${w.level}`} w={w} words={words} setLevel={setLevel} days={days} />;
}

function Panel({ w, words, setLevel, days }: { w: DayWord; words: Record<Level, DayWord | null>; setLevel: (l: Level) => void; days: DaySummary[] }) {
  const router = useRouter();
  const { today } = useCourse();
  const { markLearned } = useProgress();
  const { mic, listening, canMic, sayIt } = useSayIt(w, () => markLearned(w.date, w.level));
  const [shown, setShown] = useState<number[]>([0]); // sections the class can see; the word is always there
  const [full, setFull] = useState(false);
  const has = (n: number) => shown.includes(n);
  const open = (n: number) => setShown((s) => (s.includes(n) ? s : [...s, n]));
  const next = () => setShown((s) => { const n = Array.from({ length: SECTION_COUNT }, (_, i) => i).find((i) => !s.includes(i)); return n === undefined ? s : [...s, n]; });
  const back = () => setShown((s) => (s.length > 1 ? s.slice(0, -1) : s));
  const all = shown.length >= SECTION_COUNT;

  useEffect(() => {
    const onFull = () => setFull(isFull());
    onFull();
    document.addEventListener("fullscreenchange", onFull);
    document.addEventListener("webkitfullscreenchange", onFull);
    // Clickers and keyboards: Space / → / Page Down = next, ← / Page Up = back.
    const onKey = (e: KeyboardEvent) => {
      if (/^(INPUT|TEXTAREA|BUTTON)$/.test((e.target as HTMLElement).tagName) && e.key === " ") return;
      if ((e.target as HTMLElement).tagName === "INPUT") return;
      if ([" ", "ArrowRight", "PageDown"].includes(e.key)) { e.preventDefault(); next(); }
      if (["ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); back(); }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("fullscreenchange", onFull);
      document.removeEventListener("webkitfullscreenchange", onFull);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  // The panel must not go to sleep in the middle of a lesson.
  useEffect(() => {
    let lock: { release: () => Promise<void> } | undefined;
    let gone = false;
    const get = async () => {
      if (document.visibilityState !== "visible") return;
      try { const l = await navigator.wakeLock?.request("screen"); if (gone) l?.release(); else lock = l; } catch { /* not supported */ }
    };
    get();
    document.addEventListener("visibilitychange", get);
    return () => { gone = true; document.removeEventListener("visibilitychange", get); lock?.release().catch(() => {}); };
  }, []);

  // A panel left open overnight moves to the new word at 6:00 AM IST.
  const before = useRef(today);
  useEffect(() => {
    if (before.current === today) return;
    before.current = today;
    if (w.date === addDays(today, -1)) router.push(`/day/${today}?display=1`);
  }, [today, w.date, router]);

  const pos = days.findIndex((d) => d.date === w.date);
  const newer = pos > 0 ? days[pos - 1] : null;
  const older = pos >= 0 && pos < days.length - 1 ? days[pos + 1] : null;
  const goDay = (d: DaySummary | null) => d && router.push(`/day/${d.date}?display=1`);

  const card = (n: number, cls: string, label: string, te: string, body: React.ReactNode) =>
    has(n) ? (
      <section className={`pb-card ${cls} open`}><h2>{label} <span className="te">{te}</span></h2><div className="pb-body">{body}</div></section>
    ) : (
      <button type="button" className={`pb-card ${cls}`} onClick={() => open(n)}><h2>{label} <span className="te">{te}</span></h2><span className="pb-tap">👆 Tap to show</span></button>
    );
  const chips = (list: string[]) => <div className="pb-chips">{list.map((x) => <button type="button" key={x} onClick={() => speak(x)}>{x} <small>🔊</small></button>)}</div>;

  return (
    <div className="pb">
      <header className="pb-top">
        <img src="/logo.webp" alt="" />
        <b><span className="te">{SITE_NAME_TE}</span> {SITE_NAME_EN}</b>
        <span className="pb-day">Day {w.day} · {prettyDate(w.date, { weekday: "short", day: "numeric", month: "short" })}</span>
        <div className="pb-levels" role="tablist" aria-label="Word level">
          {LEVEL_LIST.map((l) => <button key={l} type="button" role="tab" aria-selected={l === w.level} disabled={!words[l]} className={`${LEVELS[l].cls}${l === w.level ? " on" : ""}`} onClick={() => setLevel(l)}>L{l} {LEVELS[l].en}</button>)}
        </div>
      </header>

      <main className="pb-main">
        <div className="pb-left">
          <div className="pb-emoji" aria-hidden>{w.emoji}</div>
          <h1 style={{ ["--n" as string]: Math.max(w.word.length, 5) }}>{w.word.charAt(0).toUpperCase() + w.word.slice(1)}</h1>
          <div className="pb-voice">
            <button type="button" onClick={() => speak(w.word, 0.85)}>🔊 Listen</button>
            <button type="button" onClick={() => speak(w.word, 0.45)}>🐢 Slow</button>
            {canMic && <button type="button" onClick={sayIt} disabled={listening}>{listening ? "🎙️ Listening…" : "🎤 Say it"}</button>}
          </div>
          {mic && <p className={`pb-mic ${mic.ok ? "ok" : ""}`}>{mic.ok ? "✅ Excellent! Well said." : mic.msg}</p>}
          {card(1, "c-cyan", "Pronunciation", "ఉచ్చారణ", <><span className="ipa">{w.ipa}</span> · <Easy text={w.easy} /><div className="te">{w.teluguSay}</div></>)}
          {card(2, "c-orange", "Part of speech", "భాషాభాగం", w.pos)}
          {card(7, "c-purple", "Memory trick", "గుర్తుంచుకోండి", <span className="pb-tip">💡 {w.tip}</span>)}
        </div>
        <div className="pb-right">
          {card(3, "c-green", "Meaning", "అర్థం", <>{w.meaning}<div className="te pb-te">{w.telugu}</div></>)}
          <div className="pb-two">
            {card(4, "c-pink", "Synonyms", "సమానార్థకాలు", chips(w.synonyms))}
            {card(5, "c-cyan", "Antonyms", "వ్యతిరేకాలు", chips(w.antonyms))}
          </div>
          {card(6, "c-yellow pb-sents", "Sentences", "వాక్యాలు", w.sentences.map((s) => <button type="button" className="pb-sent" key={s} onClick={() => speak(s, 0.85)}><span aria-hidden>🔊</span> {s}</button>))}
        </div>
      </main>

      <nav className="pb-bar" aria-label="Panel controls">
        <button type="button" onClick={() => goDay(older)} disabled={!older} aria-label="Previous day">⏪<small>Prev day</small></button>
        <button type="button" onClick={() => goDay(newer)} disabled={!newer} aria-label="Next day">⏩<small>Next day</small></button>
        <button type="button" onClick={back} disabled={shown.length < 2}>◀<small>Back</small></button>
        <button type="button" className="go" onClick={next} disabled={all}>{all ? "All shown ✓" : <>Next ▶ <i>{shown.length}/{SECTION_COUNT}</i></>}</button>
        <button type="button" onClick={() => setShown(all ? [0] : Array.from({ length: SECTION_COUNT }, (_, i) => i))}>{all ? "🔄" : "👁️"}<small>{all ? "Start again" : "Show all"}</small></button>
        <button type="button" onClick={() => (full ? leaveFull() : enterFull())}>⛶<small>{full ? "Small screen" : "Full screen"}</small></button>
        <button type="button" onClick={() => { leaveFull(); router.push(`/day/${w.date}`); }}>✕<small>Exit</small></button>
      </nav>
      <WordBuddy w={w} words={words} />
    </div>
  );
}
