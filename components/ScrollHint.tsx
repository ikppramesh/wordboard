"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

/** A bouncing "Scroll down" bubble for children: shown only when the current page is taller than the screen
 * (on this device), and hidden once they scroll. */
export default function ScrollHint() {
  const [show, setShow] = useState(false);
  const path = usePathname();
  useEffect(() => {
    setShow(false);
    const check = () => {
      const more = document.documentElement.scrollHeight - window.innerHeight > 200;
      setShow(more && window.scrollY < 80);
    };
    // Re-check after the new page has laid out, and whenever its height changes (images, loaders, opened panels).
    const t = setTimeout(check, 800);
    const ro = new ResizeObserver(check);
    ro.observe(document.body);
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => { clearTimeout(t); ro.disconnect(); window.removeEventListener("scroll", check); window.removeEventListener("resize", check); };
  }, [path]);
  if (!show) return null;
  return (
    <button type="button" className="scroll-hint" onClick={() => window.scrollBy({ top: window.innerHeight * 0.8, behavior: "smooth" })} aria-label="Scroll down to see more">
      <span className="sh-arrow" aria-hidden>⬇</span> Scroll down
    </button>
  );
}
