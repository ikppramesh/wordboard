"use client";
import { useEffect, useRef, useState } from "react";
import type { DayWord } from "@/lib/types";
import type { Level } from "@/lib/levels";
import { LEVELS } from "@/lib/levels";
import { listenOnce, speak, speakAll } from "@/lib/speech";

type Line = { text: string; lang?: string; rate?: number; show?: string };
type Ex = { level: Level; word: string; meaning: string; sentences: string[]; fresh: boolean };
type State = "idle" | "speaking" | "listening" | "thinking";

/** Turns the word card into lines to read aloud, in the order the card shows them. */
function cardLines(w: DayWord): Line[] {
  const spell = w.word.toUpperCase().split("").join(", ");
  const say = w.easy.replace(/-/g, " ");
  return [
    { text: `Hello children! Namaskaram! Today our new word is… ${w.word}.`, rate: 0.88, show: `👋 Namaskaram! Today’s word: ${w.word}` },
    { text: `${w.word}. Ok? Once more… ${w.word}.`, rate: 0.72, show: `🔤 ${w.word}` },
    { text: `Spelling cheppandi with me: ${spell}.`, rate: 0.78, show: `Spelling: ${w.word.toUpperCase().split("").join(" - ")}` },
    { text: `We say it like this… ${say}. Repeat after me… ${say}.`, rate: 0.74, show: `Pronunciation: ${w.easy}` },
    { text: `It is a ${w.pos.toLowerCase()}, ok?`, rate: 0.88, show: `Part of speech: ${w.pos}` },
    { text: `Meaning enti ante… ${w.meaning}`, rate: 0.86, show: `Meaning: ${w.meaning}` },
    { text: `తెలుగులో చెప్పాలంటే… ${w.telugu}`, lang: "te-IN", show: `తెలుగు: ${w.telugu}` },
    ...(w.synonyms.length ? [{ text: `Same meaning words also we have: ${w.synonyms.join(", ")}.`, rate: 0.86, show: `Same meaning: ${w.synonyms.join(", ")}` }] : []),
    ...(w.antonyms.length ? [{ text: `And the opposite word is… ${w.antonyms.join(", ")}.`, rate: 0.86, show: `Opposite: ${w.antonyms.join(", ")}` }] : []),
    { text: "Now see, how to use it in a sentence.", rate: 0.88, show: "📝 Example sentences" },
    ...w.sentences.map((s) => ({ text: s, rate: 0.84 })),
    { text: `Small trick to remember: ${w.tip}`, rate: 0.86, show: `💡 ${w.tip}` },
    { text: `Super! Now you only say it… ${w.word}! Come on, try cheyyandi!`, rate: 0.84, show: `🎤 Now you say: ${w.word}!` },
  ];
}

function exampleLines(list: Ex[]): Line[] {
  return list.flatMap((e) => [
    { text: `Ok, Level ${e.level}, ${LEVELS[e.level].en}. Our word is… ${e.word}.`, show: `Level ${e.level} · ${LEVELS[e.level].en} — ${e.word}` },
    ...e.sentences.map((s, i) => ({ text: s, rate: 0.85, show: `${i + 1}. ${s}` })),
  ]);
}

/** “Word Buddy”: a talking helper on the Word of the Day page. Reads the whole word, gives more examples for all levels, answers simple voice or typed questions. */
export default function WordBuddy({ w, words }: { w: DayWord; words: Record<Level, DayWord | null> }) {
  const [state, setState] = useState<State>("idle");
  const [lines, setLines] = useState<Line[]>([]);
  const [now, setNow] = useState(-1);
  const [examples, setExamples] = useState<Ex[] | null>(null);
  const [note, setNote] = useState("");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const stopRef = useRef<() => void>(() => {});

  // New day or level: stop talking and clear old answers.
  useEffect(() => {
    setExamples(null); setLines([]); setNow(-1); setNote("");
    return () => stopRef.current();
  }, [w.date, w.level]);

  function play(ls: Line[]) {
    stopRef.current();
    setLines(ls); setNow(-1); setState("speaking");
    stopRef.current = speakAll(ls, setNow, () => { setState("idle"); setNow(-1); });
  }

  async function moreExamples() {
    stopRef.current();
    setState("thinking"); setNote("");
    try {
      const r = await fetch("/api/word-buddy", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ date: w.date }) });
      const j = await r.json();
      if (!r.ok || !j.examples?.length) throw new Error(j.error || "No examples");
      setExamples(j.examples);
      play([{ text: "Ok children, more examples cheptanu, for all the levels. Listen carefully!", show: "✍️ More examples, all levels" }, ...exampleLines(j.examples)]);
    } catch (e) {
      setState("idle");
      setNote(e instanceof Error && e.message !== "No examples" ? e.message : "Sorry, I could not get examples now. Please try again.");
    }
  }

  function handle(raw: string) {
    const t = raw.toLowerCase();
    if (!t.trim()) return;
    if (/example|sentence|more|వాక్య/.test(t)) return moreExamples();
    if (/stop|quiet|ఆపు/.test(t)) return stopRef.current();
    if (/spell/.test(t)) return play([{ text: `Spelling cheppandi with me: ${w.word.toUpperCase().split("").join(", ")}.`, rate: 0.8 }]);
    if (/telugu|తెలుగు/.test(t)) return play([{ text: `తెలుగులో అర్థం… ${w.telugu}`, lang: "te-IN" }]);
    if (/synonym|same|similar/.test(t)) return play([{ text: `Same meaning words for ${w.word}: ${w.synonyms.join(", ") || "not given, sorry"}.` }]);
    if (/antonym|opposite/.test(t)) return play([{ text: `Opposite of ${w.word} is… ${w.antonyms.join(", ") || "not given, sorry"}.` }]);
    if (/mean/.test(t)) return play([{ text: `${w.word} ante meaning… ${w.meaning}` }]);
    if (/pronoun|say|sound/.test(t)) return play([{ text: w.word, rate: 0.7 }, { text: `Say like this… ${w.easy.replace(/-/g, " ")}. Repeat after me!`, rate: 0.75 }]);
    if (/trick|remember/.test(t)) return play([{ text: `Small trick to remember: ${w.tip}` }]);
    if (/level/.test(t)) return play(([1, 2, 3] as const).filter((l) => words[l]).map((l) => ({ text: `Level ${l}, ${LEVELS[l].en}: ${words[l]!.word}. Meaning enti ante, ${words[l]!.meaning}` })));
    return play(cardLines(w)); // "read", "tell me", anything else: read the whole word
  }

  async function ask() {
    stopRef.current();
    setState("listening"); setNote("");
    try {
      const heard = await listenOnce(undefined, 6000);
      setState("idle");
      if (!heard.length) return setNote("I didn’t hear anything. Tap 🎤 and say: “read the word” or “more examples”.");
      setNote(`You said: “${heard[0]}”`);
      handle(heard.join(" "));
    } catch (e) {
      setState("idle");
      setNote(e instanceof Error ? e.message : "The microphone is not available. Type your question instead.");
    }
  }

  const busy = state !== "idle";
  const caption = now >= 0 && lines[now] ? lines[now].show ?? lines[now].text : null;

  return (
    <>
    <button className={`orb buddy-fab ${state}${open ? " open" : ""}`} onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={open ? "Close Word Buddy" : "Open Word Buddy assistant"} title="Word Buddy">
      <span className="orb-eyes" aria-hidden="true"><i /><i /></span>
      {!open && !busy && <span className="orb-hint" aria-hidden="true">Hi! 👋</span>}
    </button>
    {open && (
    <section className="buddy buddy-pop" aria-label="Word Buddy assistant">
      <div className="buddy-top">
        <button className={`orb mini ${state}`} onClick={() => (busy ? stopRef.current() : play(cardLines(w)))} aria-label={busy ? "Stop" : "Read the whole word"} title={busy ? "Tap to stop" : "Tap to hear the whole word"}>
          <span className="orb-eyes" aria-hidden="true"><i /><i /></span>
        </button>
        <div className="buddy-txt">
          <b>Word Buddy</b> <span className="te">పద మిత్రుడు</span>
          <button className="buddy-x" onClick={() => setOpen(false)} aria-label="Close">✕</button>
          <p aria-live="polite">
            {state === "listening" ? "🎤 Listening… say “read the word” or “more examples”."
              : state === "thinking" ? "✍️ Writing more examples…"
              : caption ?? "Namaskaram! 🙏 Tap me, I’ll teach today’s word. Or ask me for more examples, ok?"}
          </p>
        </div>
      </div>
      <div className="buddy-btns">
        <button className="btn primary" onClick={() => play(cardLines(w))} disabled={state === "thinking"}>▶ Read the whole word</button>
        <button className="btn" onClick={moreExamples} disabled={state === "thinking"}>✍️ More examples · all levels</button>
        <button className="btn" onClick={ask} disabled={busy}>🎤 Ask me</button>
        {busy && <button className="btn" onClick={() => stopRef.current()}>⏹ Stop</button>}
      </div>
      <form className="buddy-ask" onSubmit={(e) => { e.preventDefault(); handle(q); setQ(""); }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type: more examples, meaning, spell it, Telugu…" aria-label="Ask Word Buddy" maxLength={120} />
        <button className="btn" type="submit">Ask</button>
      </form>
      {note && <p className="buddy-note">{note}</p>}
      {examples && (
        <div className="buddy-ex">
          {examples.map((e) => (
            <div key={e.level} className={`bx lv${e.level}`}>
              <div className="bx-h">Level {e.level} · {LEVELS[e.level].en} <span className="te">{LEVELS[e.level].te}</span> — <b>{e.word}</b></div>
              <ul>{e.sentences.map((s) => <li key={s}><button className="bx-say" onClick={() => speak(s, 0.85)} aria-label={`Listen: ${s}`}>🔊</button> {s}</li>)}</ul>
            </div>
          ))}
          {!examples.some((e) => e.fresh) && <p className="buddy-note">These are the course sentences for each level.</p>}
        </div>
      )}
    </section>
    )}
    </>
  );
}
