import { CourseProvider } from "@/components/CourseContext";
import { START_DATE } from "@/lib/store";
import ScrollHint from "@/components/ScrollHint";

export const dynamic = "force-dynamic";

/** Every page of the site (not the API): gives the browser the course start. The left menu is only on the Word of the Day page. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <CourseProvider start={START_DATE}>{children}<ScrollHint /></CourseProvider>;
}
