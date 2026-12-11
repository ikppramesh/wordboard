import SiteHeader from "@/components/SiteHeader";
import Shelf from "@/components/Shelf";
import { pageAlternates } from "@/lib/seo";

export const metadata = { title: "Library · గ్రంథాలయం", alternates: pageAlternates("/library") };

export default function Library() {
  return (
    <div className="main sec-main">
      <SiteHeader />
      <h1>📚 Library</h1>
      <p className="muted">Pick a book from the shelf to read it.</p>
      <Shelf />
    </div>
  );
}
