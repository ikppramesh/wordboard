"use client";
import { Suspense, useEffect, useMemo, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import Sidebar from "./Sidebar";
import NavButtons from "./NavButtons";
import { AUTHOR, SITE_NAME_EN, SITE_NAME_TE } from "@/lib/dates";
import { streak, useProgress } from "@/lib/progress";
import { atLevel, useLevelChoice } from "@/lib/levelChoice";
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
  const [level] = useLevelChoice();
  const { today } = useCourse();
  const levelDays = useMemo(() => atLevel(days, level), [days, level]); // every list follows the chosen level
  const [menu, setMenu] = useState(false);
  const [mini, setMini] = useState(false);
  useEffect(() => setMini(localStorage.getItem("wordboard-mini") === "1"), []);
  const toggleMini = () => setMini((m) => { localStorage.setItem("wordboard-mini", m ? "0" : "1"); return !m; });
  useEffect(() => setMenu(false), [path]);
  const current = path.startsWith("/day/") ? path.slice(5) : "";

  return (
    <div className={`shell ${display ? "display" : ""} ${mini ? "mini" : ""}`}>
      {!display && <Sidebar days={levelDays} current={current} open={menu} onClose={() => setMenu(false)} mini={mini} onToggleMini={toggleMini} />}
      <div className="content" style={display ? { gridColumn: "1 / -1" } : undefined}>
        {!display && (
          <div className="mobile-bar">
            <button className="mb-btn" onClick={() => setMenu(true)} aria-label="Open menu">☰</button>
            <NavButtons inBar />
            <span className="mb-brand"><span className="te">{SITE_NAME_TE}</span> <small>{SITE_NAME_EN}</small></span>
            <span className="mb-streak">{ready ? streak(progress, today, days.at(-1)?.date) : 0}🔥</span>
            <div className="mb-tag">by <b>{AUTHOR}</b></div>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
