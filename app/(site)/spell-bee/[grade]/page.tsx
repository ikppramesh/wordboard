import { notFound } from "next/navigation";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SpellPractice from "@/components/SpellPractice";

export async function generateMetadata({ params }: { params: Promise<{ grade: string }> }) {
  return { title: `Spell Bee · Grade ${(await params).grade}` };
}

export default async function Reader({ params }: { params: Promise<{ grade: string }> }) {
  const { grade } = await params;
  if (!["6", "7", "8", "9", "10"].includes(grade)) notFound();
  return (
    <div className="main sec-main flip-main">
      <SiteHeader />
      <p className="small"><Link href="/spell-bee">← All grades</Link></p>
      <h1>🐝 Spell Bee · Grade {grade}</h1>
      <p><Link className="btn" href={`/spell-bee/${grade}/book`}>📖 Read the book</Link></p>
      <SpellPractice grade={Number(grade)} />
    </div>
  );
}
