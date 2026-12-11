import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import { pageAlternates } from "@/lib/seo";

export const metadata = { title: "School Radio", alternates: pageAlternates("/school-radio") };

export default function Page() {
  return (
    <div className="main sec-main">
      <SiteHeader />
      <h1>📻 School Radio</h1>
      <div className="panel">
        <p><b>Coming soon.</b> Audio programmes from our school will appear here.</p>
        <Link className="btn" href="/">← Home</Link>
      </div>
    </div>
  );
}
