import Link from "next/link";
import { AUTHOR, SITE_NAME_EN, SITE_NAME_TE, SITE_SUBTITLE } from "@/lib/dates";
import Contact from "./Contact";

export default function PageFrame({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="main" style={{ maxWidth: 1100, margin: "0 auto" }}>
      <header className="hero banner-hero no-print" style={{ maxWidth: "none" }}>
        <img className="hero-logo" src="/logo.webp" alt="" width="900" height="705" />
        <div className="hero-top">
          <Link href="/" className="btn">◀ Today’s word</Link>
        </div>
        <div className="site-title small-title"><span className="te">{SITE_NAME_TE}</span><span className="sep">|</span><span className="en">{SITE_NAME_EN}</span></div>
        <h1 className="ai-title" style={{ fontSize: "clamp(1.3rem,3vw,1.8rem)" }}>{title}</h1>
        <div className="subtitle te">{SITE_SUBTITLE}</div>
        <div className="author"><span className="av">MV</span><span><small>Author</small><b>{AUTHOR}</b></span></div>
        <Contact />
      </header>
      {children}
    </main>
  );
}
