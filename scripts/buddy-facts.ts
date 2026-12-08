// Stores Word Buddy's prepared facts for every word of the course (all levels, all days)
// in data/word-buddy.json, and checks that every word answers every kind of question.
// Run after changing the word lists:  node scripts/buddy-facts.ts
import fs from "node:fs";
import path from "node:path";
import { buildFacts, type Facts } from "../lib/buddyFacts.ts";
import type { Word } from "../lib/types.ts";

const DATA = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..", "data");
const files: Record<number, string> = { 1: "words-l1.json", 2: "words-l2.json", 3: "words.json" };
const lists = Object.entries(files).map(([lv, f]) => (JSON.parse(fs.readFileSync(path.join(DATA, f), "utf8")) as Word[]).map((w) => ({ ...w, level: Number(lv) as Word["level"] })));
const all = lists.flat();

const out: Record<string, Facts> = {};
const problems: string[] = [];
for (const w of all) {
  const key = `${w.level}:${w.word.toLowerCase()}`;
  const f = buildFacts(w, all);
  if (!w.meaning || !w.telugu || !w.teluguSay || !w.easy || !w.sentences?.length || !w.tip) problems.push(`${key}: missing meaning/Telugu/pronunciation/sentences/tip`);
  if (!f.syllables.length) problems.push(`${key}: no syllables`);
  if (!f.forms.en) problems.push(`${key}: no word forms`);
  out[key] = f;
}
fs.writeFileSync(path.join(DATA, "word-buddy.json"), JSON.stringify(out, null, 0) + "\n");
const withMore = Object.values(out).filter((f) => f.more.length).length;
const withRhymes = Object.values(out).filter((f) => f.rhymes.length).length;
console.log(`Stored ${Object.keys(out).length} words (L1 ${lists[0].length}, L2 ${lists[1].length}, L3 ${lists[2].length}) in data/word-buddy.json`);
console.log(`Extra course sentences for ${withMore}, rhyming words for ${withRhymes}.`);
if (problems.length) { console.log(`${problems.length} problems:\n` + problems.slice(0, 30).join("\n")); process.exitCode = 1; }
else console.log("Every word has meaning, Telugu, pronunciation, sentences, tip, syllables and word forms. ✓");
