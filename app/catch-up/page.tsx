import PageFrame from "@/components/PageFrame";
import CatchUp from "./CatchUp";
import { publishedDays } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Catch up · WordBoard" };
export default async function Page() {
  return (
    <PageFrame title="🧭 Catch up on missed days">
      <CatchUp days={await publishedDays()} />
    </PageFrame>
  );
}
