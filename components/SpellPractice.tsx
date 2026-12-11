"use client";
import { useEffect, useRef, useState } from "react";
import { JoinClass } from "./Sidebar";
import { useProgress } from "@/lib/progress";
import { SPELL_AREAS, type SpellMark } from "@/lib/spellbee";
import { heardWord, listenOnce, speak, speechRecognitionSupported, stopListening } from "@/lib/speech";

type Item = { q?: string; a: string; hint?: string; accept?: string[]; options?: string[] };
type Area = { key: string; title: string; marks: number; mode: "dictation" | "spell" | "choose" | "type"; items: Item[] };
type Question = Item & { choices?: string[] };

const ICONS: Record<string, string> = {
  dictation: "🎧", spelling: "🔤", meaning: "💡", building: "🧱", synant: "🔁", vowel: "🗣️", pos: "🧩", family: "👨‍👩‍👧",
  affix: "🔗", sentence: "✏️", vocab: "📚", jumbled: "🔀", oneword: "☝️", phrasal: "💬", homo: "👯", rapid: "⚡", formation: "🛠️",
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
  area.mode === "dictation" ? q.a : area.mode === "spell" ? `${q.a}. ${q.hint ?? ""}` : (q.q ?? "").replace(/_+/g, " blank ").replace(/[“”]/g, "");

export default function SpellPractice({ grade }: { grade: number }) {
  const { progress, ready, setStudent } = useProgress();
  const [areas, setAreas] = useState<Area[] | null>(null);
  const [error, setError] = useState(false);
  const [marks, setMarks] = useState<SpellMark[]>([]);
  const [open, setOpen] = useState<{ area: Area; test: boolean } | null>(null);
  const [mic, setMic] = useState(false);
  const student = progress.student;

  useEffect(() => {
    fetch(`/spellbee/data/grade-${grade}.json`).then((r) => r.json()).then(setAreas).catch(() => setError(true));
    setMic(speechRecognitionSupported());
    return () => stopListening();
  }, [grade]);
  useEffect(() => {
    if (!student?.id) return setMarks([]);
    fetch(`/api/spellbee?studentId=${encodeURIComponent(student.id)}`, { cache: "no-store" }).then((r) => r.json()).then((j) => setMarks(j.marks ?? [])).catch(() => {});
  }, [student?.id]);

  const best = (key: string) => marks.find((m) => m.grade === grade && m.area === key)?.score;
  const total = SPELL_AREAS[grade].reduce((s, a) => s + (best(a.key) ?? 0), 0);

  if (error) return <p className="bad-msg">Could not load the activities. Please try again.</p>;
  if (!areas) return <p className="muted">Loading activities…</p>;

  if (open)
    return open.test ? (
      <Test key={open.area.key} grade={grade} area={open.area} mic={mic} studentId={student?.id} onBack={() => setOpen(null)}
        onSaved={(score) => student && setMarks((x) => {
          const old = x.find((m) => m.grade === grade && m.area === open.area.key);
          return [...x.filter((m) => m !== old), { studentId: student.id, grade, area: open.area.key, score: Math.max(score, old?.score ?? 0) }];
        })} />
    ) : (
      <Learn area={open.area} mic={mic} onBack={() => setOpen(null)} />
    );

  return (
    <>
      {ready && (
        <div className="panel sb-me">
          {student ? (
            <p><b>🧑‍🎓 {student.name}</b> · your Spell Bee marks: <b className="sb-total">{total} / 50</b></p>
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
              <div className="sb-meter" aria-hidden><span style={{ width: `${((b ?? 0) / a.marks) * 100}%` }} /></div>
              <p className="sb-best">{b === undefined ? "Not tried yet" : b === a.marks ? `🏆 Full marks! ${b}/${a.marks}` : `⭐ Best ${b}/${a.marks}`}</p>
              <div className="sb-area-btns">
                <button type="button" onClick={() => setOpen({ area: a, test: false })}>📖 Learn</button>
                <button type="button" className="go" onClick={() => setOpen({ area: a, test: true })}>🎯 Test</button>
              </div>
            </article>
          );
        })}
      </div>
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
      <button className="btn" onClick={onBack}>← All activities</button>
      <h2>📖 {area.title}</h2>
      <input className="sb-input" placeholder="Search…" aria-label="Search words" value={search} onChange={(e) => setSearch(e.target.value)} />
      <ul className="sb-list">
        {list.slice(0, limit).map(({ it, i }) => (
          <li key={i} className="panel">
            {it.q && <div className="muted">{it.q}</div>}
            <b className="sb-word">{it.a}</b>
            {it.hint && <div className="small">{it.hint}</div>}
            <div>
              <button className="btn" onClick={() => speak([it.q?.replace(/_+/g, " blank "), it.a, it.hint].filter(Boolean).join(". "), 0.85)}>🔊 Listen</button>{" "}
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
function Test({ grade, area, mic, studentId, onBack, onSaved }: { grade: number; area: Area; mic: boolean; studentId?: string; onBack: () => void; onSaved: (score: number) => void }) {
  const make = (): Question[] =>
    shuffle(area.items).slice(0, area.marks).map((it) => {
      if (area.mode !== "choose") return it;
      const others = shuffle([...new Set(area.items.map((x) => x.a))].filter((x) => norm(x) !== norm(it.a))).slice(0, 3);
      return { ...it, choices: shuffle(it.options?.length ? it.options : [it.a, ...others]) };
    });
  const [qs, setQs] = useState(make);
  const [n, setN] = useState(0);
  const [score, setScore] = useState(0);
  const [typed, setTyped] = useState("");
  const [answered, setAnswered] = useState<{ ok: boolean; given: string } | null>(null);
  const [note, setNote] = useState("");
  const [listening, setListening] = useState(false);
  const [saved, setSaved] = useState("");
  const scoreRef = useRef(0);
  const done = n >= qs.length;
  const q = qs[n];

  // The bot reads each new question.
  useEffect(() => { if (!done) speak(prompt(area, qs[n]), 0.85); }, [n, qs]); // eslint-disable-line react-hooks/exhaustive-deps

  function answer(ok: boolean, given: string) {
    if (answered) return;
    stopListening();
    setAnswered({ ok, given });
    if (ok) { scoreRef.current += 1; setScore(scoreRef.current); }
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
    setTyped("");
    setNote("");
    setN((x) => x + 1);
    if (n + 1 >= qs.length) finish();
  }

  async function finish() {
    const s = scoreRef.current;
    speak(`You scored ${s} out of ${qs.length}`);
    if (!studentId) return setSaved("Join your class to save your marks next time.");
    setSaved("Saving…");
    const r = await fetch("/api/spellbee", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ studentId, grade, area: area.key, score: s }) }).catch(() => null);
    if (r?.ok) { onSaved(s); setSaved("✅ Marks saved. Your teacher can see them."); }
    else setSaved((await r?.json().catch(() => null))?.error ?? "Could not save the marks. Check your internet.");
  }

  function again() {
    scoreRef.current = 0;
    setScore(0); setN(0); setSaved(""); setQs(make());
  }

  if (done)
    return (
      <div className="panel sb-q">
        <h2>🏆 {area.title}</h2>
        <p className="sb-total">{score} / {qs.length}</p>
        <p>{saved}</p>
        <button className="btn primary" onClick={again}>🔁 Try again</button>{" "}
        <button className="btn" onClick={onBack}>← All activities</button>
      </div>
    );

  return (
    <div className="panel sb-q">
      <button className="btn" onClick={() => { stopListening(); onBack(); }}>← Stop test</button>
      <h2>🎯 {area.title}</h2>
      <p className="muted">Question {n + 1} of {qs.length} · marks {score}</p>
      <p className="sb-bee">🐝 {area.mode === "dictation" ? "Listen, then say the word or type it." : area.mode === "spell" ? "Listen, then spell it letter by letter, or type the spelling." : q.q}</p>
      {area.mode === "spell" && <p className="small">Meaning: {q.hint}</p>}
      <button className="btn" onClick={() => speak(prompt(area, q), 0.8)}>🔊 Listen again</button>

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
          <p className={answered.ok ? "sb-ok" : "bad-msg"}>{answered.ok ? "✅ Correct! +1 mark" : <>❌ The answer is <b>{q.a}</b></>}</p>
          <button className="btn primary" onClick={next} autoFocus>{n + 1 === qs.length ? "Finish ▶" : "Next ▶"}</button>
        </>
      )}
    </div>
  );
}
