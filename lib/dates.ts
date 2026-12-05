// Date helpers shared by server and browser. All "days" are YYYY-MM-DD in India time.

export const SITE_NAME_TE = "నేటి బాల శిక్ష";
export const SITE_NAME_EN = "Neti Bala Siksha";
export const SITE_NAME = `${SITE_NAME_TE} | ${SITE_NAME_EN}`;

/** Contact & social links. Leave a value empty to hide its button. */
export const CONTACT = {
  email: "netibalasiksha@gmail.com",
  phone: "+919849744456", // for tel: links (tap to call)
  phoneDisplay: "9849744456",
  whatsapp: "", // phone with country code, digits only, e.g. "919876543210"
  facebook: "https://www.facebook.com/share/18uzgMYZtb/?mibextid=wwXIfr", // full page URL
  instagram: "https://www.instagram.com/netibalasiksha/", // full profile URL
  youtube: "https://youtube.com/@madhavivlogs5998", // full channel or video URL; leave empty to hide the YouTube icon
};
export const TAGLINE = "Artificial Intelligence (AI) for Better Life";
export const SLOGAN = "Smarter Solutions… A Brighter Future…";
export const MOTTO = ["Innovate…", "Integrate…", "Thrive…"];
export const PILLARS = [
  ["🎓", "Smart Education"], ["🩺", "Better Healthcare"], ["🌾", "Smart Agriculture"],
  ["💡", "Automation & Efficiency"], ["🌍", "Environmental Care"], ["👥", "Smart Governance"], ["📈", "Economic Growth"],
] as const;
export const AUTHOR = "Madhavi Varigonda";

/** Bold colour for each day's hero band (moodcards style) — changes daily. */
const DAY_COLOURS = ["#5c6bd8", "#d8397e", "#1f9d8b", "#e2762b", "#7b4fd1", "#2f86d6", "#c23b3b", "#3a9d4a", "#b8578f", "#d49a1a"];
export function dayColour(day: number) {
  return DAY_COLOURS[(day - 1 + DAY_COLOURS.length) % DAY_COLOURS.length];
}

export function todayIST(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(now);
}

export function isValidDate(d: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(Date.parse(d + "T00:00:00Z"));
}

export function addDays(d: string, n: number): string {
  const t = new Date(d + "T00:00:00Z");
  t.setUTCDate(t.getUTCDate() + n);
  return t.toISOString().slice(0, 10);
}

export function diffDays(a: string, b: string): number {
  return Math.round((Date.parse(a + "T00:00:00Z") - Date.parse(b + "T00:00:00Z")) / 86400000);
}

export function prettyDate(d: string, opts: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short", year: "numeric" }) {
  return new Date(d + "T00:00:00Z").toLocaleDateString("en-IN", { ...opts, timeZone: "UTC" });
}

/** Milliseconds until the next midnight in India (used to refresh the page automatically). */
export function msUntilNextISTMidnight(now = new Date()): number {
  const ist = new Date(now.getTime() + 5.5 * 3600000);
  const next = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate() + 1);
  return next - ist.getTime() + 2000;
}
