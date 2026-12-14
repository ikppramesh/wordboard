"use client";
import { useEffect, useRef, useState } from "react";
import { speakAll, warmUpSpeech } from "@/lib/speech";
import { LANG_FLAG, type Video } from "@/lib/radio";

/** One programme of the day. `say` is the anchor's announcement; `videos` play after it (none = spoken only). */
export type Slot = { time: string; title: string; duration: string; content: string; say: string; videos: Video[]; open?: boolean; hello?: { text: string; lang: string }; lang?: string; prayer?: string[]; quiet?: boolean };
export type DayPlan = { day: string; theme: string; slots: Slot[] };

const nowIST = () => new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" });
const ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty"];
/** The India time in English words, e.g. "eight twenty-nine p.m.", so every voice reads it in English. */
const timeWords = () => {
  const [h, m] = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata" }).split(":").map(Number);
  const hh = ONES[h % 12 || 12];
  const mm = m === 0 ? "o'clock" : m < 10 ? `oh ${ONES[m]}` : m < 20 ? ONES[m] : `${TENS[Math.floor(m / 10)]}${m % 10 ? "-" + ONES[m % 10] : ""}`;
  return `${hh} ${mm} ${h < 12 ? "in the morning" : h < 17 ? "in the afternoon" : "in the evening"}`;
};
/** India date, minutes since midnight and weekday (0 = Sunday). */
const istNow = () => {
  const t = new Date(Date.now() + 5.5 * 3600_000);
  return { date: t.toISOString().slice(0, 10), mins: t.getUTCHours() * 60 + t.getUTCMinutes(), weekday: t.getUTCDay() };
};
/** "12:15–1:00 PM" → [735, 780] minutes. */
function slotRange(time: string): [number, number] {
  const [a, b] = time.split("–");
  const end = b.trim(), pm = /PM/i.test(end);
  const toMin = (x: string, isPm: boolean) => { const [h, m] = x.replace(/\s*(AM|PM)/i, "").split(":").map(Number); return ((h % 12) + (isPm ? 12 : 0)) * 60 + m; };
  const startPm = /AM|PM/i.test(a) ? /PM/i.test(a) : pm && !(Number(a.split(":")[0]) > Number(end.split(":")[0]) && Number(a.split(":")[0]) !== 12);
  return [toMin(a, startPm), toMin(end, pm)];
}
const greeting = () => {
  const h = Number(new Date().toLocaleString("en-GB", { hour: "numeric", hour12: false, timeZone: "Asia/Kolkata" })) % 24;
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
};
// The first video must also be in "playlist", or the player starts at the second one.
const embed = (vs: Video[]) => `https://www.youtube-nocookie.com/embed/${vs[0].id}?autoplay=0&enablejsapi=1&rel=0&playsinline=1&origin=${encodeURIComponent(location.origin)}${vs.length > 1 ? `&playlist=${vs.map((x) => x.id).join(",")}` : ""}`;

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


type Active = { label: string; videos: Video[]; speaking: boolean; row: number } | null;

/** The radio set: a dial with one station per programme, ON AIR light, and the sound only (the video is hidden). */
function RadioSet({ slots, active, clock, next, admin, power, onTune, onSkip, onStop }: { slots: Slot[]; active: Active; clock: string; next: string; admin: boolean; power: { on: boolean; toggle: () => void }; onTune: (i: number) => void; onSkip: () => void; onStop: () => void }) {
  const row = active?.row ?? -1;
  const now = active ? slots[row] : null;
  const [show, setShow] = useState(false);
  const [blocked, setBlocked] = useState(false); // the phone did not let the sound start by itself
  const frame = useRef<HTMLIFrameElement>(null);
  const ytState = useRef(-1); // YouTube player state: 1 = playing
  // Listen to the player, so we know whether the sound really started.
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (!/youtube(-nocookie)?\.com$/.test(new URL(e.origin).hostname)) return;
      try {
        const d = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
        const st = d?.event === "onStateChange" ? d.info : d?.info?.playerState;
        if (typeof st === "number") { ytState.current = st; if (st === 1) setBlocked(false); }
      } catch { /* not a player message */ }
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, []);
  useEffect(() => { ytState.current = -1; setShow(false); setBlocked(false); }, [active?.label]);
  // The player is loaded at the tap (so the browser allows sound) and told to play when the announcement ends.
  useEffect(() => {
    if (!active || active.speaking || !active.videos.length) return;
    const win = () => frame.current?.contentWindow;
    const cmd = (func: string, args: unknown[] = []) => win()?.postMessage(JSON.stringify({ event: "command", func, args }), "*");
    const go = () => { win()?.postMessage(JSON.stringify({ event: "listening", id: 1, channel: "widget" }), "*"); cmd("unMute"); cmd("setVolume", [100]); cmd("playVideo"); };
    const ts = [0, 400, 1200, 2500].map((t) => setTimeout(go, t));
    // Phones (and the Android app) only start sound from a tap: show the player so one tap starts it.
    const check = setTimeout(() => { if (ytState.current !== 1) { setBlocked(true); setShow(true); } }, 4500);
    return () => { ts.forEach(clearTimeout); clearTimeout(check); };
  }, [active]);
  const ICON = ["🇮🇳", "🔤", "📚", "🍱", "🏃", "🇮🇳"];
  const SHORT = ["Vande Mataram", "Word of the Day", "Learning Hour", "Lunch", "Life Skills", "National Anthem"];
  const on = !!active;
  const playing = active && !active.speaking && active.videos.length > 0;
  return (
    <div className={`rset${on ? " on" : ""}${playing ? " playing" : ""}`}>
      <div className="rset-antenna" aria-hidden />
      <div className="rset-body">
        <div className="rset-head">
          <span className="rset-light">● ON AIR</span>
          <span className="rset-brand">NETI BALA SIKSHA <small>SCHOOL RADIO</small></span>
        </div>
        <div className="rset-main">
          <div className="rset-speaker" aria-hidden><div className="rset-cone" /></div>
          <div className="rset-panel">
            <div className="rset-lcd">
              <div className="rset-lcd-top"><span className="rset-clock">{clock || "--:--"}</span><span className="rset-state">{!on ? "STANDBY" : active.speaking ? "ANNOUNCING" : playing ? "LIVE" : "DONE"}</span></div>
              {!on ? <><p className="rset-title">{next || "📻 Tap a time on the dial to tune in"}</p><p className="rset-sub">{admin ? "Tap a time on the dial to listen now" : power.on ? "Radio is on: programmes play at their times" : "Press the power button to switch the radio on"}</p></> : (
                <>
                  <p className="rset-title">{now?.time} · {now?.title}{active.label.startsWith("Whole") ? " · whole day" : ""}</p>
                  <p className="rset-sub">{active.speaking ? "🎙️ Anchor announcement…" : playing ? `🎵 ${active.videos[0].title} · ${LANG_FLAG[active.videos[0].lang]}` : "✅ Programme finished"}</p>
                  <div className={`rset-eq${active.speaking ? " speaking" : ""}${on ? "" : " off"}`}>{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ animationDelay: `${(i * 137) % 900}ms` }} />)}</div>
                </>
              )}
            </div>
            <div className="rset-dial">
              {slots.map((s, i) => (
                <button key={i} className={i === row ? "on" : ""} disabled={!admin} onClick={() => admin && onTune(i)} title={s.title}>
                  <span className="ico">{ICON[i]}</span><b>{s.time.split("–")[0].replace(/ ?(AM|PM)/, "")}</b><small>{SHORT[i]}</small>
                </button>
              ))}
              <div className="rset-needle" style={{ left: `${((Math.max(row, 0) + 0.5) / slots.length) * 100}%`, opacity: on ? 1 : 0.3 }} />
            </div>
          </div>
        </div>
        <div className="rset-controls">
          {admin && <button className="rknob" disabled={row <= 0} onClick={() => onTune(row - 1)} aria-label="Previous programme"><IcPrev /></button>}
          {admin
            ? (on ? <button className="rknob big" onClick={onStop} aria-label="Stop"><IcStop /></button> : <button className="rknob big go" onClick={() => onTune(0)} aria-label="Switch on"><IcPower /></button>)
            : <button className={`rknob big${power.on ? "" : " go"}`} onClick={power.toggle} aria-label={power.on ? "Switch off" : "Switch on"}>{power.on ? <IcStop /> : <IcPower />}</button>}
          {admin && <button className="rknob" disabled={row >= slots.length - 1} onClick={() => onTune(row + 1)} aria-label="Next programme"><IcNext /></button>}
        </div>
        <div className="rset-extra">
          {admin && active?.speaking && <button className="btn" onClick={onSkip}>⏭ Skip announcement</button>}
          {playing && !blocked && <button className="btn" onClick={() => setShow(!show)}>{show ? "Hide player" : "🔈 No sound? Tap here"}</button>}
          {playing && blocked && <p className="rset-tap">👇 Your phone needs one tap: press ▶ on the player below to start the sound.</p>}
        </div>
        {playing && active.videos.length > 1 && <ol className="rset-list">{active.videos.map((x, i) => <li key={x.id + i}>{x.title} <span>· {LANG_FLAG[x.lang]} · {x.len}</span></li>)}</ol>}
      </div>
      {active && active.videos.length > 0 && (
        <iframe ref={frame} key={active.label} className={show ? "radio-audio shown" : "radio-audio"} title="radio audio" src={embed(active.videos)} allow="autoplay; encrypted-media" onLoad={() => frame.current?.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: 1, channel: "widget" }), "*")} />
      )}
    </div>
  );
}

/** The day's broadcast: Play speaks the announcement (with the live time), then plays the programme's videos in order. */
/* Knob icons are drawn (SVG), not font symbols: some Android phones and the app's WebView have no glyph for ⏻. */
const svg = (d: React.ReactNode) => <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true">{d}</svg>;
const IcPrev = () => svg(<><rect x="4" y="5" width="3" height="14" rx="1" /><path d="M20 5v14L8 12z" /></>);
const IcNext = () => svg(<><rect x="17" y="5" width="3" height="14" rx="1" /><path d="M4 5v14l12-7z" /></>);
const IcStop = () => svg(<rect x="6" y="6" width="12" height="12" rx="2" />);
const IcPower = () => <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M12 3v8" /><path d="M6.3 7.3a8 8 0 1 0 11.4 0" /></svg>;

export default function ScheduleTable({ days, initial, admin = false }: { days: DayPlan[]; initial: number; admin?: boolean }) {
  const [d, setD] = useState(initial);
  const [active, setActive] = useState<{ label: string; videos: Video[]; speaking: boolean; row: number } | null>(null);
  const [clock, setClock] = useState("");
  const stop = useRef<() => void>(() => {});
  const player = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const skip = useRef<() => void>(() => {});
  useEffect(() => { const t = () => setClock(nowIST()); t(); const i = setInterval(t, 5000); return () => clearInterval(i); }, []);
  useEffect(() => () => stop.current(), []);
  const day = days[d];

  const list = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}` : xs[0]);
  /** Telugu greeting, welcome with the time, then what each programme will play. */
  function announce(slots: Slot[], day: DayPlan) {
    const te = greeting() === "Good morning" ? "శుభోదయం పిల్లలూ!" : "శుభ మధ్యాహ్నం పిల్లలూ!";
    return [
      { text: te, lang: "te-IN", rate: 0.9 },
      { text: `Welcome to Neti Bala Siksha School Radio. The time now is ${timeWords()}. Today is ${day.day}, and our theme is ${day.theme}.`, lang: "en-IN", rate: 0.92 },
      ...slots.flatMap((s) => [
        { text: `${s.title}. ${s.say}`, lang: "en-IN", rate: 0.92 },
        ...(s.prayer ?? []).map((t) => ({ text: t, lang: "te-IN", rate: 0.8 })),
        ...(s.videos.length && !s.quiet ? [{ text: `Now we are going to play: ${list(s.videos.map((x) => x.title.replace(/\s*\(.*?\)/g, "")))}.`, lang: "en-IN", rate: 0.92 }] : []),
      ]),
    ];
  }

  function play(rows: number[], label: string, di = d) {
    stop.current();
    const day = days[di];
    const slots = rows.map((i) => day.slots[i]);
    const videos = slots.flatMap((s) => s.videos);
    tuningNoise();
    setActive({ label, videos, speaking: true, row: rows[0] });
    setTimeout(() => player.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
    const lines = announce(slots, day);
    const start = () => { clearTimeout(timer.current); setActive((a) => (a && a.label === label && a.speaking ? { ...a, speaking: false } : a)); };
    skip.current = () => { stop.current(); start(); };
    // If the phone has no voice or never reports the end, start the programme anyway.
    const words = lines.reduce((n, l) => n + l.text.split(/\s+/).length, 0);
    clearTimeout(timer.current);
    timer.current = setTimeout(start, (words / 2.2) * 1000 + 4000);
    const cancel = speakAll(lines, () => {}, start, { indianFemale: true });
    stop.current = () => { clearTimeout(timer.current); cancel(); };
  }
  const halt = () => { stop.current(); setActive(null); };

  /* ---- automatic broadcast by the IST timetable (Mon–Sat) ---- */
  const [auto, setAuto] = useState(false);
  const [next, setNext] = useState("");
  const autoRow = useRef<string | null>(null); // "date|row" of the programme started automatically
  const playRef = useRef(play); playRef.current = play;
  const haltRef = useRef(halt); haltRef.current = halt;
  useEffect(() => { if (localStorage.getItem("nbs-radio-auto") === "1") setNext("Tap “Auto broadcast” once to switch it on."); }, []);
  useEffect(() => {
    const today = days[initial];
    const tick = () => {
      const { date, mins, weekday } = istNow();
      const ranges = today.slots.map((s) => slotRange(s.time));
      const cur = weekday === 0 ? -1 : ranges.findIndex(([a, b]) => mins >= a && mins < b);
      const upcoming = weekday === 0 ? -1 : ranges.findIndex(([a]) => a > mins);
      setNext(weekday === 0 ? "Sunday: no broadcast today." : cur >= 0 ? `On air now: ${today.slots[cur].title}` : upcoming >= 0 ? `Next: ${today.slots[upcoming].time.split("–")[0]}${/AM|PM/.test(today.slots[upcoming].time.split("–")[0]) ? "" : " " + today.slots[upcoming].time.slice(-2)} · ${today.slots[upcoming].title}` : `Today’s broadcast is over. See you ${weekday === 6 ? "on Monday" : "tomorrow"} at 9:05 AM.`);
      if (!auto) return;
      const key = cur >= 0 ? `${date}|${cur}` : null;
      if (key && autoRow.current !== key) {
        autoRow.current = key;
        setD(initial);
        playRef.current([cur], `${today.slots[cur].time} · ${today.slots[cur].title}`, initial);
      } else if (!key && autoRow.current) {
        haltRef.current(); // the programme's time is over
        autoRow.current = null;
      }
    };
    tick();
    const i = setInterval(tick, 10000);
    return () => clearInterval(i);
  }, [auto, days, initial]);
  function toggleAuto() {
    const on = !auto;
    setAuto(on);
    localStorage.setItem("nbs-radio-auto", on ? "1" : "0");
    if (on) warmUpSpeech(); else haltRef.current();
  }

  return (
    <div>
      <p className="rep-btns">
        {days.map((x, i) => <button key={x.day} className={`btn${i === d ? " primary" : ""}`} onClick={() => { halt(); setD(i); }}>{x.day.slice(0, 3)}</button>)}
      </p>
      <h3>{day.day} · {day.theme}{d === initial ? " (today)" : ""}</h3>
      {admin && (
        <>
      <div className={`radio-auto${auto ? " on" : ""}`}>
        <button className={`btn${auto ? " primary" : ""}`} onClick={toggleAuto}>{auto ? "🕘 Auto broadcast: ON" : "🕘 Auto broadcast: OFF"}</button>
        <span>{auto ? "Plays each programme at its time (India time), Monday to Saturday. Keep this page open." : "Switch on at school to play each programme automatically at its time."} <b>{next}</b></span>
      </div>
      <p className="rep-btns">
        <button className="btn" onClick={() => play(day.slots.map((_, i) => i), `Whole day · ${day.day}`)}>▶ Play the whole day (test)</button>
        {active && <button className="btn" onClick={halt}>⏹ Stop</button>}
      </p>
        </>
      )}
      <div ref={player}>
        <RadioSet admin={admin} power={{ on: auto, toggle: toggleAuto }} next={next} clock={clock} slots={day.slots} active={active} onTune={(i) => play([i], `${day.slots[i].time} · ${day.slots[i].title}`)} onSkip={() => skip.current()} onStop={halt} />
      </div>
      <div className="grid-wrap"><table className="radio-table">
        <thead><tr><th>Time</th><th>Programme</th><th>Today’s content</th>{admin && <th>Play</th>}</tr></thead>
        <tbody>
          {day.slots.map((s, i) => (
            <tr key={i} className={active?.row === i ? "lb-top" : ""}>
              <td data-l="Time"><b>{s.time}</b></td><td data-l="Programme"><b>{s.title}</b> <span className="muted small">({s.duration})</span></td>
              <td data-l="Content">{s.content}{s.videos.length > 0 && <div className="muted small">{s.lang && <b>{s.lang} · </b>}{s.videos.map((x) => `${x.title} (${LANG_FLAG[x.lang]}, ${x.len})`).join(" · ")}</div>}</td>
              {admin && <td data-l=""><button className="btn" onClick={() => play([i], `${s.time} · ${s.title}`)}>▶ Play</button></td>}
            </tr>
          ))}
        </tbody>
      </table></div>
    </div>
  );
}
