import Link from "next/link";
import SiteHeader from "./SiteHeader";

export default function PageFrame({ title, children, back = false }: { title: string; children: React.ReactNode; back?: boolean }) {
  return (
    <main className="main" style={{ maxWidth: 1100, margin: "0 auto", paddingTop: 16 }}>
      <SiteHeader className="no-print" />
      <h1 className="page-title no-print">{title}</h1>
      {back && <p className="small no-print cc-back"><Link href="/control-center">← Control Center</Link></p>}
      {children}
    </main>
  );
}
