"use client";
import { useEffect, useRef, useState } from "react";
import PdfFlipbook from "./PdfFlipbook";
import { SPELL_GRADES, gradeName } from "@/lib/spellbee";

/** Add a book: put the PDF and a cover picture in public/, then add one line here. */
const BOOKS = SPELL_GRADES.map((g) => ({
  title: `Spell Bee · ${gradeName(g)}`,
  by: "AP SCERT study material",
  src: `/spellbee/spell-bee-grade-${g}.pdf`,
  cover: `/spellbee/covers/grade-${g}.jpg`,
}));

export default function Shelf() {
  const [open, setOpen] = useState<(typeof BOOKS)[number] | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!open) return;
    dialog.current?.showModal();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [open]);

  return (
    <>
      <ul className="shelf">
        {BOOKS.map((b) => (
          <li key={b.src}>
            <button type="button" className="shelf-book" onClick={() => setOpen(b)} aria-label={`Read ${b.title}`}>
              <img src={b.cover} alt="" loading="lazy" />
            </button>
            <span className="shelf-name">{b.title}</span>
          </li>
        ))}
      </ul>
      {open && (
        <dialog ref={dialog} className="book-pop" onClose={() => setOpen(null)} aria-label={open.title}>
          <div className="book-pop-head">
            <b>{open.title}<small>{open.by}</small></b>
            <button type="button" className="btn" onClick={() => dialog.current?.close()}>✕ Close</button>
          </div>
          <PdfFlipbook key={open.src} src={open.src} />
        </dialog>
      )}
    </>
  );
}
