/* Shared by the magazine page and the Control Center manager (no server-only code here). */

export const ITEM_KINDS: { key: string; en: string; te: string; emoji: string; section: string }[] = [
  { key: "article", en: "Article", te: "వ్యాసం", emoji: "✍️", section: "Articles · వ్యాసాలు" },
  { key: "announcement", en: "Announcement", te: "ప్రకటన", emoji: "📣", section: "Announcements · ప్రకటనలు" },
  { key: "achievement", en: "Achievement", te: "విజయం", emoji: "🏆", section: "Achievements · విజయాలు" },
  { key: "highlight", en: "School Highlight", te: "పాఠశాల ముఖ్యాంశం", emoji: "⭐", section: "School Highlights · పాఠశాల ముఖ్యాంశాలు" },
  { key: "photo", en: "Photo", te: "ఫోటో", emoji: "📷", section: "Photos · ఫోటోలు" },
  { key: "link", en: "Link", te: "లింక్", emoji: "🔗", section: "Links · లింకులు" },
  { key: "reel", en: "Reel", te: "రీల్", emoji: "🎬", section: "Reels · రీల్స్" },
  { key: "post", en: "Post", te: "పోస్ట్", emoji: "📚", section: "Posts · పోస్ట్‌లు" },
  { key: "event", en: "Event", te: "కార్యక్రమం", emoji: "🎉", section: "Events · కార్యక్రమాలు" },
  { key: "news", en: "News", te: "వార్త", emoji: "📰", section: "News · వార్తలు" },
  { key: "award", en: "Award", te: "పురస్కారం", emoji: "🏅", section: "Awards · పురస్కారాలు" },
  { key: "about", en: "About", te: "గురించి", emoji: "👩‍🏫", section: "About · గురించి" },
];

/** "2026-12-05" -> "2026-12" */
export const monthOf = (date: string) => date.slice(0, 7);

export const sectionFor = (kind: string) => ITEM_KINDS.find((k) => k.key === kind)?.section ?? "Other · ఇతరాలు";

export const TE_MONTHS = ["జనవరి", "ఫిబ్రవరి", "మార్చి", "ఏప్రిల్", "మే", "జూన్", "జూలై", "ఆగస్టు", "సెప్టెంబర్", "అక్టోబర్", "నవంబర్", "డిసెంబర్"];

/** "2026-12" -> { en: "December 2026", te: "డిసెంబర్ 2026" } */
export function monthTitle(ym: string) {
  const [y, m] = ym.split("-").map(Number);
  const en = new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });
  return { en, te: `${TE_MONTHS[m - 1]} ${y}` };
}

/** Every month from `start` to `end` (both YYYY-MM-DD), as YYYY-MM. */
export function monthsBetween(start: string, end: string): string[] {
  const out: string[] = [];
  let [y, m] = start.slice(0, 7).split("-").map(Number);
  const last = end.slice(0, 7);
  for (let ym = `${y}-${String(m).padStart(2, "0")}`; ym <= last; ym = next(ym)) out.push(ym);
  return out;
  function next(v: string) {
    let [yy, mm] = v.split("-").map(Number);
    mm++;
    if (mm > 12) { mm = 1; yy++; }
    return `${yy}-${String(mm).padStart(2, "0")}`;
  }
}

export type IssueIntro = { cover: string; intro: string };
