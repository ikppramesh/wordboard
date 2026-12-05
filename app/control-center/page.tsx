"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import SiteHeader from "@/components/SiteHeader";

const TOOLS = [
  { href: "/admin", icon: "📘", title: "Manage words", te: "పదాలు నిర్వహణ", desc: "Add, edit and reorder upcoming words. Set each word’s level: Easy, Medium or Higher." },
  { href: "/admin/activities", icon: "🎨", title: "Children Activities", te: "పిల్లల కార్యకలాపాలు", desc: "Add activity links from Instagram, YouTube or other pages." },
  { href: "/admin/news", icon: "📰", title: "Educational Magazine", te: "విద్యా వికాస పత్రిక", desc: "Stories, reels and events for the magazine page." },
  { href: "/teacher", icon: "👩‍🏫", title: "Teacher dashboard", te: "ఉపాధ్యాయ డాష్‌బోర్డ్", desc: "Create classes, share class codes, see who learned, and send missed days on WhatsApp." },
  { href: "/worksheet", icon: "🖨️", title: "Weekly worksheet", te: "వారపు వర్క్‌షీట్", desc: "Print or save the last 7 words as a PDF." },
  { href: "/admin/analytics", icon: "📊", title: "Analytics", te: "విశ్లేషణ", desc: "Visitors, page views, devices, referrers and helper questions. Has its own PIN." },
];

const KEY = "wb-pin"; // the same key the tools use, so one unlock works everywhere in this session

/** Control Center: the hub for teachers. Only the server knows the PIN; the page just sends what was typed. */
export default function ControlCenter() {
  const [open, setOpen] = useState<boolean | null>(null); // null = still checking
  const [pin, setPin] = useState("");
  const [msg, setMsg] = useState("");

  async function unlock(p: string) {
    const r = await fetch("/api/admin/verify", { method: "POST", headers: { "x-pin": p }, cache: "no-store" });
    if (!r.ok) return false;
    sessionStorage.setItem(KEY, p);
    return true;
  }
  useEffect(() => {
    const saved = sessionStorage.getItem(KEY);
    if (!saved) return setOpen(false);
    unlock(saved).then(setOpen);
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    if (await unlock(pin)) setOpen(true);
    else setMsg("Wrong PIN. Please try again.");
  }
  function lock() {
    sessionStorage.removeItem(KEY);
    setPin("");
    setOpen(false);
  }

  return (
    <main className="main cc-main">
      <SiteHeader />
      <h1 className="cc-title"><span className="a">Control</span> <span className="b">Center</span></h1>
      <p className="cc-te">నియంత్రణ కేంద్రం</p>

      {open === null && <p className="muted">Checking…</p>}

      {open === false && (
        <form className="cc-login" onSubmit={submit}>
          <h2>Enter PIN</h2>
          <p className="muted small">For teachers only.</p>
          <div className="cc-login-row">
            <input type="password" inputMode="numeric" autoComplete="current-password" value={pin} onChange={(e) => setPin(e.target.value)} aria-label="PIN" autoFocus />
            <button className="btn primary">Open</button>
          </div>
          {msg && <p className="bad-msg">⚠️ {msg}</p>}
        </form>
      )}

      {open === true && (
        <>
          <div className="cc-top">
            <span className="muted small">Choose a tool</span>
            <button className="btn" onClick={lock}>🔒 Lock</button>
          </div>
          <section className="cc-grid">
            {TOOLS.map((t) => (
              <Link key={t.href} href={t.href} className="cc-card">
                <span className="cc-ico" aria-hidden>{t.icon}</span>
                <div className="cc-head">
                  <b>{t.title}</b>
                  <small>{t.te}</small>
                </div>
                <p>{t.desc}</p>
                <span className="cc-open">Open ▶</span>
              </Link>
            ))}
          </section>
        </>
      )}
    </main>
  );
}
