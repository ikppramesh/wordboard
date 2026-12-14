"use client";
import { useEffect, useRef, useState } from "react";
import { speakAll } from "@/lib/speech";
import { LANG_FLAG, type Video } from "@/lib/radio";

/** One programme of the day. `say` is the anchor's announcement; `videos` play after it (none = spoken only). */
export type Slot = { time: string; title: string; duration: string; content: string; say: string; videos: Video[]; open?: boolean; hello?: { text: string; lang: string }; lang?: string };
export type DayPlan = { day: string; theme: string; slots: Slot[] };

const nowIST = () => new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" });
const greeting = () => {
  const h = Number(new Date().toLocaleString("en-GB", { hour: "numeric", hour12: false, timeZone: "Asia/Kolkata" })) % 24;
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
};
const embed = (vs: Video[]) => `https://www.youtube-nocookie.com/embed/${vs[0].id}?autoplay=0&enablejsapi=1&rel=0&playsinline=1&origin=${encodeURIComponent(location.origin)}${vs.length > 1 ? `&playlist=${vs.slice(1).map((x) => x.id).join(",")}` : ""}`;

/** A short burst of radio static while the needle moves. */
function tuningNoise() {
  try {
    const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new C();
    const len = ctx.sampleRate * 0.9;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (0.5 + 0.5 * Math.sin(i / 900)) * (1 - i / len);
    const src = ctx.createBufferSource();
    const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 1800; f.Q.value = 0.7;
    const g = ctx.createGain(); g.gain.value = 0.25;
    src.buffer = buf; src.connect(f).connect(g).connect(ctx.destination); src.start();
    src.onended = () => ctx.close();
  } catch { /* no sound effects: fine */ }
}

const freq = (i: number) => (88.5 + i * 3.7).toFixed(1);

type Active = { label: string; videos: Video[]; speaking: boolean; row: number } | null;

/** The radio set: a dial with one station per programme, ON AIR light, and the sound only (the video is hidden). */
function RadioSet({ slots, active, onTune, onSkip, onStop }: { slots: Slot[]; active: Active; onTune: (i: number) => void; onSkip: () => void; onStop: () => void }) {
  const row = active?.row ?? -1;
  const pos = row < 0 ? 0 : (row / (slots.length - 1)) * 100;
  const now = active ? slots[row] : null;
  const [show, setShow] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  // The player is loaded at the tap (so the browser allows sound) and told to play when the announcement ends.
  useEffect(() => {
    if (!active || active.speaking || !active.videos.length) return;
    const cmd = (func: string, args: unknown[] = []) => frame.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args }), "*");
    const go = () => { cmd("unMute"); cmd("setVolume", [100]); cmd("playVideo"); };
    const ts = [0, 600, 1500, 3000].map((t) => setTimeout(go, t));
    return () => ts.forEach(clearTimeout);
  }, [active]);
  return (
    <div className="radio-set">
      <div className="radio-top">
        <span className={`radio-light${active ? " on" : ""}`}>● ON AIR</span>
        <span className="radio-brand">NETI BALA SIKSHA · SCHOOL RADIO</span>
        <span className="radio-freq">{active ? `${freq(row)} FM` : "-- FM"}</span>
      </div>
      <div className="radio-dial">
        <div className="radio-scale">{slots.map((s, i) => <button key={i} style={{ left: `${(i / (slots.length - 1)) * 100}%` }} className={i === row ? "on" : ""} onClick={() => onTune(i)} title={s.title}><b>{freq(i)}</b><small>{s.time.split("–")[0]}</small></button>)}</div>
        <div className="radio-needle" style={{ left: `calc(34px + (100% - 68px) * ${pos / 100})`, opacity: active ? 1 : 0.35 }} />
      </div>
      <div className="radio-screen">
        {!active ? <p>📻 Choose a station on the dial, or press ▶ Play now in the timetable.</p> : (
          <>
            <p className="radio-title">{now?.title}{active.label.startsWith("Whole") ? " · whole day" : ""}</p>
            <p className="radio-sub">{active.speaking ? "🎙️ Anchor announcement…" : active.videos.length ? `🎵 ${active.videos[0].title} · ${LANG_FLAG[active.videos[0].lang]}` : "✅ Done"}</p>
            {active.speaking ? <div className="radio-eq speaking"><i /><i /><i /><i /><i /></div> : active.videos.length > 0 && <div className="radio-eq"><i /><i /><i /><i /><i /></div>}
            {!active.speaking && active.videos.length > 1 && <ol className="small radio-list">{active.videos.map((x, i) => <li key={x.id + i}>{x.title} <span className="muted">· {LANG_FLAG[x.lang]} · {x.len} · {x.channel}</span></li>)}</ol>}
          </>
        )}
      </div>
      <div className="radio-knobs">
        <button className="btn" disabled={row <= 0} onClick={() => onTune(row - 1)}>⏮ Prev</button>
        {active ? <button className="btn" onClick={onStop}>⏹ Stop</button> : <button className="btn primary" onClick={() => onTune(0)}>▶ Switch on</button>}
        {active?.speaking && <button className="btn" onClick={onSkip}>⏭ Skip announcement</button>}
        {active && !active.speaking && active.videos.length > 0 && <button className="btn" onClick={() => setShow(!show)}>{show ? "Hide player" : "🔈 No sound? Tap here"}</button>}
        <button className="btn" disabled={row >= slots.length - 1} onClick={() => onTune(row + 1)}>Next ⏭</button>
      </div>
      {/* The programme's sound: the player is kept off-screen so it sounds like a radio. */}
      {active && active.videos.length > 0 && (
        <iframe ref={frame} key={active.label} className={show ? "radio-audio shown" : "radio-audio"} title="radio audio" src={embed(active.videos)} allow="autoplay; encrypted-media" />
      )}
    </div>
  );
}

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

  const list = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}` : xs[0]);
  /** Telugu greeting, welcome with the time, then what each programme will play. */
  function announce(slots: Slot[]) {
    const te = greeting() === "Good morning" ? "శుభోదయం పిల్లలూ!" : "శుభ మధ్యాహ్నం పిల్లలూ!";
    return [
      { text: te, lang: "te-IN", rate: 0.9 },
      { text: `Welcome to Neti Bala Siksha School Radio. The time now is ${nowIST()}. Today is ${day.day}, and our theme is ${day.theme}.`, rate: 0.92 },
      ...slots.map((s) => ({ text: `${s.title}. ${s.say}${s.videos.length ? ` Now we are going to play: ${list(s.videos.map((x) => x.title.replace(/\s*\(.*?\)/g, "")))}.` : ""}`, rate: 0.92 })),
    ];
  }

  function play(rows: number[], label: string) {
    stop.current();
    const slots = rows.map((i) => day.slots[i]);
    const videos = slots.flatMap((s) => s.videos);
    tuningNoise();
    setActive({ label, videos, speaking: true, row: rows[0] });
    setTimeout(() => player.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
    const lines = announce(slots);
    const start = () => { clearTimeout(timer.current); setActive((a) => (a && a.label === label && a.speaking ? { ...a, speaking: false } : a)); };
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
              <td>{s.content}{s.videos.length > 0 && <div className="muted small">{s.lang && <b>{s.lang} · </b>}{s.videos.map((x) => `${x.title} (${LANG_FLAG[x.lang]}, ${x.len})`).join(" · ")}</div>}</td>
              <td><button className="btn" onClick={() => play([i], `${s.time} · ${s.title}`)}>▶ Play now</button></td>
            </tr>
          ))}
        </tbody>
      </table></div>
      <div ref={player}>
        <RadioSet slots={day.slots} active={active} onTune={(i) => play([i], `${day.slots[i].time} · ${day.slots[i].title}`)} onSkip={() => skip.current()} onStop={halt} />
      </div>
    </div>
  );
}
