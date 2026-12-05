"use client";
"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

/* The pages visited in this tab, in order (kept per tab, so it also works in the Android app). */
const TRAIL = "nbs-trail";
const readTrail = (): string[] => {
  try { return JSON.parse(sessionStorage.getItem(TRAIL) || "[]"); } catch { return []; }
};
const writeTrail = (t: string[]) => sessionStorage.setItem(TRAIL, JSON.stringify(t.slice(-30)));

/** Home and Back buttons. Not shown on the home page. Back goes to the page before this one in the site, or home if there is none. */
export default function NavButtons({ inBar = false }: { inBar?: boolean }) {
  const path = usePathname();
  const router = useRouter();

  useEffect(() => {
    const here = window.location.pathname + window.location.search;
    const t = readTrail();
    if (t[t.length - 1] !== here) writeTrail([...t, here]);
  }, [path]);

  if (path === "/") return null;

  const back = () => {
    const t = readTrail();
    if (t.length > 1) {
      t.pop();
      const prev = t[t.length - 1];
      writeTrail(t);
      router.push(prev);
    } else {
      writeTrail([]);
      router.push("/");
    }
  };

  return (
    <nav className={`nav-btns ${inBar ? "in-bar" : ""}`} aria-label="Page navigation">
      <button type="button" className="nb-btn" onClick={back} aria-label="Back · వెనక్కి">
        <span aria-hidden>←</span>
        <span className="nb-label">Back <span className="te">వెనక్కి</span></span>
      </button>
      <Link href="/" className="nb-btn nb-home" aria-label="Home · హోమ్">
        <span aria-hidden>🏠</span>
        <span className="nb-label">Home <span className="te">హోమ్</span></span>
      </Link>
    </nav>
  );
}
