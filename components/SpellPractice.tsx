"use client";
import ClassBoard from "./ClassBoard";
import { useEffect, useRef, useState } from "react";
import { JoinClass } from "./Sidebar";
import { useProgress } from "@/lib/progress";
import SpellLog, { Marks, WrongList, fmtMarks } from "./SpellLog";
import { SPELL_AREAS, coinsOf, type SpellAttempt, type SpellMark, type WrongAnswer } from "@/lib/spellbee";
import { heardWord, listenOnce, speak, speechRecognitionSupported, stopListening, stopSpeaking } from "@/lib/speech";

type Item = { q?: string; a: string; hint?: string; p?: string; accept?: string[]; options?: string[] };
type Area = { key: string; title: string; marks: number; mode: "dictation" | "spell" | "choose" | "type"; items: Item[] };
type Question = Item & { choices?: string[] };

const ICONS: Record<string, string> = {
  dictation: "🎧", spelling: "🔤", meaning: "💡", building: "🧱", synant: "🔁", vowel: "🗣️", pos: "🧩", family: "👨‍👩‍👧",
  affix: "🔗", sentence: "✏️", vocab: "📚", jumbled: "🔀", oneword: "☝️", phrasal: "💬", homo: "👯", rapid: "⚡", formation: "🛠️", silent: "🤫", phonetic: "🔊",
};

const shuffle = <T,>(x: T[]) => {
  const a = [...x];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
/* How speech engines write single letters when a child spells a word aloud. */
const LETTERS: Record<string, string> = { ay: "a", hey: "a", bee: "b", be: "b", see: "c", sea: "c", dee: "d", ee: "e", ef: "f", eff: "f", gee: "g", ji: "g", aitch: "h", age: "h", eye: "i", jay: "j", kay: "k", el: "l", ell: "l", em: "m", en: "n", oh: "o", pee: "p", pea: "p", cue: "q", queue: "q", are: "r", ar: "r", es: "s", ess: "s", tea: "t", tee: "t", you: "u", yu: "u", we: "v", vee: "v", ex: "x", why: "y", zed: "z", zee: "z" };
/** "c a t", "see ay tee" → "cat". Saying the whole word is not spelling it. */
const spelled = (heard: string) => heard.toLowerCase().replace(/double you/g, "w").split(/[^a-z]+/).filter(Boolean).map((t) => LETTERS[t] ?? t);

function isRight(mode: Area["mode"], q: Question, typed: string) {
  const wanted = [q.a, ...(q.accept ?? [])];
  if (mode === "type") wanted.push(...q.a.split(/[/;,]| or /).map((x) => x.trim()).filter(Boolean));
  return wanted.some((w) => norm(w) === norm(typed));
}

function isHeard(mode: Area["mode"], q: Question, heard: string) {
  if (mode === "spell") {
    const t = spelled(heard);
    return t.length > 1 && t.join("") === norm(q.a) && t.filter((x) => x.length === 1).length >= Math.min(norm(q.a).length, 3) - 1;
  }
  return [q.a, ...(q.accept ?? [])].some((w) => heardWord(heard, w));
}

/** What the bot reads out for a question. */
const prompt = (area: Area, q: Question) =>
  area.mode === "dictation" ? q.a : area.mode === "spell" ? `${q.a}. ${q.hint ?? ""}` : (q.q ?? "").replace(/^Unjumble:.*/, "Unjumble the letters on the screen.");

export default function SpellPractice({ grade }: { grade: number }) {
  const { progress, ready, setStudent } = useProgress();
  const [areas, setAreas] = useState<Area[] | null>(null);
  const [error, setError] = useState(false);
  const [marks, setMarks] = useState<SpellMark[]>([]);
  const [open, setOpen] = useState<{ area: Area; test: boolean } | null>(null);
  const [mic, setMic] = useState(false);
  const [log, setLog] = useState<SpellAttempt[]>([]);
  const [reload, setReload] = useState(0);
  const student = progress.student;

  useEffect(() => {
    fetch(`/spellbee/data/grade-${grade}.json`).then((r) => r.json()).then(setAreas).catch(() => setError(true));
    setMic(speechRecognitionSupported());
    return () => { stopListening(); stopSpeaking(); };
  }, [grade]);
  useEffect(() => {
    if (!student?.id) { setMarks([]); setLog([]); return; }
    fetch(`/api/spellbee?studentId=${encodeURIComponent(student.id)}`, { cache: "no-store" }).then((r) => r.json()).then((j) => { setMarks(j.marks ?? []); setLog(j.log ?? []); }).catch(() => {});
  }, [student?.id, reload]);

  const best = (key: string) => marks.find((m) => m.grade === grade && m.area === key);
  const mine = SPELL_AREAS[grade].map((a) => best(a.key)).filter((m): m is SpellMark => !!m).map(coinsOf);
  const total = { gold: mine.reduce((s, c) => s + c.gold, 0), silver: mine.reduce((s, c) => s + c.silver, 0) };

  if (error) return <p className="bad-msg">Could not load the activities. Please try again.</p>;
  if (!areas) return <p className="muted">Loading activities…</p>;

  if (open)
    return open.test ? (
      <Test key={open.area.key} grade={grade} area={open.area} mic={mic} studentId={student?.id} onBack={() => setOpen(null)} onSaved={() => setReload((x) => x + 1)} />
    ) : (
      <Learn area={open.area} mic={mic} onBack={() => setOpen(null)} />
    );

  return (
    <>
      {ready && (
        <div className="panel sb-me">
          {student ? (
            <p><b>🧑‍🎓 {student.name}</b> · your Spell Bee marks: <b className="sb-total"><Marks {...total} /> / 50</b></p>
          ) : (
            <>
              <p>Join your class to <b>save your marks</b>. You can practise without joining.</p>
              <JoinClass student={undefined} onJoin={setStudent} />
            </>
          )}
        </div>
      )}
      <div className="sb-areas">
        {areas.map((a, i) => {
          const b = best(a.key);
          return (
            <article key={a.key} className={`sb-area c${i % 6}`}>
              <span className="sb-ico" aria-hidden>{ICONS[a.key] ?? "⭐"}</span>
              <h2>{a.title}</h2>
              <p>{a.marks} marks · {a.items.length} words</p>
              <div className="sb-meter" aria-hidden><span style={{ width: `${((b?.score ?? 0) / a.marks) * 100}%` }} /></div>
              <p className="sb-best">{!b ? "Not tried yet" : b.score === a.marks ? <>🏆 Full marks! {a.marks}/{a.marks}</> : <>Best <Marks {...coinsOf(b)} />/{a.marks}</>}</p>
              <div className="sb-area-btns">
                <button type="button" onClick={() => setOpen({ area: a, test: false })}>📖 Learn</button>
                <button type="button" className="go" onClick={() => setOpen({ area: a, test: true })}>🎯 Test</button>
              </div>
            </article>
          );
        })}
      </div>
      {student && (
        <div className="panel sb-history">
          <h2>📒 My test history</h2>
          <SpellLog log={log.filter((x) => x.grade === grade)} />
        </div>
      )}
      {student && <ClassBoard studentId={student.id} kind="spell" reload={reload} />}
    </>
  );
}

/** Every word of one area: hear it, then say it. */
function Learn({ area, mic, onBack }: { area: Area; mic: boolean; onBack: () => void }) {
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(25);
  const [result, setResult] = useState<Record<number, string>>({});
  const list = area.items.map((it, i) => ({ it, i })).filter(({ it }) => !search || `${it.q ?? ""} ${it.a}`.toLowerCase().includes(search.toLowerCase()));

  async function say(i: number, it: Item) {
    setResult((r) => ({ ...r, [i]: "🎙️ Listening…" }));
    try {
      const heard = await listenOnce((h) => heardWord(h, it.a));
      const ok = heard.some((h) => heardWord(h, it.a));
      setResult((r) => ({ ...r, [i]: ok ? "✅ Well said!" : heard.length ? `❌ I heard “${heard[0]}”` : "I could not hear you" }));
      if (ok) speak("Well done!");
    } catch (e) {
      setResult((r) => ({ ...r, [i]: (e as Error).message }));
    }
  }

  return (
    <div>
      <button className="btn" onClick={() => { stopSpeaking(); onBack(); }}>← All activities</button>
      <h2>📖 {area.title}</h2>
      <input className="sb-input" placeholder="Search…" aria-label="Search words" value={search} onChange={(e) => setSearch(e.target.value)} />
      <ul className="sb-list">
        {list.slice(0, limit).map(({ it, i }) => (
          <li key={i} className="panel">
            {it.q && <div className="muted">{it.q}</div>}
            <b className="sb-word">{it.a}</b>
            {it.hint && <div className="small">{it.hint}</div>}
            <div>
              <button className="btn" onClick={() => speak([it.q, it.a, it.hint].filter(Boolean).join(". "), 0.85)}>🔊 Listen</button>{" "}
              {mic && <button className="btn" onClick={() => say(i, it)}>🎤 Say it</button>} <span className="small">{result[i]}</span>
            </div>
          </li>
        ))}
      </ul>
      {list.length > limit && <button className="btn" onClick={() => setLimit((n) => n + 25)}>Show more ({list.length - limit} left)</button>}
    </div>
  );
}

/** One test: as many questions as the area has marks, one mark each. */
function Test({ grade, area, mic, studentId, onBack, onSaved }: { grade: number; area: Area; mic: boolean; studentId?: string; onBack: () => void; onSaved: () => void }) {
  const make = (): Question[] =>
    shuffle(area.items).slice(0, area.marks).map((it) => {
      if (area.mode !== "choose") return it;
      const others = shuffle([...new Set(area.items.map((x) => x.a))].filter((x) => norm(x) !== norm(it.a))).slice(0, 3);
      return { ...it, choices: shuffle(it.options?.length ? it.options : [it.a, ...others]) };
    });
  const [qs, setQs] = useState(make);
  const [n, setN] = useState(0);
  const [coins, setCoins] = useState({ gold: 0, silver: 0 });
  const [typed, setTyped] = useState("");
  const [answered, setAnswered] = useState<{ ok: boolean; given: string } | null>(null);
  const [note, setNote] = useState("");
  const [listening, setListening] = useState(false);
  const [hinted, setHinted] = useState(false); // using the hint halves the mark
  const [saved, setSaved] = useState("");
  const coinRef = useRef({ gold: 0, silver: 0 });
  const wrongRef = useRef<WrongAnswer[]>([]);
  const answeredRef = useRef(0);
  const [stopped, setStopped] = useState(false);
  const done = stopped || n >= qs.length;
  const q = qs[n];

  // The bot reads each new question.
  useEffect(() => { if (!done) speak(prompt(area, qs[n]), 0.85); }, [n, qs]); // eslint-disable-line react-hooks/exhaustive-deps

  function answer(ok: boolean, given: string) {
    if (answered) return;
    stopListening();
    setAnswered({ ok, given });
    answeredRef.current += 1;
    if (!ok) wrongRef.current.push({ q: q.q ?? (area.mode === "spell" ? `Spell: ${q.hint ?? ""}` : "Dictation"), a: q.a, given });
    if (ok) { coinRef.current = { ...coinRef.current, [hinted ? "silver" : "gold"]: coinRef.current[hinted ? "silver" : "gold"] + 1 }; setCoins(coinRef.current); }
    speak(ok ? "Correct! Well done." : area.mode === "choose" ? `Not quite. The answer is ${q.a}` : `Not quite. The answer is ${q.a}. ${q.a.length < 25 ? q.a.split("").join(", ") : ""}`);
  }

  async function say() {
    setNote("");
    setListening(true);
    try {
      const heard = await listenOnce((h) => isHeard(area.mode, q, h), area.mode === "spell" ? 12_000 : 8000);
      const hit = heard.find((h) => isHeard(area.mode, q, h));
      if (hit) answer(true, hit);
      // A mic that mishears must not cost a mark: the child can try again or type.
      else setNote(heard.length ? `I heard “${heard[0]}”. Try again, or type your answer.` : "I could not hear you. Try again, or type your answer.");
    } catch (e) {
      setNote((e as Error).message);
    } finally {
      setListening(false);
    }
  }

  function next() {
    setAnswered(null);
    setHinted(false);
    setTyped("");
    setNote("");
    setN((x) => x + 1);
    if (n + 1 >= qs.length) finish();
  }

  async function finish() {
    const { gold, silver } = coinRef.current;
    speak(`You scored ${fmtMarks(gold + silver / 2)} out of ${qs.length}`);
    const result = { answered: answeredRef.current, wrong: wrongRef.current };
    if (!studentId) return setSaved("Join your class to save your marks next time.");
    setSaved("Saving…");
    const r = await fetch("/api/spellbee", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ studentId, grade, area: area.key, score: gold + silver / 2, gold, silver, ...result }) }).catch(() => null);
    if (r?.ok) { onSaved(); setSaved("✅ Marks saved. Your teacher can see them."); }
    else setSaved((await r?.json().catch(() => null))?.error ?? "Could not save your marks. Check your internet.");
  }

  /** Stop early: what was answered still counts and is logged. */
  function stop() {
    stopListening();
    stopSpeaking();
    if (!answeredRef.current) return onBack();
    setStopped(true);
    finish();
  }

  function again() {
    coinRef.current = { gold: 0, silver: 0 };
    wrongRef.current = [];
    answeredRef.current = 0;
    setStopped(false); setAnswered(null); setTyped(""); setNote("");
    setCoins({ gold: 0, silver: 0 }); setHinted(false); setN(0); setSaved(""); setQs(make());
  }

  if (done)
    return (
      <div className="panel sb-q">
        <h2>🏆 {area.title}</h2>
        <p className="sb-total sb-big"><Marks {...coins} /> / {qs.length}</p>
        <p>{answeredRef.current} of {qs.length} answered · {answeredRef.current - wrongRef.current.length} right · {wrongRef.current.length} wrong</p>
        <p>{saved}</p>
        <WrongList wrong={wrongRef.current} />
        <button className="btn primary" onClick={again}>🔁 Try again</button>{" "}
        <button className="btn" onClick={onBack}>← All activities</button>
      </div>
    );

  return (
    <div className="panel sb-q">
      <button className="btn" onClick={stop}>⏹ Stop test and see score</button>
      <h2>🎯 {area.title}</h2>
      <p className="muted">Question {n + 1} of {qs.length} · marks <Marks {...coins} /></p>
      <p className="sb-bee">🐝 {area.mode === "dictation" ? "Listen, then say the word or type it." : area.mode === "spell" ? "Listen, then spell it letter by letter, or type the spelling." : q.q}</p>
      {area.mode === "spell" && <p className="small">Meaning: {q.hint}</p>}
      <button className="btn" onClick={() => speak(prompt(area, q), 0.8)}>🔊 Listen again</button>{" "}
      {!q.choices && !answered && !hinted && <button className="btn sb-hint-btn" type="button" onClick={() => setHinted(true)}>💡 Hint (½ mark)</button>}
      {!q.choices && hinted && (
        <p className="sb-hint">
          {q.p ? <>💡 Say it like: <b>{q.p}</b></> : <>💡 Starts with “<b>{q.a[0]}</b>” · {q.a.replace(/[^a-z]/gi, "").length} letters</>}
          {!answered && <small> With the hint this answer is worth ½ mark.</small>}
        </p>
      )}

      {q.choices ? (
        <div className="sb-choices">
          {q.choices.map((c) => (
            <button key={c} className={`btn ${answered && norm(c) === norm(q.a) ? "good" : ""}`} disabled={!!answered} onClick={() => answer(norm(c) === norm(q.a), c)}>{c}</button>
          ))}
        </div>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); if (typed.trim()) answer(isRight(area.mode, q, typed), typed); }}>
          <input className="sb-input" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Type your answer" aria-label="Your answer" disabled={!!answered} autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} />
          {!answered && (
            <div>
              <button className="btn primary" type="submit">✔ Check</button>{" "}
              {mic && <button className="btn" type="button" onClick={say} disabled={listening}>{listening ? "🎙️ Listening…" : area.mode === "spell" ? "🎤 Spell it aloud" : "🎤 Say it"}</button>}{" "}
              <button className="btn" type="button" onClick={() => answer(false, "")}>Skip</button>
            </div>
          )}
        </form>
      )}

      {note && !answered && <p className="small">{note}</p>}
      {answered && (
        <>
          <p className={answered.ok ? "sb-ok" : "bad-msg"}>{answered.ok ? hinted && !q.choices ? "✅ Correct! +½ mark" : "✅ Correct! +1 mark" : <>❌ The answer is <b>{q.a}</b></>}</p>
          <button className="btn primary" onClick={next} autoFocus>{n + 1 === qs.length ? "Finish ▶" : "Next ▶"}</button>
        </>
      )}
    </div>
  );
}
