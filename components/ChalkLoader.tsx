/* A chalkboard-style loader: a chalk ring that draws itself round, with the school name and "Loading…".
 * Pure CSS (no JavaScript), so it also works in the Android WebView. Motion stops for reduced-motion users. */
export default function ChalkLoader({ label = "Loading…", full = false }: { label?: string; full?: boolean }) {
  return (
    <div className={`chalk-loader${full ? " full" : ""}`} role="status" aria-live="polite">
      <svg className="cl-ring" viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r="18" />
      </svg>
      <div className="cl-text">
        <span className="cl-te">నేటి బాల శిక్ష</span>
        <span className="cl-en">{label}</span>
      </div>
    </div>
  );
}
