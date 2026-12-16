/* Floating loader: English, Telugu and Hindi letters circle in the air, with no box behind them.
 * Pure CSS (no JavaScript), so it also works in the Android WebView.
 * Under reduced-motion the ring stays still. */
const LETTERS = ["A", "అ", "अ", "B", "ఆ", "आ", "C", "ఇ", "इ", "D"];
const COLORS = ["#ff3d7a", "#ff9f43", "#f5c400", "#2ecc71", "#00b8d9", "#6a7bff", "#b15cff", "#ff5fc8", "#1fbf8f", "#ff6b4a"];

export default function ChalkLoader({ label = "Loading…", full = false }: { label?: string; full?: boolean }) {
  return (
    <div className={`chalk-loader${full ? " full" : ""}`} role="status" aria-live="polite">
      <div className="cl-ring" aria-hidden="true">
        {LETTERS.map((ch, i) => (
          <span key={ch} className="cl-orb" style={{ ["--a" as string]: `${(360 / LETTERS.length) * i}deg`, color: COLORS[i] }}>
            <b>{ch}</b>
          </span>
        ))}
        <img className="cl-core" src="/logo.webp" alt="Neti Bala Siksha logo" width={240} height={192} />
      </div>
      <div className="cl-text">
        <span className="cl-te">నేటి బాల శిక్ష</span>
        <span className="cl-en">{label}</span>
      </div>
    </div>
  );
}
