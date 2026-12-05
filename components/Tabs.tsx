import Link from "next/link";

/** Main sections of Neti Bala Siksha, in the same order as the home page tiles. Add future sections here. */
export default function Tabs({ active }: { active: "words" | "news" | "activities" }) {
  return (
    <nav className="tabs" aria-label="Sections">
      <Link href="/" className={`tab-words ${active === "words" ? "on" : ""}`} aria-current={active === "words" ? "page" : undefined}>
        <span className="ti">📘</span>
        <span><b>English Word of the Day</b><span className="te">రోజుకో పదం</span></span>
      </Link>
      <Link href="/activities" className={`tab-activities ${active === "activities" ? "on" : ""}`} aria-current={active === "activities" ? "page" : undefined}>
        <span className="ti">🎨</span>
        <span><b>Language Activities</b><span className="te">భాషా కార్యకలాపాలు</span></span>
      </Link>
      <Link href="/newsletter" className={`tab-news ${active === "news" ? "on" : ""}`} aria-current={active === "news" ? "page" : undefined}>
        <span className="ti">📰</span>
        <span><b>Educational Magazine</b><span className="te">మాస పత్రిక · <span className="soon-tag">త్వరలో</span></span></span>
      </Link>
    </nav>
  );
}
