import type { MetadataRoute } from "next";
import { diffDays, addDays } from "@/lib/dates";
import { SITE_URL } from "@/lib/seo";
import { COURSE_DAYS, START_DATE, courseToday } from "@/lib/store";

export const dynamic = "force-dynamic";

// Every public page. Day pages are listed up to today, since a day's word unlocks on its date.
export default function sitemap(): MetadataRoute.Sitemap {
  const today = courseToday();
  const lastDay = diffDays(today, START_DATE) < COURSE_DAYS ? today : addDays(START_DATE, COURSE_DAYS - 1);
  const days: MetadataRoute.Sitemap = [];
  for (let d = START_DATE; d <= lastDay; d = addDays(d, 1)) {
    days.push({ url: `${SITE_URL}/day/${d}`, changeFrequency: "never", priority: 0.7 });
  }
  return [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/activities`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/newsletter`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/ai-knowledge`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/catch-up`, changeFrequency: "daily", priority: 0.5 },
    { url: `${SITE_URL}/worksheet`, changeFrequency: "weekly", priority: 0.5 },
    { url: `${SITE_URL}/weekly-test`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${SITE_URL}/spell-bee`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/school-radio`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${SITE_URL}/library`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${SITE_URL}/join`, changeFrequency: "monthly", priority: 0.4 },
    ...days,
  ];
}
