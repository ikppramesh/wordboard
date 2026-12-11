import SiteHeader from "@/components/SiteHeader";
import { pageAlternates } from "@/lib/seo";

export const metadata = { title: "Spell Bee study material (Grades 6–10)", alternates: pageAlternates("/spell-bee") };

const GRADES = [6, 7, 8, 9, 10];

export default function SpellBee() {
  return (
    <div className="main sec-main">
      <SiteHeader />
      <h1>🐝 Spell Bee</h1>
      <p className="muted">AP SCERT study material: dictation, spelling round, word meaning, word building, synonyms and antonyms.</p>
      <div className="grade-grid">
        {GRADES.map((g) => (
          <div key={g} className="panel">
            <h2>Grade {g}</h2>
            <a className="btn primary" href={`/spell-bee/${g}`}>🎯 Practise</a>{" "}
            <a className="btn" href={`/spell-bee/${g}/book`} target="_blank" rel="noreferrer">📖 Open book</a>{" "}
            <a className="btn" href={`/spellbee/spell-bee-grade-${g}.pdf`} download>⬇️ PDF</a>
          </div>
        ))}
      </div>
    </div>
  );
}
