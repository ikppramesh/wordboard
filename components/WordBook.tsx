"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

export type BookWord = { key: string; date: string; day: number; dateLabel: string; word: string; level: 1 | 2 | 3; levelLabel: string; levelCls: string; meaning: string; telugu: string };

/** "Words of the Month" as a book with pages to turn (6 words a page on big screens, 3 on phones). */
export default function WordBook({ words }: { words: BookWord[] }) {
  const [per, setPer] = useState(6);
  const [page, setPage] = useState(0);
  const [turn, setTurn] = useState<"next" | "prev" | null>(null);
  useEffect(() => {
    const fit = () => setPer(window.innerWidth < 640 ? 3 : 6);
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);
  const pages = Math.max(1, Math.ceil(words.length / per));
  const p = Math.min(page, pages - 1);
  const go = (d: 1 | -1) => {
    const n = p + d;
    if (n < 0 || n >= pages) return;
    setTurn(d > 0 ? "next" : "prev");
    setTimeout(() => { setPage(n); setTurn(null); }, 350);
  };
  const shown = words.slice(p * per, p * per + per);
  return (
    <div className="wbook">
      <div className={`wb-page${turn ? ` turn-${turn}` : ""}`} key={p}>
        <div className="np-grid wb-grid">
          {shown.map((w) => (
            <article key={w.key} className="np-art np-word">
              <div className="np-by">Day {w.day} · {w.dateLabel}</div>
              <h3 className="np-head np-head-word">{w.word}</h3>
              <span className={`level-badge inline ${w.levelCls}`}>L{w.level} · {w.levelLabel}</span>
              <p className="np-body">{w.meaning}</p>
              <div className="np-te te">{w.telugu}</div>
              <Link className="np-more" href={`/day/${w.date}`}>Read more ↗</Link>
            </article>
          ))}
        </div>
        <div className="wb-num">Page {p + 1} of {pages}</div>
      </div>
      <div className="wb-nav no-print">
        <button type="button" className="wb-btn" onClick={() => go(-1)} disabled={p === 0} aria-label="Previous page">◀ Previous page</button>
        <div className="wb-dots" aria-hidden>{Array.from({ length: pages }, (_, i) => <span key={i} className={i === p ? "on" : ""} />)}</div>
        <button type="button" className="wb-btn" onClick={() => go(1)} disabled={p >= pages - 1} aria-label="Next page">Next page ▶</button>
      </div>
      {/* Printing shows every word, not only the open page. */}
      <div className="np-grid wb-print print-only">
        {words.map((w) => (
          <article key={w.key} className="np-art np-word">
            <div className="np-by">Day {w.day} · {w.dateLabel}</div>
            <h3 className="np-head np-head-word">{w.word}</h3>
            <p className="np-body">{w.meaning}</p>
            <div className="np-te te">{w.telugu}</div>
          </article>
        ))}
      </div>
    </div>
  );
}
