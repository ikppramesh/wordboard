"use client";
import { useEffect, useRef, useState } from "react";
import type { DayWord } from "@/lib/types";
import type { Level } from "@/lib/levels";
import { LEVELS } from "@/lib/levels";
import { listenOnce, speak, speakAll, warmUpSpeech } from "@/lib/speech";

type Line = { text: string; lang?: string; rate?: number; show?: string };
type Ex = { level: Level; word: string; meaning: string; sentences: string[]; fresh: boolean };
type State = "idle" | "speaking" | "listening" | "thinking";

/** Turns the word card into lines to read aloud, in the order the card shows them. */
const TE = (text: string, show?: string): Line => ({ text, lang: "te-IN", rate: 0.9, show: show ?? text });

function cardLines(w: DayWord): Line[] {
  const say = w.easy.replace(/-/g, " ").toLowerCase(); // capitals like "BRED" can be read letter by letter
  return [
    { text: `Hello children! Namaskaram! Today our new word is… ${w.word}. Once more… ${w.word}.`, rate: 0.85, show: `🔤 ${w.word}` },
    TE("ఈ రోజు మనం ఈ కొత్త ఇంగ్లీష్ పదం నేర్చుకుందాం."),
    TE(`స్పెల్లింగ్ నాతో పాటు చెప్పండి.`),
    { text: `${w.word.toUpperCase().split("").join(" ")}.`, rate: 0.95, show: `Spelling: ${w.word.toUpperCase().split("").join(" - ")}` },
    { text: `We say it like this… ${say}. Repeat after me… ${say}.`, rate: 0.74, show: `Pronunciation: ${w.easy}` },
    TE(`తెలుగు అక్షరాల్లో ఇలా పలకాలి: ${w.teluguSay}.`),
    { text: `It is a ${w.pos.toLowerCase()}, ok?`, rate: 0.88, show: `Part of speech: ${w.pos}` },
    { text: `Meaning enti ante… ${w.meaning}`, rate: 0.86, show: `Meaning: ${w.meaning}` },
    TE(`తెలుగులో దీని అర్థం… ${w.telugu}. అర్థమైందా?`),
    ...(w.synonyms.length ? [{ text: `Same meaning words: ${w.synonyms.join(", ")}.`, rate: 0.86 }, TE(`ఇవి ${w.word} కి సమానార్థక పదాలు.`)] : []),
    ...(w.antonyms.length ? [{ text: `Opposite word… ${w.antonyms.join(", ")}.`, rate: 0.86 }, TE(`ఇది వ్యతిరేక పదం.`)] : []),
    TE("ఇప్పుడు వాక్యాల్లో ఎలా వాడాలో చూద్దాం.", "📝 Example sentences · వాక్యాలు"),
    ...w.sentences.map((s) => ({ text: s, rate: 0.84 })),
    { text: `Small trick to remember: ${w.tip}`, rate: 0.86, show: `💡 ${w.tip}` },
    TE(`చాలా బాగుంది! ఇప్పుడు మీరు చెప్పండి… ${w.word}!`, `🎤 ఇప్పుడు మీరు చెప్పండి: ${w.word}!`),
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
      play([TE("సరే పిల్లలూ, అన్ని లెవెల్స్ కి ఇంకా ఉదాహరణలు చెబుతాను. జాగ్రత్తగా వినండి!"), { text: "More examples, all levels.", show: "✍️ More examples, all levels" }, ...exampleLines(j.examples)]);
    } catch (e) {
      setState("idle");
      setNote(e instanceof Error && e.message !== "No examples" ? e.message : "Sorry, I could not get examples now. Please try again.");
    }
  }

  async function handle(raw: string) {
    const t = raw.toLowerCase().trim();
    if (!t) return;
    if (/^(stop|quiet)|ఆపు/.test(t)) return stopRef.current();
    if (/more example|more sentence|ఇంకా ఉదాహరణ|ఇంకా వాక్య/.test(t)) return moreExamples();
    if (/^(read|start|teach|tell me the word)|whole word|చదువు|నేర్పు/.test(t)) return play(cardLines(w));
    // Anything else about today's words: answered on the server, only from these words
    stopRef.current();
    setState("thinking"); setNote("");
    try {
      const r = await fetch("/api/word-buddy", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ date: w.date, level: w.level, question: raw }) });
      const j = await r.json();
      const rep: { en: string; te?: string } | undefined = j.reply;
      if (!r.ok || !rep) throw new Error(j.error || "Sorry, please ask again.");
      play([{ text: rep.en, rate: 0.86 }, ...(rep.te ? [TE(rep.te)] : [])]);
    } catch (e) {
      setState("idle");
      setNote(e instanceof Error ? e.message : "Sorry, please ask again.");
    }
  }

  async function ask() {
    stopRef.current();
    setState("listening"); setNote("");
    try {
      const heard = await listenOnce(undefined, 6000);
      setState("idle");
      if (!heard.length) return setNote("వినిపించలేదు. Tap 🎤 and ask again, konchem gattiga.");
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
    <button className={`orb buddy-fab ${state}${open ? " open" : ""}`} onClick={() => { if (!open) warmUpSpeech(); setOpen((o) => !o); }} aria-expanded={open} aria-label={open ? "Close Word Buddy" : "Open Word Buddy assistant"} title="Word Buddy">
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
            {state === "listening" ? "🎤 వింటున్నాను… Ask me anything about today’s words!"
              : state === "thinking" ? "🤔 ఆలోచిస్తున్నాను… thinking…"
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
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask about today’s words: meaning, Telugu, opposite, use in a sentence… / ఏదైనా అడగండి" aria-label="Ask Word Buddy" maxLength={200} />
        <button className="btn" type="submit">Ask</button>
      </form>
      <div className="buddy-chips">
        {["Meaning?", "తెలుగులో అర్థం?", "Opposite word?", "How to say it?", "Spelling?", "Today’s all words", "More examples"].map((c) => (
          <button key={c} onClick={() => handle(c)} disabled={state === "thinking"}>{c}</button>
        ))}
      </div>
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
