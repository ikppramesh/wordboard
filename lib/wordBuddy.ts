import "server-only";
import { callAI, UNSAFE, aiConfigured } from "./chat";
import type { Level } from "./levels";
import type { DayWord } from "./types";

/* Word Buddy: more example sentences for the day's words at every level.
 * With an AI key, new child-friendly sentences are written and checked.
 * Without one (or if the AI answer fails the checks), the course's own sentences are used. */

export type Examples = { level: Level; word: string; meaning: string; sentences: string[]; fresh: boolean };

const SYSTEM = `You write example sentences for Telugu-speaking school children learning English.
Rules:
- For each word given, write exactly 3 new, short (6 to 14 words), simple, correct sentences that use the word with the given meaning.
- Everyday school, home, family, nature and festival topics from India. Kind and child-appropriate only.
- Do not repeat the sentences you are shown.
- Reply with JSON only: {"<word>": ["sentence", "sentence", "sentence"], ...}`;

const cache = new Map<string, Examples[]>();

/** A generated sentence is kept only if it is short, safe, plain and uses the word (or a form of it). */
function ok(s: unknown, word: string): s is string {
  if (typeof s !== "string") return false;
  const t = s.trim();
  const stem = word.toLowerCase().slice(0, Math.max(3, word.length - 2));
  return t.length >= 12 && t.length <= 140 && !/https?:|www\.|[<>{}]/.test(t) && !UNSAFE.test(t) && t.toLowerCase().includes(stem);
}

export async function moreExamples(date: string, words: Record<Level, DayWord | null>): Promise<Examples[]> {
  const list = ([1, 2, 3] as const).map((l) => words[l]).filter((w): w is DayWord => Boolean(w));
  const base: Examples[] = list.map((w) => ({ level: w.level, word: w.word, meaning: w.meaning, sentences: [...w.sentences], fresh: false }));
  if (!aiConfigured() || !list.length) return base;
  const hit = cache.get(date);
  if (hit) return hit;

  const prompt = list.map((w) => `Word: ${w.word} (${w.pos}) — meaning: ${w.meaning}\nAlready shown: ${w.sentences.join(" | ")}`).join("\n\n");
  const raw = await callAI(prompt, "", SYSTEM, 700);
  if (!raw) return base;
  let parsed: Record<string, unknown> = {};
  try {
    parsed = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1));
  } catch {
    return base;
  }
  const out = base.map((b) => {
    const got = parsed[b.word] ?? parsed[b.word.toLowerCase()];
    const fresh = Array.isArray(got) ? got.filter((s) => ok(s, b.word)).map((s) => String(s).trim()).slice(0, 3) : [];
    return fresh.length ? { ...b, sentences: fresh, fresh: true } : b;
  });
  if (out.some((x) => x.fresh)) {
    if (cache.size > 400) cache.clear();
    cache.set(date, out);
  }
  return out;
}
