"use client";
import { useEffect, useRef, useState } from "react";
import { speakAll } from "@/lib/speech";
import type { Video } from "@/lib/radio";

/** One programme of the day. `say` is the anchor's announcement; `videos` play after it (none = spoken only). */
export type Slot = { time: string; title: string; duration: string; content: string; say: string; videos: Video[]; open?: boolean };
export type DayPlan = { day: string; theme: string; slots: Slot[] };

const nowIST = () => new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" });
const greeting = () => {
  const h = Number(new Date().toLocaleString("en-GB", { hour: "numeric", hour12: false, timeZone: "Asia/Kolkata" })) % 24;
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
};
const embed = (vs: Video[]) => `https://www.youtube-nocookie.com/embed/${vs[0].id}?autoplay=1&rel=0${vs.length > 1 ? `&playlist=${vs.slice(1).map((x) => x.id).join(",")}` : ""}`;

/** The day's broadcast: Play speaks the announcement (with the live time), then plays the programme's videos in order. */
export default function ScheduleTable({ days, initial }: { days: DayPlan[]; initial: number }) {
  const [d, setD] = useState(initial);
  const [active, setActive] = useState<{ label: string; videos: Video[]; speaking: boolean; row: number } | null>(null);
  const [clock, setClock] = useState("");
  const stop = useRef<() => void>(() => {});
  const player = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const skip = useRef<() => void>(() => {});
  useEffect(() => { const t = () => setClock(nowIST()); t(); const i = setInterval(t, 20000); return () => clearInterval(i); }, []);
  useEffect(() => () => stop.current(), []);
  const day = days[d];

  const say = (s: Slot) => (s.open ? s.say.replace(/^Good morning/, greeting()) + ` The time now is ${nowIST()}. Today is ${day.day}, and our theme is ${day.theme}.` : s.say);

  function play(rows: number[], label: string) {
    stop.current();
    const slots = rows.map((i) => day.slots[i]);
    const videos = slots.flatMap((s) => s.videos);
    setActive({ label, videos: [], speaking: true, row: rows[0] });
    setTimeout(() => player.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
    const lines = slots.filter((s) => s.say).map((s) => ({ text: `${s.title}. ${say(s)}`, rate: 0.92 }));
    const start = () => { clearTimeout(timer.current); setActive((a) => (a && a.label === label && a.speaking ? { ...a, speaking: false, videos } : a)); };
    skip.current = () => { stop.current(); start(); };
    // If the phone has no voice or never reports the end, start the programme anyway.
    const words = lines.reduce((n, l) => n + l.text.split(/\s+/).length, 0);
    clearTimeout(timer.current);
    timer.current = setTimeout(start, (words / 2.2) * 1000 + 4000);
    const cancel = speakAll(lines, () => {}, start);
    stop.current = () => { clearTimeout(timer.current); cancel(); };
  }
  const halt = () => { stop.current(); setActive(null); };

  return (
    <div>
      <p className="muted small">Current time (India): <b>{clock}</b></p>
      <p className="rep-btns">
        {days.map((x, i) => <button key={x.day} className={`btn${i === d ? " primary" : ""}`} onClick={() => { halt(); setD(i); }}>{x.day.slice(0, 3)}</button>)}
      </p>
      <h3>{day.day} · {day.theme}{d === initial ? " (today)" : ""}</h3>
      <p className="rep-btns">
        <button className="btn primary" onClick={() => play(day.slots.map((_, i) => i), `Whole day · ${day.day}`)}>▶ Play the whole day</button>
        {active && <button className="btn" onClick={halt}>⏹ Stop</button>}
      </p>
      <div className="grid-wrap"><table>
        <thead><tr><th>Time</th><th>Programme</th><th>Duration</th><th>Today’s content</th><th>Play</th></tr></thead>
        <tbody>
          {day.slots.map((s, i) => (
            <tr key={i} className={active?.row === i ? "lb-top" : ""}>
              <td><b>{s.time}</b></td><td><b>{s.title}</b></td><td>{s.duration}</td>
              <td>{s.content}{s.videos.length > 0 && <div className="muted small">{s.videos.map((x) => `${x.title} (${x.channel}, ${x.len})`).join(" · ")}</div>}</td>
              <td><button className="btn" onClick={() => play([i], `${s.time} · ${s.title}`)}>▶ Play now</button></td>
            </tr>
          ))}
        </tbody>
      </table></div>
      <div ref={player}>
        {active && (
          <div className="panel radio-now">
            <h3>📻 Now playing: {active.label}</h3>
            {active.speaking ? <p>🎙️ Announcement… (the programme starts after it) {active.videos.length === 0 && <button className="btn" onClick={() => skip.current()}>⏭ Skip announcement</button>}</p> : active.videos.length ? (
              <>
                <iframe title={active.label} src={embed(active.videos)} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen style={{ width: "100%", aspectRatio: "16/9", border: 0, borderRadius: 8 }} />
                <ol className="small">{active.videos.map((x) => <li key={x.id + x.title}><a href={`https://www.youtube.com/watch?v=${x.id}`} target="_blank" rel="noreferrer">{x.title}</a> · {x.channel} · {x.len}</li>)}</ol>
                <p className="muted small">The videos play one after another. If sound does not start, tap ▶ on the player once.</p>
              </>
            ) : <p>✅ Done.</p>}
          </div>
        )}
      </div>
    </div>
  );
}
