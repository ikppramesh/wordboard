import Link from "next/link";

/** Main sections of Neti Bala Siksha. Add future sections here. */
export default function Tabs({ active }: { active: "words" | "news" }) {
  return (
    <nav className="tabs" aria-label="Sections">
      <Link href="/" className={active === "words" ? "on" : ""}>📘 Word of the Day <span className="te">రోజుకో పదం</span></Link>
      <Link href="/newsletter" className={active === "news" ? "on" : ""}>📰 Newsletter <span className="te">మాస పత్రిక</span></Link>
    </nav>
  );
}
