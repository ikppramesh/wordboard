import AppShell from "@/components/AppShell";
import { CourseProvider } from "@/components/CourseContext";
import { START_DATE, publishedDays } from "@/lib/store";

export const dynamic = "force-dynamic";

/** Wraps every page of the site (not the API) in the shared shell and gives the browser the course start. */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <CourseProvider start={START_DATE}>
      <AppShell days={await publishedDays()}>{children}</AppShell>
    </CourseProvider>
  );
}
