import Link from "next/link";
import Contact from "./Contact";
import VisitorCount from "./VisitorCount";
import NavButtons from "./NavButtons";
import { AUTHOR, SITE_NAME_EN, SITE_NAME_TE, SUBTITLE } from "@/lib/dates";

/** Compact brand header shared by every section of Neti Bala Siksha. Below it: Back and Home (not on the home page). */
export default function SiteHeader({ className = "", nav = true }: { className?: string; nav?: boolean }) {
  return (
    <>
    <header className={`site-header ${className}`}>
      <Link href="/" className="sh-logo" aria-label="Home">
        <img src="/logo.webp" alt={`${SITE_NAME_TE} | ${SITE_NAME_EN} logo`} width="893" height="714" />
      </Link>
      <div className="sh-text">
        <Link href="/" className="sh-name-link" aria-label="Neti Bala Siksha · Home">
          <div className="sh-name">
            <span className="te">{SITE_NAME_TE}</span>
            <span className="sep">|</span>
            <span className="en">{SITE_NAME_EN}</span>
          </div>
        </Link>
        <div className="sh-subtitle">✨ {SUBTITLE}</div>
        <div className="sh-sub">
          by <b>{AUTHOR}</b> <i>· AI for Better Life</i>
        </div>
        <div className="sh-visitors"><VisitorCount /></div>
      </div>
      <div className="sh-contact">
        <Link href="/ai-knowledge" className="sh-ai">🧠 AI Knowledge</Link>
        <Link href="/control-center" className="sh-cc" title="Control Center" aria-label="Control Center">⚙️</Link>
        <Contact compact />
      </div>
    </header>
    {nav && <div className="nav-wrap"><NavButtons /></div>}
    </>
  );
}
