import { notFound } from "next/navigation";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import PdfFlipbook from "@/components/PdfFlipbook";
import { SPELL_GRADES, gradeName } from "@/lib/spellbee";

export async function generateMetadata({ params }: { params: Promise<{ grade: string }> }) {
  return { title: `Spell Bee · ${gradeName((await params).grade)}` };
}

export default async function Reader({ params }: { params: Promise<{ grade: string }> }) {
  const { grade } = await params;
  if (!SPELL_GRADES.map(String).includes(grade)) notFound();
  return (
    <div className="main sec-main flip-main">
      <SiteHeader />
      <p className="small"><Link href={`/spell-bee/${grade}`}>← Activities</Link></p>
      <h1>🐝 Spell Bee · {gradeName(grade)}</h1>
      <PdfFlipbook src={`/spellbee/spell-bee-grade-${grade}.pdf`} />
    </div>
  );
}
