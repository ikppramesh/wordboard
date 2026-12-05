import Link from "next/link";
import { todayIST } from "@/lib/dates";

/** Main sections of Neti Bala Siksha, in the same order as the home page tiles. Add future sections here. */
export default function Tabs({ active }: { active: "words" | "news" | "activities" }) {
  return (
    <nav className="tabs" aria-label="Sections">
      <Link href={`/day/${todayIST()}`} className={`tab-words ${active === "words" ? "on" : ""}`} aria-current={active === "words" ? "page" : undefined}>
        <span className="ti">📘</span>
        <span><b>English Word of the Day</b><span className="te">నేటి ఆంగ్ల పదం</span></span>
      </Link>
      <Link href="/activities" className={`tab-activities ${active === "activities" ? "on" : ""}`} aria-current={active === "activities" ? "page" : undefined}>
        <span className="ti">🎨</span>
        <span><b>Children Activities</b><span className="te">పిల్లల కార్యకలాపాలు</span></span>
      </Link>
      <Link href="/newsletter" className={`tab-news ${active === "news" ? "on" : ""}`} aria-current={active === "news" ? "page" : undefined}>
        <span className="ti">📰</span>
        <span><b>Educational Magazine</b><span className="te">విద్యా వికాస పత్రిక</span></span>
      </Link>
    </nav>
  );
}
