import Link from "next/link";
import { AUTHOR, ROOM } from "@/lib/dates";

export default function PageFrame({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="main" style={{ maxWidth: 1100, margin: "0 auto" }}>
      <header className="hero banner-hero no-print" style={{ maxWidth: "none" }}>
        <div className="hero-top">
          <Link href="/" className="btn">◀ Today’s word</Link>
          <span className="room">{ROOM}</span>
        </div>
        <h1 className="ai-title" style={{ fontSize: "clamp(1.4rem,3.5vw,2.1rem)" }}>{title}</h1>
        <div className="author"><span className="av">MV</span><span><small>Author</small><b>{AUTHOR}</b></span></div>
      </header>
      {children}
    </main>
  );
}
