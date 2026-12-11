"use client";
import { useCallback, useEffect, useRef, useState } from "react";

const FLIP_MS = 750;
/** Cuts away the empty white margins around a page, so the text appears larger. */
function trim(c: HTMLCanvasElement) {
  const { width: w, height: h } = c;
  const d = c.getContext("2d")!.getImageData(0, 0, w, h).data;
  let l = w, r = 0, t = h, b = 0;
  for (let y = 0; y < h; y += 3)
    for (let x = 0; x < w; x += 3) {
      const i = (y * w + x) * 4;
      if (d[i] < 235 || d[i + 1] < 235 || d[i + 2] < 235) {
        if (x < l) l = x;
        if (x > r) r = x;
        if (y < t) t = y;
        if (y > b) b = y;
      }
    }
  if (r <= l || b <= t) return c;
  const pad = Math.round(w * 0.025);
  l = Math.max(0, l - pad); t = Math.max(0, t - pad);
  r = Math.min(w, r + pad); b = Math.min(h, b + pad);
  const out = document.createElement("canvas");
  out.width = r - l; out.height = b - t;
  out.getContext("2d")!.drawImage(c, l, t, out.width, out.height, 0, 0, out.width, out.height);
  return out;
}

type Flip = { dir: "next" | "prev"; front: number; back: number } | null;

/** Shows a PDF as a book with a page-turn animation: two pages on wide screens, one on phones.
 *  Pages are numbered from 1; 0 means "no page" (inside cover). */
export default function PdfFlipbook({ src }: { src: string }) {
  const doc = useRef<any>(null);
  const busy = useRef(new Set<number>());
  const [total, setTotal] = useState(0);
  const [imgs, setImgs] = useState<Record<number, string>>({});
  const [wideScreen, setWide] = useState(true);
  const [read, setRead] = useState(false); // read mode: one large page at a time
  const [zoom, setZoom] = useState(1);
  const wide = wideScreen && !read;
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
      const viewport = p.getViewport({ scale: 1800 / p.getViewport({ scale: 1 }).width });
      const canvas = document.createElement("canvas");
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await p.render({ canvas, canvasContext: canvas.getContext("2d")!, viewport }).promise;
      const url = trim(canvas).toDataURL("image/jpeg", 0.85);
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

  const toggleRead = () => {
    if (flip) return;
    // Back to the two-page view: land on a left-hand page again.
    if (read && wideScreen) setPage((p) => (p === 1 ? 1 : p - (p % 2)));
    setRead(!read);
    setZoom(1);
  };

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
        <button className={`btn ${read ? "good" : ""}`} onClick={toggleRead} aria-pressed={read}>{read ? "📚 Book view" : "📖 Read book"}</button>
        <span className="bk-zoom">
          <button className="btn" onClick={() => setZoom((z) => Math.max(1, z - 0.25))} disabled={zoom <= 1} aria-label="Zoom out">🔍−</button>
          <span className="bk-pct">{Math.round(zoom * 100)}%</span>
          <button className="btn" onClick={() => setZoom((z) => Math.min(3, z + 0.25))} disabled={zoom >= 3} aria-label="Zoom in">🔍+</button>
        </span>
        <a className="btn primary" href={src} download>⬇️ Download PDF</a>
      </div>
      <div
        className={`book-screen pdf-screen ${read ? "reading" : ""}`}
        style={{ "--z": zoom } as React.CSSProperties}
        onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => {
          if (touch.current === null) return;
          const dx = e.changedTouches[0].clientX - touch.current;
          touch.current = null;
          if (zoom === 1 && Math.abs(dx) > 50) step(dx < 0 ? "next" : "prev");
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
      </div>
      <p className="muted small bk-hint">Turn pages with ◀ ▶, the arrow keys, or swipe. When zoomed in, drag to move around the page.</p>
    </div>
  );
}
