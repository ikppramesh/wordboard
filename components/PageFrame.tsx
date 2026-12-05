import SiteHeader from "./SiteHeader";

export default function PageFrame({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="main" style={{ maxWidth: 1100, margin: "0 auto", paddingTop: 16 }}>
      <SiteHeader className="no-print" />
      <h1 className="page-title no-print">{title}</h1>
      {children}
    </main>
  );
}
