"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { JoinClass } from "./Sidebar";
import { buildQuiz, type Q } from "./Quiz";
import SpellLog, { Marks, WrongList, fmtMarks } from "./SpellLog";
import { learnedOn, useProgress } from "@/lib/progress";
import { phaseAt, weekTimes } from "@/lib/weekly";
import { useLevelChoice } from "@/lib/levelChoice";
import { LEVELS, LEVEL_LIST, type Level } from "@/lib/levels";
import { speak, stopSpeaking } from "@/lib/speech";
import ClassBoard from "./ClassBoard";
import { printElement } from "@/lib/print";
import { saveReport } from "./reportCard";
import { WEEKLY_GRADE, WEEKLY_MARKS, coinsOf, type SpellAttempt, type SpellMark, type WrongAnswer } from "@/lib/spellbee";
import type { DayWord, DaySummary } from "@/lib/types";

const shuffle = <T,>(x: T[]) => {
  const a = [...x];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

/** 10 questions spread over the week's words: one question from each word in turn. */
function makeTest(words: DayWord[]): Q[] {
  if (!words.length) return [];
  const pool: DaySummary[] = words.map((w) => ({ date: w.date, day: w.day, word: w.word, meaning: w.meaning, words: {} }));
  const perWord = words.map((w) => shuffle(buildQuiz(w, pool)));
  const out: Q[] = [];
  for (let round = 0; out.length < WEEKLY_MARKS && round < 5; round++)
    for (const qs of shuffle(perWord)) if (qs[round] && out.length < WEEKLY_MARKS) out.push(qs[round]);
  return shuffle(out);
}

/** 1d 03h 12m 05s, counting down to a time. `serverNow` keeps it right even if the phone's clock is wrong. */
export function Countdown({ to, serverNow }: { to: number; serverNow: number }) {
  const offset = useRef(serverNow - Date.now());
  const [now, setNow] = useState(() => Date.now() + offset.current);
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now() + offset.current), 1000);
    return () => clearInterval(t);
  }, []);
  const s = Math.max(0, Math.floor((to - now) / 1000));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  const two = (n: number) => String(n).padStart(2, "0");
  return <b className="wk-timer" suppressHydrationWarning>{d > 0 ? `${d}d ` : ""}{two(h)}h {two(m)}m {two(s % 60)}s</b>;
}

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri"];

export default function WeeklyTest({ words, week, serverNow, forceOpen }: { words: Record<Level, DayWord[]>; week: string; serverNow: number; forceOpen: boolean }) {
  const offset = useRef(serverNow - Date.now());
  const [now, setNow] = useState(serverNow);
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now() + offset.current), 1000);
    return () => clearInterval(t);
  }, []);
  const times = weekTimes(week);
  const phase = forceOpen ? "open" : phaseAt(now, times);
  const { progress, ready, setStudent } = useProgress();
  const [level, setLevel] = useLevelChoice();
  const student = progress.student;
  const [marks, setMarks] = useState<SpellMark[]>([]);
  const [log, setLog] = useState<SpellAttempt[]>([]);
  const [reload, setReload] = useState(0);
  useEffect(() => () => stopSpeaking(), []); // leaving the page stops the voice
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (!student?.id) { setMarks([]); setLog([]); return; }
    fetch(`/api/spellbee?studentId=${encodeURIComponent(student.id)}`, { cache: "no-store" }).then((r) => r.json()).then((j) => {
      setMarks((j.marks ?? []).filter((m: SpellMark) => m.grade === WEEKLY_GRADE));
      setLog((j.log ?? []).filter((a: SpellAttempt) => a.grade === WEEKLY_GRADE));
    }).catch(() => {});
  }, [student?.id, reload]);

  const mine = marks.find((m) => m.area === week);
  const week0 = words[level];
  const byDate = new Map(week0.map((w) => [w.date, w]));

  if (started) return <Test key={level} words={week0} week={week} level={level} studentId={student?.id} studentName={student?.name} onDone={() => setReload((x) => x + 1)} onBack={() => setStarted(false)} />;

  return (
    <>
      {ready && (
        <div className="panel sb-me">
          {student ? (
            <p><b>🧑‍🎓 {student.name}</b> · this week’s marks: {mine ? <b className="sb-total"><Marks {...coinsOf(mine)} /> / {WEEKLY_MARKS}</b> : <b>not tried yet</b>}</p>
          ) : (
            <>
              <p>Join your class to <b>save your marks</b>. You can take the test without joining.</p>
              <JoinClass student={undefined} onJoin={setStudent} />
            </>
          )}
        </div>
      )}
      <div className="panel">
        <h2>Choose your level</h2>
        <div className="sb-tools">
          {LEVEL_LIST.map((l) => (
            <button key={l} type="button" className={`btn ${l === level ? "primary" : ""}`} onClick={() => setLevel(l)}>L{l} · {LEVELS[l].en}</button>
          ))}
        </div>
        <div className="wk-days" aria-label="This week">
          {times.days.map((d, i) => {
            const w = byDate.get(d);
            const done = !!w && ready && learnedOn(progress, d, level);
            return (
              <div key={d} className={`wk-day ${done ? "done" : ""} ${w ? "" : "later"}`}>
                <small>{DAY_NAMES[i]}</small>
                <b>{w ? w.word : "—"}</b>
                <span aria-hidden>{done ? "✅" : w ? "📚" : "🔒"}</span>
              </div>
            );
          })}
          <div className={`wk-day test ${phase === "open" ? "now" : ""}`}><small>Sat</small><b>Test</b><span aria-hidden>📝</span></div>
          <div className="wk-day results"><small>Sun</small><b>Results</b><span aria-hidden>🏆</span></div>
        </div>
        {phase === "learn" && (
          <p className="wk-banner">📚 Learn the words from Monday to Friday. The test opens on <b>Saturday at 00:00 (IST)</b>.<br />⏳ Opens in <Countdown to={times.opensAt} serverNow={serverNow} /></p>
        )}
        {phase === "open" && (
          <p className="wk-banner open">🟢 The test is open today! {!forceOpen && <>⏳ Closes in <Countdown to={times.closesAt} serverNow={serverNow} /></>}</p>
        )}
        {phase === "closed" && (
          <p className="wk-banner">🔒 This week’s test is closed. Your teacher gets the leaderboard on Sunday at 6:00 PM. Next test: Saturday.</p>
        )}
        <button className="btn primary sb-start" disabled={phase !== "open" || !week0.length} onClick={() => setStarted(true)}>{phase === "open" ? "🎯 Start the weekly test" : "🔒 Test opens on Saturday"}</button>
      </div>
      {student && (
        <div className="panel sb-history">
          <h2>📒 My weekly tests</h2>
          <SpellLog log={log} />
        </div>
      )}
      {student && <ClassBoard studentId={student.id} kind="weekly" reload={reload} />}
    </>
  );
}

function Test({ words, week, level, studentId, studentName, onDone, onBack }: { words: DayWord[]; week: string; level: Level; studentId?: string; studentName?: string; onDone: () => void; onBack: () => void }) {
  const make = () => makeTest(words);
  const [qs, setQs] = useState(make);
  const [n, setN] = useState(0);
  const [coins, setCoins] = useState({ gold: 0, silver: 0 });
  const [picked, setPicked] = useState<string | null>(null);
  const [hidden, setHidden] = useState<string[]>([]); // wrong options removed by the hint
  const [stopped, setStopped] = useState(false);
  const [saved, setSaved] = useState("");
  const wrongRef = useRef<WrongAnswer[]>([]);
  const coinRef = useRef({ gold: 0, silver: 0 });
  const answeredRef = useRef(0);
  const done = stopped || n >= qs.length;
  const q = qs[n];
  const hinted = hidden.length > 0;
  const options = useMemo(() => (q ? q.options : []), [q]);

  function choose(o: string) {
    if (picked !== null) return;
    setPicked(o);
    answeredRef.current += 1;
    if (o === q.answer) {
      const kind = hinted ? "silver" : "gold";
      coinRef.current = { ...coinRef.current, [kind]: coinRef.current[kind] + 1 };
      setCoins(coinRef.current);
      speak(hinted ? "Correct! Half a mark." : "Correct! One mark.");
    } else {
      wrongRef.current.push({ q: q.title.replace(/^🔊\s*/, ""), a: q.answer, given: o });
      speak("Not quite.");
    }
  }

  function hint() {
    if (picked !== null || hinted) return;
    setHidden(shuffle(options.filter((o) => o !== q.answer)).slice(0, 2));
  }

  function next() {
    setPicked(null);
    setHidden([]);
    if (n + 1 >= qs.length) { setN(qs.length); finish(); } else setN(n + 1);
  }

  function stop() {
    if (!answeredRef.current) return onBack();
    setStopped(true);
    finish();
  }

  async function finish() {
    const { gold, silver } = coinRef.current;
    speak(`You scored ${fmtMarks(gold + silver / 2)} out of ${qs.length}`);
    if (!studentId) return setSaved("Join your class to save your marks next time.");
    setSaved("Saving…");
    const r = await fetch("/api/spellbee", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ studentId, grade: WEEKLY_GRADE, area: week, score: gold + silver / 2, gold, silver, answered: answeredRef.current, wrong: wrongRef.current }),
    }).catch(() => null);
    if (r?.ok) { onDone(); setSaved("✅ Marks saved. Your teacher can see them."); }
    else setSaved((await r?.json().catch(() => null))?.error ?? "Could not save your marks. Check your internet.");
  }

  function again() {
    coinRef.current = { gold: 0, silver: 0 };
    wrongRef.current = [];
    answeredRef.current = 0;
    setCoins({ gold: 0, silver: 0 }); setPicked(null); setHidden([]); setStopped(false); setSaved(""); setN(0); setQs(make());
  }

  const weekLabel = new Date(week.slice(1) + "T00:00:00Z").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const report = { name: studentName ?? "Student", title: "Weekly test report", sub: `Week of ${weekLabel} · Level ${level}`, scoreText: fmtMarks(coins.gold + coins.silver / 2), total: qs.length, answered: answeredRef.current, right: answeredRef.current - wrongRef.current.length, wrong: wrongRef.current };

  if (done)
    return (
      <div className="panel sb-q">
        <h2>🏆 Weekly test · L{level}</h2>
        <p className="sb-total sb-big"><Marks {...coins} /> / {qs.length}</p>
        <p>{answeredRef.current} of {qs.length} answered · {answeredRef.current - wrongRef.current.length} right · {wrongRef.current.length} wrong</p>
        <p>{saved}</p>
        <div className="print-target">
          <h3 className="print-only">Neti Bala Siksha · Weekly test report</h3>
          <p className="print-only"><b>{studentName ?? "Student"}</b> · week of {weekLabel} · Level {level} · Marks: {fmtMarks(coins.gold + coins.silver / 2)} / {qs.length}</p>
          <WrongList wrong={wrongRef.current} />
        </div>
        <div className="rep-btns no-print">
          <button className="btn" onClick={() => saveReport(report, false)}>⬇️ Save report (PDF)</button>
          <button className="btn" onClick={() => saveReport(report, true)}>📤 Share report</button>
          {typeof window !== "undefined" && !window.NBSAndroid && <button className="btn" onClick={() => printElement()}>🖨️ Print</button>}
        </div>
        <button className="btn primary" onClick={again}>🔁 Try again</button>{" "}
        <button className="btn" onClick={onBack}>← Back</button>
      </div>
    );

  return (
    <div className="panel sb-q">
      <button className="btn" onClick={stop}>⏹ Stop test and see marks</button>
      <h2>📝 Weekly test</h2>
      <p className="muted">Question {n + 1} of {qs.length} · marks <Marks {...coins} /></p>
      <p className="sb-bee">🐝 {q.title}</p>
      {q.listen && <button className="btn" onClick={() => speak(q.listen!, 0.8)}>▶ Play</button>}
      <div className="sb-choices">
        {options.filter((o) => !hidden.includes(o)).map((o) => (
          <button key={o} className={`btn ${picked !== null && o === q.answer ? "good" : picked === o ? "bad" : ""}`} disabled={picked !== null} onClick={() => choose(o)}>{o}</button>
        ))}
      </div>
      {picked === null && !hinted && <button className="btn sb-hint-btn" type="button" onClick={hint}>💡 50-50 hint (½ mark)</button>}
      {hinted && picked === null && <p className="sb-hint">💡 Two wrong answers removed. <small>A right answer is now worth ½ mark.</small></p>}
      {picked !== null && (
        <>
          <p className={picked === q.answer ? "sb-ok" : "bad-msg"}>{picked === q.answer ? (hinted ? "✅ Correct! +½ mark" : "✅ Correct! +1 mark") : <>❌ The answer is <b>{q.answer}</b></>}</p>
          <button className="btn primary" onClick={next} autoFocus>{n + 1 === qs.length ? "Finish ▶" : "Next ▶"}</button>
        </>
      )}
    </div>
  );
}
