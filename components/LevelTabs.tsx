"use client";
import type { Level } from "@/lib/levels";
import { LEVELS, LEVEL_LIST } from "@/lib/levels";

/** L1 / L2 / L3 switcher for the Word of the Day. */
export default function LevelTabs({ level, onChange }: { level: Level; onChange: (l: Level) => void }) {
  return (
    <div className="level-tabs" role="tablist" aria-label="Word level">
      {LEVEL_LIST.map((l) => (
        <button key={l} type="button" role="tab" aria-selected={level === l} className={`lt ${LEVELS[l].cls} ${level === l ? "on" : ""}`} onClick={() => onChange(l)}>
          <b>L{l}</b> {LEVELS[l].en} <span className="te">{LEVELS[l].te}</span>
        </button>
      ))}
    </div>
  );
}
