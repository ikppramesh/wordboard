/** Print only the element(s) marked .print-target (the browser's Print dialog also offers "Save as PDF"). */
export function printElement() {
  if (typeof window === "undefined") return;
  if (window.NBSAndroid) { alert("Printing is not available inside the app. Use “Save report (PDF)” instead."); return; }
  document.body.classList.add("print-mode");
  const done = () => { document.body.classList.remove("print-mode"); window.removeEventListener("afterprint", done); };
  window.addEventListener("afterprint", done);
  window.print();
  setTimeout(done, 1500);
}
