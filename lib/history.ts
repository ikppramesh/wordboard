/** "On this day" highlights for children: picks up to 6 child-safe INDIAN events, births and great Indians remembered
 * from Wikipedia's On This Day feed. Used by the home-page ticker and by scripts/pull-history.ts. */

export type Highlight = { year: number; text: string; kind: "event" | "born" | "remember" };
type Raw = { year?: number; text: string };

// Anything violent, sad or adult is left out: the ticker is for school children.
const BLOCK = /\b(kill|killed|killing|war|wars|death|deaths|dead|die|died|dies|shot|shoot|shooting|gunman|murder|bomb|bombing|attack|massacre|hang|hanged|stab|stabbed|terror|crash|crashed|disaster|execut|battle|assassin|flood|earthquake|siege|sex|rape|suicide|infanticide|riot|genocide|invasion|invade|army|militant|weapon|nuclear test|coup|prison|arrest|slave|holocaust|nazi|victim|injur|casualt|fire|explosion|sank|sinks|sinking|abuse|drug|porn|kidnap|hostage|torture|famine|plague|epidemic|pandemic|scandal|guerrilla|rebels?|insurgen|protest|agitation|clash|soldier|troops|navy|military|battleship|battlecruiser|warship|missile|gun|shells?)\w*/i;
const GOOD = /\b(india|indian|telugu|andhra|hyderabad|first|invent|discover|space|moon|planet|satellite|nasa|isro|science|scientist|nobel|prize|award|olympic|cricket|world record|record|founded|independence|republic|constitution|school|university|book|published|poet|author|music|film|art|painter|mathematic|physic|chemist|medicine|vaccine|telescope|computer|internet|explorer|pole|mount|everest|flight|aircraft|rocket|launch|patent|electric|radio|television|zoo|national park|unesco|library)\w*/i;

// Only Indian history is shown: the text must mention India, an Indian state or city, or a great Indian.
const INDIA = /\b(india|indian|isro|bharat|mumbai|bombay|delhi|kolkata|calcutta|chennai|madras|hyderabad|bengaluru|bangalore|andhra|telugu|telangana|tamil|kerala|karnataka|maharashtra|gujarat|punjab|bengal|bihar|odisha|orissa|rajasthan|assam|goa|kashmir|himalaya|ganga|gandhi|nehru|tagore|vivekananda|ambedkar|kalam|raman|ramanujan|lok sabha|rajya sabha)/i;
// Birth entries end with "(d. 1948)" or "(died 1948)": that is a date, not a sad story, so it is removed before filtering.
const lifespan = /\s*\((?:d\.|died|b\.|born)\s*[^)]*\)/gi;

function clean(t: string) {
  return t.replace(lifespan, "").replace(/\s*\((?:pictured|illustrated|depicted)[^)]*\)/gi, "").replace(/\s+/g, " ").trim();
}

function score(t: string, year: number) {
  let s = (t.match(new RegExp(GOOD, "gi")) || []).length * 2;
  if (/india|telugu|andhra/i.test(t)) s += 4;
  if (year >= 1800) s += 1;
  if (t.length > 220) s -= 2;
  return s;
}

export function pickHighlights(feed: { selected?: Raw[]; events?: Raw[]; births?: Raw[]; deaths?: Raw[] }, max = 6): Highlight[] {
  const ok = (r: Raw) => r.year && r.text && INDIA.test(r.text) && !BLOCK.test(r.text.replace(lifespan, ""));
  const take = (xs: Raw[] | undefined, kind: Highlight["kind"]) => (xs ?? []).filter(ok).map((r) => ({ year: r.year!, text: clean(r.text), kind }));
  // The feed often has the same event twice in different words: same year and mostly the same words = duplicate.
  const kept: Highlight[] = [];
  const words = (t: string) => new Set(t.toLowerCase().match(/[a-z]{4,}/g) ?? []);
  const same = (a: Highlight, b: Highlight) => {
    if (a.year !== b.year) return false;
    const x = words(a.text), y = words(b.text);
    const common = [...x].filter((w) => y.has(w)).length;
    return common / Math.min(x.size || 1, y.size || 1) >= 0.4;
  };
  const uniq = (xs: Highlight[]) => xs.filter((x) => !kept.some((k) => same(k, x)) && kept.push(x));
  const best = (xs: Highlight[]) => uniq(xs).sort((a, b) => score(b.text, b.year) - score(a.text, a.year));
  const ev = best([...take(feed.selected, "event"), ...take(feed.events, "event")]);
  const born = best(take(feed.births, "born"));
  const gone = best(take(feed.deaths, "remember"));
  // Up to 3 events, then births and remembered greats; any free places go to whichever list has more.
  const out = [...ev.slice(0, 3), ...born.slice(0, 2), ...gone.slice(0, 1)];
  for (const x of [...ev.slice(3), ...born.slice(2), ...gone.slice(1)]) { if (out.length >= max) break; out.push(x); }
  return out.slice(0, max).sort((a, b) => a.year - b.year);
}

export const FEED_URL = (mm: string, dd: string) => `https://en.wikipedia.org/api/rest_v1/feed/onthisday/all/${mm}/${dd}`;

const mmdd = (t: number) => {
  const d = new Date(t + 5.5 * 3600 * 1000);
  return [String(d.getUTCMonth() + 1).padStart(2, "0"), String(d.getUTCDate()).padStart(2, "0")] as const;
};

/** Fetches fresh highlights for today and the next 6 days (IST). Called by the daily cron. */
export async function fetchWeekAhead(): Promise<Record<string, Highlight[]>> {
  const out: Record<string, Highlight[]> = {};
  await Promise.all(Array.from({ length: 7 }, async (_, i) => {
    const [mm, dd] = mmdd(Date.now() + i * 86400000);
    try {
      const r = await fetch(FEED_URL(mm, dd), { headers: { "User-Agent": "SchoolSite-OnThisDay/1.0" }, cache: "no-store", signal: AbortSignal.timeout(60000) });
      if (r.ok) { const items = pickHighlights(await r.json()); if (items.length >= 2) out[`${mm}-${dd}`] = items; }
    } catch { /* keep the saved ones */ }
  }));
  return out;
}

/** Today's (IST) highlights: the cron-refreshed copy if there is one, else the saved year file. */
export async function todayHighlights(): Promise<{ label: string; items: Highlight[] }> {
  const [mm, dd] = mmdd(Date.now());
  const label = new Date(Date.now() + 5.5 * 3600 * 1000).toLocaleDateString("en-IN", { day: "numeric", month: "long", timeZone: "UTC" });
  const { getHistoryOverrides } = await import("./store");
  const fresh = await getHistoryOverrides().catch(() => ({} as Record<string, Highlight[]>));
  const saved = (await import("./history-days.json")).default as Record<string, Highlight[]>;
  return { label, items: fresh[`${mm}-${dd}`] ?? saved[`${mm}-${dd}`] ?? [] };
}
