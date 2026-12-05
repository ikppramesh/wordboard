"use client";
import { downloadCard } from "./shareCard";
import type { DayWord } from "@/lib/types";

/** Download buttons for the word flyer on the home page. */
export default function TodayFlyer({ w }: { w: DayWord }) {
  return (
    <div className="ht-actions">
      <button className="btn" onClick={() => downloadCard(w, "png")}>🖼️ Flyer PNG</button>
      <button className="btn" onClick={() => downloadCard(w, "pdf")}>📄 Flyer PDF</button>
    </div>
  );
}
