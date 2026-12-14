"use client";
import { useEffect, useRef, useState } from "react";
import { speakAll } from "@/lib/speech";

type Row = [string, string, string];

const nowIST = () => new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" });
const greeting = () => {
  const h = Number(new Date().toLocaleString("en-GB", { hour: "numeric", hour12: false, timeZone: "Asia/Kolkata" })) % 24;
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
};

/** What the radio host says for one row of the schedule. */
function line(title: string, r: Row, first: boolean) {
  const open = first ? `${greeting()}, friends! Welcome to Neti Bala Shiksha School Radio. The time now is ${nowIST()}. ` : "";
  return `${open}${r[1]}. ${r[2]}.`;
}

/** A schedule with a Play button on every segment, and one to play the whole broadcast. */
export default function ScheduleTable({ title, length, rows }: { title: string; length: string; rows: Row[] }) {
  const [now, setNow] = useState<number | null>(null); // index being read; -1 = nothing
  const [clock, setClock] = useState("");
  useEffect(() => { const t = () => setClock(nowIST()); t(); const i = setInterval(t, 20000); return () => clearInterval(i); }, []);
  const stop = useRef<() => void>(() => {});

  function play(from: number, all: boolean) {
    stop.current();
    const list = (all ? rows.slice(from) : [rows[from]]).map((r, k) => ({ text: line(title, r, from + k === 0), rate: 0.9 }));
    setNow(from);
    stop.current = speakAll(list, (i) => setNow(from + i), () => setNow(null));
  }
  const halt = () => { stop.current(); setNow(null); };

  return (
    <div>
      <h3>{title}</h3>
      <p className="muted small">{length} · Current time (India): <b>{clock}</b></p>
      <p className="rep-btns">
        <button className="btn primary" onClick={() => play(0, true)}>▶ Play the whole broadcast</button>
        {now !== null && <button className="btn" onClick={halt}>⏹ Stop</button>}
      </p>
      <div className="grid-wrap"><table>
        <thead><tr><th>Time</th><th>Segment</th><th>What happens</th><th>Play</th></tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className={now === i ? "lb-top" : ""}>
              <td><b>{r[0]}</b></td><td>{r[1]}</td><td>{r[2]}</td>
              <td><button className="btn" onClick={() => play(i, false)}>{now === i ? "🔊 Playing" : "▶ Play now"}</button></td>
            </tr>
          ))}
        </tbody>
      </table></div>
    </div>
  );
}
