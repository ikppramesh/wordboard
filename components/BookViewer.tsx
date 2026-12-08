"use client";
import { useCallback, useEffect, useState } from "react";
import { BOOK, BOOK_EDITION, BOOK_SUBTITLE, BOOK_TITLE, type Block, type BookPage } from "@/lib/book";

const FLIP_MS = 750;

function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        if ("p" in b) return <p key={i}>{b.p}</p>;
        if ("h" in b) return <h4 key={i}>{b.h}</h4>;
        if ("note" in b) return <aside key={i} className="bk-note">💡 {b.note}</aside>;
        if ("list" in b) return <ul key={i}>{b.list.map((x) => <li key={x}>{x}</li>)}</ul>;
        if ("steps" in b) return <ol key={i}>{b.steps.map((x) => <li key={x}>{x}</li>)}</ol>;
        return (
          <table key={i}>
            <thead><tr>{b.table.head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>{b.table.rows.map((r, k) => <tr key={k}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
          </table>
        );
      })}
    </>
  );
}

/** One page of the book. `n` is the printed page number (1-based). */
export function Page({ page, n }: { page?: BookPage; n: number }) {
  if (!page) return <div className="bk-page bk-blank" />;
  if (page.cover)
    return (
      <div className={`bk-page bk-cover ${n === 1 ? "front" : "back"}`}>
        <div className="bk-cover-in">
          <img src="/logo.webp" alt="" className="bk-logo" />
          <h2>{page.title}</h2>
          <Blocks blocks={page.blocks} />
        </div>
      </div>
    );
  return (
    <div className="bk-page">
      <div className="bk-run">{page.chapter}</div>
      <h3>{page.title}{page.te && <small> · {page.te}</small>}</h3>
      <div className="bk-body"><Blocks blocks={page.blocks} /></div>
      <div className="bk-num">{n}</div>
    </div>
  );
}

type Flip = { dir: "next" | "prev"; front: number; back: number } | null;

/** The book: a two-page spread on wide screens, one page on phones, with a page-turn animation. */
export default function BookViewer() {
  const [wide, setWide] = useState(true);
  const [i, setI] = useState(0); // first visible page
  const [flip, setFlip] = useState<Flip>(null);
  const total = BOOK.length;

  useEffect(() => {
    const m = window.matchMedia("(min-width: 900px)");
    const set = () => setWide(m.matches);
    set();
    m.addEventListener("change", set);
    return () => m.removeEventListener("change", set);
  }, []);
  // Spreads: [0] cover alone on the right, then [1,2], [3,4]…
  const spreadStart = (p: number) => (p === 0 ? 0 : p % 2 ? p : p - 1);
  useEffect(() => { if (wide) setI((p) => spreadStart(p)); }, [wide]);
  // Open at a page from the link: /control-center/book?p=12
  useEffect(() => {
    const p = Number(new URLSearchParams(location.search).get("p"));
    if (p >= 1 && p <= total) setI(window.matchMedia("(min-width: 900px)").matches ? spreadStart(p - 1) : p - 1);
  }, [total]);

  const step = useCallback((dir: "next" | "prev") => {
    if (flip) return;
    if (wide) {
      const left = i === 0 ? -1 : i, right = i === 0 ? 0 : i + 1;
      const to = dir === "next" ? (i === 0 ? 1 : i + 2) : i === 1 ? 0 : i - 2;
      if (to < 0 || to >= total) return;
      setFlip(dir === "next" ? { dir, front: right, back: to } : { dir, front: left, back: to === 0 ? 0 : to + 1 });
      setTimeout(() => { setI(to); setFlip(null); }, FLIP_MS);
    } else {
      const to = dir === "next" ? i + 1 : i - 1;
      if (to < 0 || to >= total) return;
      setFlip({ dir, front: i, back: -1 });
      setTimeout(() => { setI(to); setFlip(null); }, FLIP_MS);
    }
  }, [flip, wide, i, total]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "ArrowRight") step("next"); if (e.key === "ArrowLeft") step("prev"); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [step]);

  const [touch, setTouch] = useState<number | null>(null);
  const go = (p: number) => { if (!flip) setI(wide ? spreadStart(p) : p); };

  // What sits underneath while a page turns
  let left = -1, right = -1;
  if (wide) {
    if (i === 0) { left = -1; right = 0; } else { left = i; right = i + 1; }
    if (flip?.dir === "next") right = flip.back === 1 ? 2 : flip.back + 1; // the page after the turning one
    if (flip?.dir === "prev") left = flip.back === 0 ? -1 : flip.back - 1 >= 1 ? flip.back - 1 : -1;
  }
  const single = flip && !wide ? (flip.dir === "next" ? i + 1 : i - 1) : i;
  const contents = BOOK.map((p, n) => ({ p, n })).filter(({ p, n }) => n > 2 && !p.cover && (n === 3 || BOOK[n - 1].chapter !== p.chapter));

  return (
    <div className="book-wrap">
      <div className="bk-tools no-print">
        <button className="btn" onClick={() => step("prev")} disabled={i === 0 || !!flip}>◀ Previous</button>
        <span className="bk-pos">{wide ? (i === 0 ? "Cover" : `Pages ${i + 1}–${Math.min(i + 2, total)}`) : `Page ${i + 1}`} of {total}</span>
        <button className="btn" onClick={() => step("next")} disabled={(wide ? (i === 0 ? 1 : i + 2) : i + 1) >= total || !!flip}>Next ▶</button>
        <select aria-label="Go to chapter" value="" onChange={(e) => go(Number(e.target.value))}>
          <option value="" disabled>📑 Go to chapter…</option>
          <option value={0}>Cover</option>
          <option value={2}>Contents</option>
          {contents.map(({ p, n }) => <option key={n} value={n}>{p.chapter}</option>)}
        </select>
        <button className="btn primary" onClick={() => window.print()}>⬇️ Download / Save as PDF</button>
      </div>

      <div className="book-screen no-print" onTouchStart={(e) => setTouch(e.touches[0].clientX)} onTouchEnd={(e) => { if (touch === null) return; const dx = e.changedTouches[0].clientX - touch; setTouch(null); if (Math.abs(dx) > 50) step(dx < 0 ? "next" : "prev"); }}>
        {wide ? (
          <div className={`bk-spread ${i === 0 && !flip ? "closed" : ""}`}>
            <div className="bk-side left">{left >= 0 ? <Page page={BOOK[left]} n={left + 1} /> : <div className="bk-page bk-inside" />}</div>
            <div className="bk-side right">{right >= 0 && right < total ? <Page page={BOOK[right]} n={right + 1} /> : <div className="bk-page bk-inside" />}</div>
            {flip && (
              <div className={`bk-leaf ${flip.dir}`}>
                <div className="bk-face front">{flip.front >= 0 ? <Page page={BOOK[flip.front]} n={flip.front + 1} /> : <div className="bk-page bk-inside" />}</div>
                <div className="bk-face back">{flip.back >= 0 && flip.back < total ? <Page page={BOOK[flip.back]} n={flip.back + 1} /> : <div className="bk-page bk-inside" />}</div>
              </div>
            )}
          </div>
        ) : (
          <div className="bk-single">
            <div className="bk-side"><Page page={BOOK[single]} n={single + 1} /></div>
            {flip && (
              <div className={`bk-leaf solo ${flip.dir}`}>
                <div className="bk-face front"><Page page={BOOK[flip.front]} n={flip.front + 1} /></div>
                <div className="bk-face back"><div className="bk-page bk-inside" /></div>
              </div>
            )}
          </div>
        )}
        <p className="muted small bk-hint">Turn pages with ◀ ▶, the arrow keys, or swipe. {BOOK_EDITION}.</p>
      </div>

      {/* The whole book, one page after another, for printing / Save as PDF */}
      <div className="book-print" aria-hidden="true">
        {BOOK.map((p, n) => <Page key={n} page={p} n={n + 1} />)}
      </div>
      <span hidden>{BOOK_TITLE} {BOOK_SUBTITLE}</span>
    </div>
  );
}
