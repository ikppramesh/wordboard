"use client";
import { useEffect, useState } from "react";
import type { Review } from "@/lib/reviews";

const TOKENS_KEY = "nbs_review_tokens";
const readTokens = (): Record<string, string> => {
  try { return JSON.parse(localStorage.getItem(TOKENS_KEY) || "{}"); } catch { return {}; }
};
const writeTokens = (t: Record<string, string>) => localStorage.setItem(TOKENS_KEY, JSON.stringify(t));

const stars = (n: number) => "★".repeat(n) + "☆".repeat(5 - n);
const when = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

/** Visitor reviews on the home page: anyone can post; the writer (this browser) or a signed-in teacher can delete. */
export default function Reviews({ initial }: { initial: Review[] }) {
  const [items, setItems] = useState(initial);
  const [tokens, setTokens] = useState<Record<string, string>>({});
  const [teacher, setTeacher] = useState(false);
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    setTokens(readTokens());
    fetch("/api/admin/session", { cache: "no-store" }).then((r) => r.json()).then((j) => setTeacher(!!j.ok)).catch(() => {});
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const r = await fetch("/api/reviews", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name, rating, message, website }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) return setMsg({ ok: false, text: j.error || "Could not send your review" });
      if (j.item && j.token) {
        const t = { ...readTokens(), [j.item.id]: j.token };
        writeTokens(t);
        setTokens(t);
        setItems((xs) => [j.item, ...xs]);
      }
      setName("");
      setMessage("");
      setRating(5);
      setMsg({ ok: true, text: "Thank you! Your review is posted." });
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this review?")) return;
    const headers: Record<string, string> = {};
    if (tokens[id]) headers["x-review-token"] = tokens[id];
    const r = await fetch(`/api/reviews?id=${encodeURIComponent(id)}`, { method: "DELETE", headers });
    if (!r.ok) {
      const j = await r.json().catch(() => ({}));
      return alert(j.error || "Could not delete");
    }
    setItems((xs) => xs.filter((x) => x.id !== id));
    const t = readTokens();
    delete t[id];
    writeTokens(t);
    setTokens(t);
  }

  const avg = items.length ? items.reduce((s, x) => s + x.rating, 0) / items.length : 0;

  return (
    <section className="reviews" aria-labelledby="reviews-title">
      <h2 id="reviews-title">Reviews &amp; feedback <span className="ht-te">మీ అభిప్రాయం</span></h2>
      {items.length > 0 && (
        <p className="rv-summary"><span className="rv-stars" aria-hidden>{stars(Math.round(avg))}</span> {avg.toFixed(1)} / 5 · {items.length} review{items.length === 1 ? "" : "s"}</p>
      )}

      <form className="rv-form" onSubmit={submit}>
        <div className="rv-row">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" aria-label="Your name" maxLength={60} required />
          <div className="rv-rate" role="radiogroup" aria-label="Rating">
            {[1, 2, 3, 4, 5].map((n) => (
              <button type="button" key={n} role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} className={n <= rating ? "on" : ""} onClick={() => setRating(n)}>★</button>
            ))}
          </div>
        </div>
        <textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="What do you like? What can we do better?" aria-label="Your review" maxLength={1000} rows={3} required />
        <input className="rv-hp" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} aria-hidden />
        <div className="rv-row">
          <button className="btn primary" disabled={busy}>{busy ? "Sending…" : "Post review"}</button>
          {msg && <span className={msg.ok ? "rv-ok" : "bad-msg"}>{msg.text}</span>}
        </div>
        <p className="muted small">Reviews are public. You can delete your own review from this browser.</p>
      </form>

      {items.length === 0 ? (
        <p className="muted">No reviews yet. Be the first!</p>
      ) : (
        <ul className="rv-list">
          {items.map((r) => (
            <li key={r.id} className="rv-item">
              <div className="rv-head">
                <b>{r.name}</b>
                <span className="rv-stars" aria-label={`${r.rating} out of 5`}>{stars(r.rating)}</span>
                <span className="muted small">{when(r.created)}</span>
                {(tokens[r.id] || teacher) && (
                  <button type="button" className="rv-del" onClick={() => remove(r.id)} aria-label={`Delete review by ${r.name}`}>🗑 Delete</button>
                )}
              </div>
              <p>{r.message}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
