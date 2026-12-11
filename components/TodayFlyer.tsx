"use client";
import { downloadCard } from "./shareCard";
import type { DayWord } from "@/lib/types";
import type { Level } from "@/lib/levels";
import { useLevelChoice } from "@/lib/levelChoice";

/** Download buttons for the word flyer on the home page: the flyer of the level the visitor chose. */
export default function TodayFlyer({ words }: { words: Record<Level, DayWord | null> }) {
  const [level] = useLevelChoice();
  const w = words[level];
  return (
    <div className="ht-actions">
      <button className="btn" disabled={!w} onClick={() => w && downloadCard(w, "png")}>🖼️ Flyer PNG</button>
      <button className="btn" disabled={!w} onClick={() => w && downloadCard(w, "png", true)}>📤 Share flyer</button>
      <button className="btn" disabled={!w} onClick={() => w && downloadCard(w, "pdf")}>📄 Flyer PDF</button>
    </div>
  );
}
