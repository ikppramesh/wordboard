"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { DayWord } from "@/lib/types";
import { LEVELS } from "@/lib/levels";
import { celebrate, tryAgain } from "@/lib/celebrate";
import { heardWord, ukVoiceName, listenOnce, speak, speechRecognitionSupported, stopListening, stopSpeaking } from "@/lib/speech";

/** Highlights the stressed (CAPITAL) syllable in the easy spelling, e.g. OP-yoo-lunt */
export function Easy({ text }: { text: string }) {
  return (
    <>
      {text.split("-").map((part, i) => (
        <span key={i}>
          {i > 0 && "-"}
          {part === part.toUpperCase() && /[A-Z]/.test(part) ? <span className="stress">{part}</span> : part}
        </span>
      ))}
    </>
  );
}

/** The "Say it" check: listens for the word and says how it went. Leaving the page or the word stops the mic and the voice. */
export function useSayIt(w: DayWord, onSpoke?: () => void) {
  const [mic, setMic] = useState<{ ok: boolean; msg: string } | null>(null);
  const [listening, setListening] = useState(false);
  const [canMic, setCanMic] = useState(false);
  useEffect(() => setCanMic(speechRecognitionSupported()), []);
  useEffect(() => setMic(null), [w.date, w.level]);
  useEffect(() => () => { stopListening(); stopSpeaking(); }, []); // leaving the page stops the mic and the voice
  useEffect(() => { stopListening(); setListening(false); }, [w.date, w.level]);

  async function sayIt() {
    if (listening) return; // one listening session at a time
    setMic(null);
    setListening(true);
    try {
      const heard = await listenOnce((h) => heardWord(h, w.word));
      const ok = heard.some((h) => heardWord(h, w.word));
      if (ok) {
        onSpoke?.();
        celebrate(w.word);
        setMic({ ok, msg: `✅ Excellent! You said “${w.word}” correctly — marked as done for this day.` });
      } else {
        tryAgain(heard.length > 0);
        setMic({ ok, msg: heard.length ? `🙂 Almost! I heard “${heard[0]}”. Please say it again: “${w.easy}”. Tap 🔊 Listen first if you like.` : "🙂 I didn’t hear anything. Please say it again, a little louder and close to the microphone." });
      }
    } catch (e) {
      setMic({ ok: false, msg: (e as Error).message });
    } finally {
      setListening(false);
    }
  }

  return { mic, listening, canMic, sayIt };
}

export const SECTION_COUNT = 8;

export default function Board({
  w,
  wordIndex,
  revealed = SECTION_COUNT,
  onSpoke,
}: {
  w: DayWord;
  wordIndex: Record<string, string>; // word -> date, for linking synonyms/antonyms
  revealed?: number;
  onSpoke?: () => void;
}) {
  const { mic, listening, canMic, sayIt } = useSayIt(w, onSpoke);
  const [inVoice, setInVoice] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    const check = () => setInVoice(ukVoiceName());
    check();
    const t = setTimeout(check, 1200); // voices load late on some browsers
    window.speechSynthesis?.addEventListener?.("voiceschanged", check);
    return () => { clearTimeout(t); window.speechSynthesis?.removeEventListener?.("voiceschanged", check); };
  }, []);

  const show = (n: number) => revealed > n;
  const chip = (word: string, kind: "syn" | "ant") => {
    const date = wordIndex[word.toLowerCase()];
    return date ? (
      <Link key={word} href={`/day/${date}`} className={`chip ${kind}`} title="Open this word's day">
        {word} <span className="ext">↗</span>
      </Link>
    ) : (
      <button key={word} className={`chip ${kind}`} onClick={() => speak(word)} title="Listen">
        {word} <span className="ext">🔊</span>
      </button>
    );
  };

  return (
    <article className="board" aria-label={`Word of the day: ${w.word}`}>
      <div className="emoji" aria-hidden>{w.emoji}</div>
      <div className="day-no">Day {w.day} / 366</div>
      <div className="board-title">
        <span className="a">Word </span><span className="b">of the </span><span className="c">day</span>
      </div>
      <div className={`level-badge ${LEVELS[w.level].cls}`} title="Word level">
        Level {w.level} · {LEVELS[w.level].en} <span className="te">{LEVELS[w.level].te}</span>
      </div>

      {show(0) && (
        <div className="row">
          <div className="label l-pink">Word:</div>
          <div>
            <div className="big-word">{w.word.charAt(0).toUpperCase() + w.word.slice(1)}</div>
            <div className="speak-row">
              <button className="icon-btn" onClick={() => speak(w.word, 0.85)}>🔊 Listen</button>
              <button className="icon-btn" onClick={() => speak(w.word, 0.45)}>🐢 Slow</button>
              <button className="icon-btn" onClick={() => speak(w.word, 0.85, "en-US")}>🗣️ US</button>
              <button className="icon-btn" onClick={() => speak(w.word, 0.85, "en-IN")}>🇮🇳 India</button>
              {canMic && (
                <button className="icon-btn" onClick={sayIt} disabled={listening}>{listening ? "🎙️ Listening… say the word" : "🎤 Say it"}</button>
              )}
            </div>
            {inVoice === null && (
              <details className="voice-note">
                <summary>UK voice not installed — how to add</summary>
                Android: Settings → Text-to-speech → Google → install “English (United Kingdom)”. iPhone/iPad: Settings → Accessibility → Spoken Content → Voices → English → United Kingdom. Windows: use Microsoft Edge.
              </details>
            )}
            {mic && <div className={`mic-result ${mic.ok ? "ok" : "bad"}`}>{mic.msg}</div>}
          </div>
        </div>
      )}
      {show(1) && (
        <div className="row">
          <div className="label l-cyan">Pronunciation:</div>
          <div className="val">
            <span className="ipa">{w.ipa}</span> &nbsp;·&nbsp; <Easy text={w.easy} /> &nbsp;·&nbsp; <span className="tel">{w.teluguSay}</span>
          </div>
        </div>
      )}
      {show(2) && (
        <div className="row">
          <div className="label l-orange">Part of Speech:</div>
          <div className="val" style={{ color: "var(--pink)" }}>{w.pos}</div>
        </div>
      )}
      {show(3) && (
        <div className="row">
          <div className="label l-green">Meaning:</div>
          <div className="val">
            {w.meaning}
            <div className="tel" style={{ marginTop: 4 }}>తెలుగు: {w.telugu}</div>
          </div>
        </div>
      )}
      {show(4) && (
        <div className="row">
          <div className="label l-pink">Synonyms:</div>
          <div className="chips">{w.synonyms.map((s) => chip(s, "syn"))}</div>
        </div>
      )}
      {show(5) && (
        <div className="row">
          <div className="label l-cyan">Antonyms:</div>
          <div className="chips">{w.antonyms.map((s) => chip(s, "ant"))}</div>
        </div>
      )}
      {show(6) && (
        <div className="row">
          <div className="label l-yellow">Sentences:</div>
          <div className="val">
            {w.sentences.map((s) => (
              <div className="sent" key={s}>
                <button className="icon-btn mini" onClick={() => speak(s, 0.85)} aria-label="Listen to sentence">🔊</button>
                <span>{s}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      {show(7) && <div className="tip">💡 Memory trick: {w.tip}</div>}
    </article>
  );
}
