import Link from "next/link";
import Contact from "./Contact";
import VisitorCount from "./VisitorCount";
import { AUTHOR, SITE_NAME_EN, SITE_NAME_TE, SITE_SUBTITLE } from "@/lib/dates";

/** Compact brand header shared by every section of Neti Bala Siksha. */
export default function SiteHeader({ className = "" }: { className?: string }) {
  return (
    <header className={`site-header ${className}`}>
      <Link href="/" className="sh-logo" aria-label="Home">
        <img src="/logo.webp" alt="" width="900" height="705" />
      </Link>
      <div className="sh-text">
        <div className="sh-name">
          <span className="te">{SITE_NAME_TE}</span>
          <span className="sep">|</span>
          <span className="en">{SITE_NAME_EN}</span>
        </div>
        <div className="sh-sub">
          <span className="te">{SITE_SUBTITLE}</span> · by <b>{AUTHOR}</b> <i>· AI for Better Life</i>
        </div>
        <div className="sh-visitors"><VisitorCount /></div>
      </div>
      <div className="sh-contact">
        <Link href="/ai-knowledge" className="sh-ai">🧠 AI Knowledge</Link>
        <Contact compact />
      </div>
    </header>
  );
}
