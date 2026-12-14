// Pulls "On this day" highlights for all 366 days into lib/history-days.json.
// Run: node scripts/pull-history.ts   (FORCE=1 node scripts/pull-history.ts to refresh every day)
// Old:   (the site also refreshes each day live; this file is the fallback)
import { readFileSync, writeFileSync } from "node:fs";
// @ts-ignore: Node runs the .ts file directly
import { pickHighlights, FEED_URL, type Highlight } from "../lib/history.ts";

// Days already saved are kept, so a re-run only fetches the missing ones.
const FILE = new URL("../lib/history-days.json", import.meta.url);
// FORCE=1 starts from scratch (after a filter change); otherwise saved days are kept and only missing ones fetched.
const out: Record<string, Highlight[]> = process.env.FORCE ? {} : JSON.parse(readFileSync(FILE, "utf8"));
const days = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const keys: [string, string][] = [];
for (let m = 1; m <= 12; m++) for (let d = 1; d <= days[m - 1]; d++) keys.push([String(m).padStart(2, "0"), String(d).padStart(2, "0")]);

async function one([mm, dd]: [string, string]) {
  if (out[`${mm}-${dd}`]?.length) return;
  for (let tries = 0; tries < 8; tries++) {
    try {
      const r = await fetch(FEED_URL(mm, dd), { headers: { "User-Agent": "SchoolSite-OnThisDay/1.0" }, signal: AbortSignal.timeout(20000) });
      if (r.status === 429) { await new Promise((res) => setTimeout(res, 30000)); continue; }
      if (!r.ok) throw new Error(String(r.status));
      out[`${mm}-${dd}`] = pickHighlights(await r.json());
      return;
    } catch (e) { await new Promise((res) => setTimeout(res, 2000 * (tries + 1))); if (tries === 7) console.error("failed", mm, dd, String(e)); }
  }
}
let next = 0;
await Promise.all(Array.from({ length: 2 }, async () => {
  while (next < keys.length) { const k = keys[next++]; await one(k); if (next % 30 === 0) console.log("done", next); }
}));
const sorted = Object.fromEntries(Object.entries(out).sort());
writeFileSync(FILE, JSON.stringify(sorted));
console.log("days:", Object.keys(out).length);
