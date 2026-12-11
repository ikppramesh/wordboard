import { addDays } from "./dates";

/* Privacy-friendly stats. We keep no IP addresses, no names and no full referrer URLs.
 * A visitor is a random id stored only in the visitor's own browser; the server keeps a hash of it. */

export type PageRow = { day: string; page: string; device: string; ref: string; n: number };
export type DayCount = { day: string; n: number };

export const PAGE_LABELS: Record<string, string> = {
  "/": "Home",
  "/day": "Word of the Day board",
  "/activities": "Children Activities",
  "/newsletter": "Educational Magazine / పత్రిక",
  "/ai-knowledge": "AI Knowledge Center",
  "/worksheet": "Weekly worksheet",
  "/catch-up": "Catch up on missed days",
  "/teacher": "Teacher dashboard",
  "/join": "Join your class",
  "/spell-bee": "Spell Bee",
  "/school-radio": "School Radio",
  "/library": "Library",
};
/** Pages always listed on the dashboard, even with no views yet. */
export const KEY_PAGES = ["/day", "/activities", "/newsletter", "/ai-knowledge", "/worksheet"];

export const DEVICE_LABELS: Record<string, string> = { mobile: "📱 Mobile", desktop: "💻 Desktop", "Android app": "🤖 Android app" };

/** The page a visit counts for, or null for pages that are never tracked (admin, API). */
export function pageKey(path: string): string | null {
  const clean = path.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
  if (clean.startsWith("/admin") || clean.startsWith("/api") || clean.startsWith("/control-center") || clean.startsWith("/teacher")) return null;
  if (clean.startsWith("/day/")) return "/day";
  return clean.slice(0, 60);
}

export function deviceOf(ua: string): string {
  if (/NetiBalaSikshaApp/.test(ua)) return "Android app";
  return /Mobi|Android|iPhone|iPad/i.test(ua) ? "mobile" : "desktop";
}

/** Where a visit came from: only the website's name, never the full link. */
export function referrerOf(ref: string, ownHost: string): string {
  if (ref === "__internal__") return "internal";
  if (!ref) return "direct";
  try {
    const host = new URL(ref).hostname.replace(/^www\./, "");
    if (!host || host === ownHost.replace(/^www\./, "")) return "internal";
    return host.slice(0, 80);
  } catch {
    return "other";
  }
}

export type Stats = {
  totals: { visitors: number; today: number; week: number; month: number; views: number; wordViews: number; quizzes: number };
  daily: { day: string; views: number; visitors: number }[];
  pages: { page: string; label: string; views: number }[];
  devices: { device: string; label: string; views: number }[];
  referrers: { ref: string; views: number }[];
  chats: { answered: number; refused: number };
};

/** Turns raw rows into the dashboard numbers. `today` is the India date (YYYY-MM-DD). */
export function summarize(
  rows: PageRow[],
  dayVisitors: DayCount[],
  uniques: { visitors: number; today: number; week: number; month: number },
  quizzes: number,
  today: string,
  chats: { answered: number; refused: number },
): Stats {
  const views = rows.reduce((s, r) => s + r.n, 0);
  const byDay = new Map<string, number>();
  const byPage = new Map<string, number>();
  const byDevice = new Map<string, number>();
  const byRef = new Map<string, number>();
  for (const r of rows) {
    byDay.set(r.day, (byDay.get(r.day) ?? 0) + r.n);
    byPage.set(r.page, (byPage.get(r.page) ?? 0) + r.n);
    byDevice.set(r.device, (byDevice.get(r.device) ?? 0) + r.n);
    byRef.set(r.ref, (byRef.get(r.ref) ?? 0) + r.n);
  }
  const visitorsByDay = new Map(dayVisitors.map((d) => [d.day, d.n]));
  const daily = Array.from({ length: 30 }, (_, i) => {
    const day = addDays(today, i - 29);
    return { day, views: byDay.get(day) ?? 0, visitors: visitorsByDay.get(day) ?? 0 };
  });

  const pageViews = new Map<string, number>([...KEY_PAGES.map((p) => [p, 0] as [string, number]), ...byPage]);
  const pages = [...pageViews.entries()]
    .map(([page, n]) => ({ page, label: PAGE_LABELS[page] ?? page, views: n }))
    .sort((a, b) => b.views - a.views);

  const devices = ["mobile", "desktop", "Android app"].map((d) => ({ device: d, label: DEVICE_LABELS[d], views: byDevice.get(d) ?? 0 }));
  const referrers = [...byRef.entries()].map(([ref, n]) => ({ ref, views: n })).sort((a, b) => b.views - a.views).slice(0, 10);

  return {
    totals: { ...uniques, views, wordViews: byPage.get("/day") ?? 0, quizzes },
    daily,
    pages,
    devices,
    referrers,
    chats,
  };
}
