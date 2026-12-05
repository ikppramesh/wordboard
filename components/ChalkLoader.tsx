/* A chalkboard-style loader: Telugu and English letters write themselves in one after another,
 * with the school name beneath. Pure CSS (no JavaScript), so it also works in the Android WebView.
 * Under reduced-motion the letters simply stay on the board. */
const LETTERS = ["అ", "A", "ఆ", "B", "ఇ", "C"];

export default function ChalkLoader({ label = "Loading…", full = false }: { label?: string; full?: boolean }) {
  return (
    <div className={`chalk-loader${full ? " full" : ""}`} role="status" aria-live="polite">
      <div className="cl-letters" aria-hidden="true">
        {LETTERS.map((ch, i) => (
          <span key={ch} className={/[A-Za-z]/.test(ch) ? "cl-en" : "cl-te"} style={{ animationDelay: `${i * 0.22}s` }}>{ch}</span>
        ))}
      </div>
      <div className="cl-text">
        <span className="cl-te">నేటి బాల శిక్ష</span>
        <span className="cl-en">{label}</span>
      </div>
    </div>
  );
}
