"use client";
import { useMemo, useState } from "react";
import type { DaySummary, DayWord } from "@/lib/types";
import { speak } from "@/lib/speech";

export type Q = { title: string; options: string[]; answer: string; listen?: string };

// Small seeded shuffle so a day's quiz stays the same on reload.
function rng(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0) % 10000) / 10000;
}
function shuffle<T>(a: T[], r: () => number) {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

const FILLER_WORDS = ["happy", "quick", "table", "river", "silent", "bright", "gentle", "angry", "early", "heavy"];

export function buildQuiz(w: DayWord, pool: DaySummary[]): Q[] {
  const r = rng(w.date);
  const others = shuffle(pool.filter((p) => p.word !== w.word && p.word !== "—"), r);
  const otherWords = [...others.map((o) => o.word), ...FILLER_WORDS].filter((x) => x !== w.word);
  const pick = (n: number, from: string[], exclude: string[]) => shuffle(from.filter((x) => !exclude.includes(x)), r).slice(0, n);

  const meaningOpts = [w.meaning, ...others.slice(0, 3).map((o) => o.meaning)];
  while (meaningOpts.length < 4) meaningOpts.push(["A kind of food.", "A place to live.", "Moving very slowly."][meaningOpts.length - 1]);

  const blank = w.sentences[0].replace(new RegExp(`\\b${w.word}\\w*`, "i"), "_____");
  const all = [...w.synonyms, ...w.antonyms, w.word];

  return [
    { title: `What does “${w.word}” mean?`, options: shuffle(meaningOpts, r), answer: w.meaning },
    { title: `Fill in the blank: ${blank}`, options: shuffle([w.word, ...pick(3, otherWords, all)], r), answer: w.word },
    { title: `Which word is a SYNONYM (same meaning) of “${w.word}”?`, options: shuffle([w.synonyms[0], ...w.antonyms.slice(0, 1), ...pick(2, otherWords, all)], r), answer: w.synonyms[0] },
    { title: `Which word is an ANTONYM (opposite) of “${w.word}”?`, options: shuffle([w.antonyms[0], ...w.synonyms.slice(1, 2), ...pick(2, otherWords, all)], r), answer: w.antonyms[0] },
    { title: "🔊 Listen and choose the word you hear", listen: w.word, options: shuffle([w.word, ...pick(3, otherWords, all)], r), answer: w.word },
  ];
}

export default function Quiz({ w, pool, onDone }: { w: DayWord; pool: DaySummary[]; onDone: (score: number) => void }) {
  const qs = useMemo(() => buildQuiz(w, pool), [w, pool]);
  const [picked, setPicked] = useState<Record<number, string>>({});
  const answered = Object.keys(picked).length;
  const score = qs.filter((q, i) => picked[i] === q.answer).length;

  function choose(i: number, opt: string) {
    if (picked[i]) return;
    const next = { ...picked, [i]: opt };
    setPicked(next);
    if (Object.keys(next).length === qs.length) onDone(qs.filter((q, k) => next[k] === q.answer).length);
  }

  return (
    <section className="panel" id="quiz" aria-label="Quiz">
      <h2>📝 Today’s quiz — {w.word}</h2>
      {qs.map((q, i) => (
        <div className="q" key={i}>
          <div className="q-title">
            {i + 1}. {q.title}{" "}
            {q.listen && <button className="btn" style={{ padding: "2px 10px" }} onClick={() => speak(q.listen!, 0.8)}>▶ Play</button>}
          </div>
          <div className="opts">
            {q.options.map((o) => {
              const cls = picked[i] ? (o === q.answer ? "right" : o === picked[i] ? "wrong" : "") : "";
              return (
                <button key={o} className={`opt ${cls}`} onClick={() => choose(i, o)} disabled={!!picked[i]}>
                  {o}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      {answered === qs.length && (
        <div className="score">
          Score: {score} / {qs.length} {score === qs.length ? "🏆 Perfect!" : score >= 3 ? "🎉 Well done!" : "💪 Revise and try again tomorrow!"}
          <button className="btn" style={{ marginLeft: 12 }} onClick={() => setPicked({})}>Try again</button>
        </div>
      )}
    </section>
  );
}
