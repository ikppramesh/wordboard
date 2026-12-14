"use client";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import AdminGate from "@/components/AdminGate";

const TOOLS = [
  { href: "/admin", icon: "📘", title: "Manage words", te: "పదాలు నిర్వహణ", desc: "Add, edit and reorder upcoming words. Set each word’s level: Easy, Medium or Higher." },
  { href: "/admin/radio", icon: "📻", title: "School Radio", te: "స్కూల్ రేడియో", desc: "Add radio programmes (audio or YouTube links) and read topic suggestions." },
  { href: "/admin/activities", icon: "🎨", title: "Children Activities", te: "పిల్లల కార్యకలాపాలు", desc: "Add activity links from Instagram, YouTube or other pages." },
  { href: "/admin/news", icon: "📰", title: "Educational Magazine", te: "విద్యా వికాస పత్రిక", desc: "Stories, reels and events for the magazine page." },
  { href: "/teacher", icon: "👩‍🏫", title: "Teacher dashboard", te: "ఉపాధ్యాయ డాష్‌బోర్డ్", desc: "Create classes, share class codes, see who learned, and send missed days on WhatsApp." },
  { href: "/worksheet", icon: "🖨️", title: "Weekly worksheet", te: "వారపు వర్క్‌షీట్", desc: "Print or save the last 7 words as a PDF." },
  { href: "/control-center/book", icon: "📖", title: "The Book", te: "పుస్తకం", desc: "The complete story of this website: idea, plan, timeline, and every page explained. Read online with page turns, or save as PDF." },
  { href: "/admin/analytics", icon: "📊", title: "Analytics", te: "విశ్లేషణ", desc: "Visitors, page views, devices, referrers and helper questions. Has its own PIN." },
];

/** Control Center: the teacher hub. The PIN is asked once; the signed session cookie then opens every tool. */
function ControlCenter() {
  async function lock() {
    await fetch("/api/admin/logout", { method: "POST", cache: "no-store" });
    location.reload(); // back to the PIN screen
  }

  return (
    <div className="main cc-main">
      <SiteHeader />
      <h1 className="cc-title"><span className="a">Control</span> <span className="b">Center</span></h1>
      <p className="cc-te">నియంత్రణ కేంద్రం</p>
      <div className="cc-top">
        <span className="muted small">Choose a tool · stays open for 12 hours</span>
        <button className="btn" onClick={lock}>🔒 Lock / Logout</button>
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
    </div>
  );
}

export default function ControlCenterPage() {
  return (
    <AdminGate title="🛠️ Control Center">
      <ControlCenter />
    </AdminGate>
  );
}
