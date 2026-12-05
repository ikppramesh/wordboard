import PageFrame from "@/components/PageFrame";
import CatchUp from "./CatchUp";
import { publishedDays } from "@/lib/store";
import { pageAlternates } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = { title: "Catch up on missed days", alternates: pageAlternates("/catch-up") };
export default async function Page() {
  return (
    <PageFrame title="🧭 Catch up on missed days">
      <CatchUp days={await publishedDays()} />
    </PageFrame>
  );
}
