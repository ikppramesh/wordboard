"use client";
import { useCallback, useEffect, useRef, useState } from "react";

const FLIP_MS = 750;
type Flip = { dir: "next" | "prev"; front: number; back: number } | null;

/** Shows a PDF as a book with a page-turn animation: two pages on wide screens, one on phones.
 *  Pages are numbered from 1; 0 means "no page" (inside cover). */
export default function PdfFlipbook({ src }: { src: string }) {
  const doc = useRef<any>(null);
  const busy = useRef(new Set<number>());
  const [total, setTotal] = useState(0);
  const [imgs, setImgs] = useState<Record<number, string>>({});
  const [wide, setWide] = useState(true);
  const [page, setPage] = useState(1); // wide: 1 (cover) or the even left page; phone: the page shown
  const [flip, setFlip] = useState<Flip>(null);
  const [error, setError] = useState(false);
  const touch = useRef<number | null>(null);

  useEffect(() => {
    const m = window.matchMedia("(min-width: 900px)");
    const set = () => { setWide(m.matches); if (m.matches) setPage((p) => (p === 1 ? 1 : p - (p % 2))); };
    set();
    m.addEventListener("change", set);
    return () => m.removeEventListener("change", set);
  }, []);

  useEffect(() => {
    let gone = false;
    (async () => {
      try {
        const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
        const d = await pdfjs.getDocument({ url: src }).promise;
        if (gone) return;
        doc.current = d;
        setTotal(d.numPages);
      } catch {
        setError(true);
      }
    })();
    return () => { gone = true; };
  }, [src]);

  const render = useCallback(async (n: number) => {
    if (!doc.current || n < 1 || n > doc.current.numPages || busy.current.has(n)) return;
    busy.current.add(n);
    try {
      const p = await doc.current.getPage(n);
      const viewport = p.getViewport({ scale: 1100 / p.getViewport({ scale: 1 }).width });
      const canvas = document.createElement("canvas");
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await p.render({ canvas, canvasContext: canvas.getContext("2d")!, viewport }).promise;
      const url = canvas.toDataURL("image/jpeg", 0.85);
      setImgs((x) => ({ ...x, [n]: url }));
    } catch {
      busy.current.delete(n);
    }
  }, []);

  // Draw the pages on screen and the next few, so a turn never shows an empty page.
  useEffect(() => {
    (async () => { for (const n of [page, page + 1, page + 2, page + 3, page - 1, page - 2]) await render(n); })();
  }, [page, total, render]);

  const next = wide ? (page === 1 ? 2 : page + 2) : page + 1;
  const prev = wide ? (page === 2 ? 1 : page - 2) : page - 1;
  const canNext = total > 0 && next <= total;
  const canPrev = page > 1;

  const step = useCallback((dir: "next" | "prev") => {
    if (flip || (dir === "next" ? !canNext : !canPrev)) return;
    const to = dir === "next" ? next : prev;
    if (!wide) setFlip({ dir, front: page, back: 0 });
    else if (dir === "next") setFlip({ dir, front: page === 1 ? 1 : page + 1, back: to });
    else setFlip({ dir, front: page, back: to === 1 ? 1 : to + 1 });
    setTimeout(() => { setPage(to); setFlip(null); }, FLIP_MS);
  }, [flip, canNext, canPrev, next, prev, wide, page]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "ArrowRight") step("next"); if (e.key === "ArrowLeft") step("prev"); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [step]);

  const view = (n: number) =>
    n < 1 || n > total ? <div className="bk-page bk-inside" /> : (
      <div className="bk-page bk-pdf">{imgs[n] ? <img src={imgs[n]} alt={`Page ${n}`} /> : <span className="muted">Loading page {n}…</span>}</div>
    );

  if (error) return <p className="bad-msg">The book could not be opened. <a href={src}>Open the PDF instead</a>.</p>;
  if (!total) return <p className="muted">Opening the book…</p>;

  // What lies underneath while a page turns.
  let left = page === 1 ? 0 : page;
  let right = page === 1 ? 1 : page + 1;
  if (flip?.dir === "next") right = flip.back + 1;
  if (flip?.dir === "prev") left = flip.back === 1 ? 0 : flip.back - 1;
  const single = flip ? (flip.dir === "next" ? page + 1 : page - 1) : page;

  return (
    <div className="book-wrap">
      <div className="bk-tools">
        <button className="btn" onClick={() => step("prev")} disabled={!canPrev || !!flip}>◀ Previous</button>
        <span className="bk-pos">{wide && page > 1 && page < total ? `Pages ${page}–${page + 1}` : `Page ${page}`} of {total}</span>
        <button className="btn" onClick={() => step("next")} disabled={!canNext || !!flip}>Next ▶</button>
        <a className="btn primary" href={src} download>⬇️ Download PDF</a>
      </div>
      <div
        className="book-screen"
        onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => {
          if (touch.current === null) return;
          const dx = e.changedTouches[0].clientX - touch.current;
          touch.current = null;
          if (Math.abs(dx) > 50) step(dx < 0 ? "next" : "prev");
        }}
      >
        {wide ? (
          <div className={`bk-spread ${page === 1 && !flip ? "closed" : ""}`}>
            <div className="bk-side left">{view(left)}</div>
            <div className="bk-side right">{view(right)}</div>
            {flip && (
              <div className={`bk-leaf ${flip.dir}`}>
                <div className="bk-face front">{view(flip.front)}</div>
                <div className="bk-face back">{view(flip.back)}</div>
              </div>
            )}
          </div>
        ) : (
          <div className="bk-single">
            <div className="bk-side">{view(single)}</div>
            {flip && (
              <div className={`bk-leaf solo ${flip.dir}`}>
                <div className="bk-face front">{view(flip.front)}</div>
                <div className="bk-face back">{view(0)}</div>
              </div>
            )}
          </div>
        )}
        <p className="muted small bk-hint">Turn pages with ◀ ▶, the arrow keys, or swipe.</p>
      </div>
    </div>
  );
}
