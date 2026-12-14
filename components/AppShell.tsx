"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import Sidebar from "./Sidebar";
import NavButtons from "./NavButtons";
import { AUTHOR, SITE_NAME_EN, SITE_NAME_TE, SUBTITLE } from "@/lib/dates";
import { streak, useProgress } from "@/lib/progress";
import { useCourse } from "./CourseContext";
import type { DaySummary } from "@/lib/types";

/** The same frame for every page: left menu (desktop), slide-out menu and top bar (phones), Home and Back. */
export default function AppShell({ days, children }: { days: DaySummary[]; children: React.ReactNode }) {
  return (
    <Suspense fallback={null}>
      <Frame days={days}>{children}</Frame>
    </Suspense>
  );
}

function Frame({ days, children }: { days: DaySummary[]; children: React.ReactNode }) {
  const path = usePathname();
  const search = useSearchParams();
  const display = search.get("display") === "1"; // smart-board view: no menu
  const { progress, ready } = useProgress();
  const { today } = useCourse();
  const [menu, setMenu] = useState(false);
  const [mini, setMini] = useState(false);
  useEffect(() => setMini(localStorage.getItem("wordboard-mini") === "1"), []);
  const toggleMini = () => setMini((m) => { localStorage.setItem("wordboard-mini", m ? "0" : "1"); return !m; });
  useEffect(() => setMenu(false), [path]);
  // While the menu is open the page behind it does not scroll (iPhone included), and Escape closes it.
  useEffect(() => {
    if (!menu) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMenu(false); };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [menu]);
  // Swipe left on the open menu to close it (a short sideways drag, not a scroll).
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const onMenuTouchStart = (e: React.TouchEvent) => { swipe.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; };
  const onMenuTouchEnd = (e: React.TouchEvent) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s || !menu) return;
    const dx = e.changedTouches[0].clientX - s.x, dy = e.changedTouches[0].clientY - s.y;
    if (dx < -50 && Math.abs(dy) < 40) setMenu(false);
  };
  const current = path.startsWith("/day/") ? path.slice(5) : "";

  return (
    <div className={`shell ${display ? "display" : ""} ${mini ? "mini" : ""}`}>
      {!display && (
        <div style={{ display: "contents" }} onTouchStart={onMenuTouchStart} onTouchEnd={onMenuTouchEnd}>
          <Sidebar days={days} current={current} open={menu} onClose={() => setMenu(false)} mini={mini} onToggleMini={toggleMini} />
        </div>
      )}
      <div className="content" style={display ? { gridColumn: "1 / -1" } : undefined}>
        {!display && (
          <div className="mobile-bar">
            <button className="mb-btn" onClick={() => setMenu(true)} aria-label="Open menu">☰</button>
            <NavButtons inBar />
            <span className="mb-brand"><span className="te">{SITE_NAME_TE}</span> <small>{SITE_NAME_EN}</small><small className="mb-subtitle">{SUBTITLE}</small></span>
            <span className="mb-streak">{ready ? streak(progress, today, days.at(-1)?.date) : 0}🔥</span>
            <div className="mb-tag">by <b>{AUTHOR}</b></div>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
