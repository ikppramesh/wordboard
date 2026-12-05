"use client";

/** Opens the browser's print dialog for the issue; "Save as PDF" there gives the PDF. */
export default function PrintIssue() {
  return (
    <button type="button" className="np-print" onClick={() => window.print()}>
      🖨️ Print / Download PDF <span className="te">ముద్రించు</span>
    </button>
  );
}
