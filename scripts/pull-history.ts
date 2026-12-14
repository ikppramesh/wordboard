// Pulls "On this day" highlights for all 366 days into lib/history-days.json.
// Run: node scripts/pull-history.ts   (the site also refreshes each day live; this file is the fallback)
import { writeFileSync } from "node:fs";
// @ts-ignore: Node runs the .ts file directly
import { pickHighlights, FEED_URL, type Highlight } from "../lib/history.ts";

const out: Record<string, Highlight[]> = {};
const days = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const keys: [string, string][] = [];
for (let m = 1; m <= 12; m++) for (let d = 1; d <= days[m - 1]; d++) keys.push([String(m).padStart(2, "0"), String(d).padStart(2, "0")]);

async function one([mm, dd]: [string, string]) {
  for (let tries = 0; tries < 4; tries++) {
    try {
      const r = await fetch(FEED_URL(mm, dd), { headers: { "User-Agent": "SchoolSite-OnThisDay/1.0" }, signal: AbortSignal.timeout(20000) });
      if (!r.ok) throw new Error(String(r.status));
      out[`${mm}-${dd}`] = pickHighlights(await r.json());
      return;
    } catch (e) { await new Promise((res) => setTimeout(res, 2000 * (tries + 1))); if (tries === 3) console.error("failed", mm, dd, String(e)); }
  }
}
let next = 0;
await Promise.all(Array.from({ length: 6 }, async () => {
  while (next < keys.length) { const k = keys[next++]; await one(k); if (next % 30 === 0) console.log("done", next); }
}));
const sorted = Object.fromEntries(Object.entries(out).sort());
writeFileSync(new URL("../lib/history-days.json", import.meta.url), JSON.stringify(sorted));
console.log("days:", Object.keys(out).length);
