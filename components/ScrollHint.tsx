"use client";
import { useEffect, useState } from "react";

/** A bouncing "Scroll down" bubble for children: shows while there is more page below and hides once they scroll. */
export default function ScrollHint() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const check = () => {
      const more = document.documentElement.scrollHeight - window.innerHeight > 200;
      setShow(more && window.scrollY < 80);
    };
    const t = setTimeout(check, 800);
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => { clearTimeout(t); window.removeEventListener("scroll", check); window.removeEventListener("resize", check); };
  }, []);
  if (!show) return null;
  return (
    <button type="button" className="scroll-hint" onClick={() => window.scrollBy({ top: window.innerHeight * 0.8, behavior: "smooth" })} aria-label="Scroll down to see more">
      <span className="sh-arrow" aria-hidden>⬇</span> Scroll down
    </button>
  );
}
