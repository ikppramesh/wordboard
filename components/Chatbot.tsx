"use client";
import { useEffect, useRef, useState } from "react";

type Msg = { role: "bot" | "user"; text: string; refused?: boolean };

const HELLO: Msg = {
  role: "bot",
  text: "Hi! I’m the Neti Bala Siksha helper. I can tell you about today’s word, any word of the course, Children Activities, the newsletter and how to use this site.\n\nనమస్కారం! ఈ సైట్ గురించి మాత్రమే సహాయం చేస్తాను.",
};
const SUGGESTIONS = ["Today’s word", "What are Level 1 words?", "Show Children Activities", "How do I use the quiz?", "What is the AI Knowledge Center?"];

/** Floating helper on the home page only. Talks to /api/chat; no keys or personal details are sent. */
export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([HELLO]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const log = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [msgs, busy]);

  async function ask(q: string) {
    const question = q.trim();
    if (!question || busy) return;
    setMsgs((m) => [...m, { role: "user", text: question }]);
    setText("");
    setBusy(true);
    try {
      const r = await fetch("/api/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ message: question }) });
      const j = await r.json().catch(() => ({}));
      const reply = j.answer || j.error || "Sorry, please try again in a moment.\nక్షమించండి, మళ్లీ ప్రయత్నించండి.";
      setMsgs((m) => [...m, { role: "bot", text: reply, refused: j.kind === "refused" }]);
    } catch {
      setMsgs((m) => [...m, { role: "bot", text: "Sorry, I could not connect. Please try again.\nక్షమించండి, ఇప్పుడు కనెక్ట్ కాలేదు." }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {open && (
        <section className="chatbot" aria-label="Neti Bala Siksha helper">
          <header className="cb-head">
            <b>🤖 Ask Neti · అడగండి</b>
            <button className="cb-close" onClick={() => setOpen(false)} aria-label="Close helper">✕</button>
          </header>
          <div className="cb-log" ref={log} aria-live="polite">
            {msgs.map((m, i) => (
              <div key={i} className={`cb-msg ${m.role}${m.refused ? " refused" : ""}`}>{m.text}</div>
            ))}
            {busy && <div className="cb-msg bot typing" role="status" aria-label="Thinking"><span className="cl-dots" aria-hidden="true"><i /><i /><i /></span></div>}
          </div>
          {msgs.length <= 1 && (
            <div className="cb-chips">
              {SUGGESTIONS.map((s) => <button key={s} onClick={() => ask(s)}>{s}</button>)}
            </div>
          )}
          <form className="cb-form" onSubmit={(e) => { e.preventDefault(); ask(text); }}>
            <input value={text} onChange={(e) => setText(e.target.value)} maxLength={300} placeholder="Ask about a word… / పదం గురించి అడగండి" aria-label="Your question" />
            <button className="btn primary" disabled={busy || !text.trim()}>Send</button>
          </form>
          <p className="cb-note">Only about this website. Please do not type your name or other personal details.</p>
        </section>
      )}
      <button className="cb-fab" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={open ? "Close helper" : "Ask the helper"}>
        <span aria-hidden>{open ? "✕" : "💬"}</span>
        {!open && <small>Ask · అడగండి</small>}
      </button>
    </>
  );
}
