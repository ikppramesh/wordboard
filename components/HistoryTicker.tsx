import type { Highlight } from "@/lib/history";

/** Endless scrolling "On this day" strip for the home page. Pure CSS, pauses on hover. */
export default function HistoryTicker({ label, items }: { label: string; items: Highlight[] }) {
  if (!items.length) return null;
  const row = items.map((h, i) => (
    <span className="tk-item" key={i}>
      <b className="tk-year">{h.kind === "born" ? "🎂" : "⭐"} {h.year}</b> {h.kind === "born" ? `Born: ${h.text}` : h.text}
    </span>
  ));
  return (
    <section className="ticker" aria-label={`On this day, ${label}`}>
      <span className="tk-label">📅 On this day<small>{label}</small></span>
      <div className="tk-track"><div className="tk-move">{row}<span aria-hidden>{row}</span></div></div>
    </section>
  );
}
