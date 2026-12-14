import type { Highlight } from "@/lib/history";

/** Endless scrolling "On this day" strip for the home page. Pure CSS, pauses on hover. */
export default function HistoryTicker({ label, items }: { label: string; items: Highlight[] }) {
  if (!items.length) return null;
  const row = items.map((h, i) => (
    <span className="tk-item" key={i}>
      <b className="tk-year">{h.kind === "born" ? "🎂" : h.kind === "remember" ? "🙏" : "🇮🇳"} {h.year}</b> {h.kind === "born" ? `Born: ${h.text}` : h.kind === "remember" ? `Remembering ${h.text}` : h.text}
    </span>
  ));
  return (
    <section className="ticker" aria-label={`On this day, ${label}`}>
      <span className="tk-label">
        <IndiaFlag />
        <span className="tk-label-txt">On this day in India<small>{label}</small></span>
      </span>
      <div className="tk-track"><div className="tk-move">{row}<span aria-hidden>{row}</span></div></div>
    </section>
  );
}

/** India's flag drawn in SVG (the 🇮🇳 emoji shows as "IN" on Windows), with a gentle wave. */
function IndiaFlag() {
  return (
    <svg className="tk-flag" viewBox="0 0 30 20" width="42" height="28" role="img" aria-label="Flag of India">
      <rect width="30" height="20" fill="#fff" />
      <rect width="30" height="6.67" fill="#FF9933" />
      <rect y="13.33" width="30" height="6.67" fill="#138808" />
      <circle cx="15" cy="10" r="2.8" fill="none" stroke="#000080" strokeWidth=".5" />
      <circle cx="15" cy="10" r=".55" fill="#000080" />
      {Array.from({ length: 24 }, (_, i) => (
        <line key={i} x1="15" y1="10" x2={15 + 2.8 * Math.cos((i * Math.PI) / 12)} y2={10 + 2.8 * Math.sin((i * Math.PI) / 12)} stroke="#000080" strokeWidth=".18" />
      ))}
    </svg>
  );
}
