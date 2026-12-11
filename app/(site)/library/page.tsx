import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import { pageAlternates } from "@/lib/seo";

export const metadata = { title: "Library", alternates: pageAlternates("/library") };

export default function Page() {
  return (
    <div className="main sec-main">
      <SiteHeader />
      <h1>📚 Library</h1>
      <div className="panel">
        <p><b>Coming soon.</b> Books and reading material will appear here.</p>
        <Link className="btn" href="/">← Home</Link>
      </div>
    </div>
  );
}
