import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SpellPractice from "@/components/SpellPractice";
import ShareLink from "@/components/ShareLink";
import { SPELL_GRADES, gradeName } from "@/lib/spellbee";

export async function generateMetadata({ params }: { params: Promise<{ grade: string }> }) {
  return { title: `Spell Bee · ${gradeName((await params).grade)}` };
}

export default async function Reader({ params }: { params: Promise<{ grade: string }> }) {
  const { grade } = await params;
  if (!SPELL_GRADES.map(String).includes(grade)) {
    // Links shared earlier had the message stuck to the end: /spell-bee/6%20…
    const m = /^(1[01]|[6-9])(?=\s|%20)/.exec(grade);
    if (m) redirect(`/spell-bee/${m[1]}`);
    notFound();
  }
  return (
    <div className="main sec-main flip-main">
      <SiteHeader />
      <p className="small"><Link href="/spell-bee">← All grades</Link></p>
      <h1>🐝 Spell Bee · {gradeName(grade)}</h1>
      <nav className="sb-tabs" aria-label="Grades">
        {SPELL_GRADES.map(String).map((g) => (
          <Link key={g} href={`/spell-bee/${g}`} className={g === grade ? "on" : ""} aria-current={g === grade ? "page" : undefined}>{gradeName(g)}</Link>
        ))}
      </nav>
      <div className="sb-tools">
        <Link className="sb-btn" href={`/spell-bee/${grade}/book`}>📖 Read the book</Link>
        <ShareLink grade={Number(grade)} />
      </div>
      <SpellPractice grade={Number(grade)} />
    </div>
  );
}
