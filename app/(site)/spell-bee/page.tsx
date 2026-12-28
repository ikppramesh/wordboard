import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import ShareLink from "@/components/ShareLink";
import { pageAlternates } from "@/lib/seo";
import { SPELL_GRADES, gradeName } from "@/lib/spellbee";

export const metadata = { title: "Spell Bee study material (Grades 6–10 and Junior Inter)", alternates: pageAlternates("/spell-bee") };

const GRADES = SPELL_GRADES;

export default function SpellBee() {
  return (
    <div className="main sec-main">
      <SiteHeader />
      <h1>🐝 Spell Bee</h1>
      <p className="muted">AP SCERT study material. Pick your grade to practise, or share its link with your class.</p>
      <div className="sb-grades">
        {GRADES.map((g) => (
          <article key={g} className={`sb-card g${g}`}>
            <Link href={`/spell-bee/${g}`} className="sb-card-head">
              <img src={`/spellbee/covers/grade-${g}.jpg`} alt={`Spell Bee ${gradeName(g)} book cover`} loading="lazy" />
              <span><small>Spell Bee</small><b>{gradeName(g)}</b><em>50 marks</em></span>
            </Link>
            <Link className="sb-btn main" href={`/spell-bee/${g}`}>🎯 Practise</Link>
            <div className="sb-row">
              <a className="sb-btn" href={`/spell-bee/${g}/book`} target="_blank" rel="noreferrer">📖 Book</a>
              <a className="sb-btn" href={`/spellbee/spell-bee-grade-${g}.pdf`} download>⬇️ PDF</a>
            </div>
            <ShareLink grade={g} />
          </article>
        ))}
      </div>
    </div>
  );
}
