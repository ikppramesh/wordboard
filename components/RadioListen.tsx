"use client";
import { useEffect, useState } from "react";
import { PLAYLISTS, audioKind, type RadioItem } from "@/lib/radio";
import { youtubeId } from "@/lib/activities";
import { speakAll, stopSpeaking } from "@/lib/speech";

function Player({ it }: { it: RadioItem }) {
  const kind = audioKind(it.url);
  const yt = kind === "youtube" ? youtubeId(it.url) : null;
  return (
    <div className="panel radio-item">
      <b>{it.title}</b>
      <div className="muted small">{it.date} · {it.language}{it.speaker ? ` · 🎙️ ${it.speaker}` : ""}</div>
      {it.topic && <p>{it.topic}</p>}
      {kind === "audio" && <audio controls preload="none" src={it.url} style={{ width: "100%" }} />}
      {yt && <iframe title={it.title} loading="lazy" src={`https://www.youtube-nocookie.com/embed/${yt}`} allow="encrypted-media; picture-in-picture" allowFullScreen style={{ width: "100%", aspectRatio: "16/9", border: 0, borderRadius: 8 }} />}
      {!yt && kind !== "audio" && <a className="btn" href={it.url} target="_blank" rel="noreferrer">▶ Open programme</a>}
    </div>
  );
}

/** Playlist tabs: Listen Live / Listen Again, filtered by playlist. */
export function RadioListen({ items }: { items: RadioItem[] }) {
  const [tab, setTab] = useState<string>("All");
  const shown = tab === "All" ? items : items.filter((i) => i.playlist === tab);
  return (
    <div>
      <div className="rep-btns" role="tablist">
        {["All", ...PLAYLISTS].map((p) => <button key={p} className={`btn${tab === p ? " primary" : ""}`} onClick={() => setTab(p)}>{p}</button>)}
      </div>
      {shown.length ? shown.map((i) => <Player key={i.id} it={i} />) : <p className="muted">No programmes in this playlist yet. Teachers can add them in the Control Center.</p>}
    </div>
  );
}

export function ReadAloud({ text, label = "🔊 Read aloud" }: { text: string; label?: string }) {
  useEffect(() => () => stopSpeaking(), []); // leaving the page stops the voice
  return <button className="btn" onClick={() => speakAll([{ text, lang: "en-IN", rate: 0.92 }], () => {}, () => {}, { indianFemale: true })}>{label}</button>;
}

export function SuggestForm() {
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [msg, setMsg] = useState("");
  async function send(e: React.FormEvent) {
    e.preventDefault();
    const r = await fetch("/api/radio-suggest", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name, text }) }).catch(() => null);
    if (r?.ok) { setMsg("✅ Thank you! Your idea reached the radio team."); setText(""); }
    else setMsg("⚠️ " + ((await r?.json().catch(() => null))?.error ?? "Could not send. Check your internet."));
  }
  return (
    <form className="panel" onSubmit={send}>
      <h2>💡 Suggest a topic</h2>
      <p className="muted small">Tell us what you would like to hear. Please do not write phone numbers or addresses.</p>
      <div className="form-grid">
        <label>Your first name (optional)<input value={name} maxLength={40} onChange={(e) => setName(e.target.value)} /></label>
        <label>Topic idea *<textarea rows={3} maxLength={300} value={text} onChange={(e) => setText(e.target.value)} /></label>
      </div>
      <div className="actions"><button className="btn primary">Send idea</button> <span>{msg}</span></div>
    </form>
  );
}
