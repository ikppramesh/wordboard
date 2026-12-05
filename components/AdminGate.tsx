"use client";
import { useEffect, useState } from "react";
import PageFrame from "./PageFrame";
import ChalkLoader from "./ChalkLoader";

/** Shows the PIN screen only when this browser has no signed-in session. The server checks the same session on every request. */
export default function AdminGate({ title, children }: { title: string; children: React.ReactNode }) {
  const [state, setState] = useState<"checking" | "in" | "out">("checking");
  const [pin, setPin] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch("/api/admin/session", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => setState(j.ok ? "in" : "out"))
      .catch(() => setState("out"));
  }, []);

  async function open(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    const r = await fetch("/api/admin/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ pin }), cache: "no-store" });
    if (r.ok) {
      setPin("");
      setState("in");
      return;
    }
    const j = await r.json().catch(() => ({}));
    setMsg(j.error || "Could not open");
  }

  if (state === "in") return <>{children}</>;
  if (state === "checking") return <PageFrame title={title} back><ChalkLoader full label="Checking…" /></PageFrame>;
  return (
    <PageFrame title={title} back>
      <form className="panel" onSubmit={open}>
        <h2>Enter PIN</h2>
        <p className="muted small">For teachers. You only need to enter it once; it stays open for 12 hours.</p>
        <div className="cc-login-row">
          <input type="password" inputMode="numeric" autoComplete="current-password" value={pin} onChange={(e) => setPin(e.target.value)} aria-label="PIN" autoFocus />
          <button className="btn primary">Open</button>
        </div>
        {msg && <p className="bad-msg">⚠️ {msg}</p>}
      </form>
    </PageFrame>
  );
}
