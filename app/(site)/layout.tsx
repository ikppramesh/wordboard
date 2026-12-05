import AppShell from "@/components/AppShell";
import { publishedDays } from "@/lib/store";

export const dynamic = "force-dynamic";

/** Wraps every page of the site (not the API) in the shared shell. */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  return <AppShell days={await publishedDays()}>{children}</AppShell>;
}
