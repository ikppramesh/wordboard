/** Marks per area for each class, as printed on the cover of each AP SCERT book (50 in total). */
export const SPELL_AREAS: Record<number, { key: string; title: string; marks: number }[]> = (() => {
  const a = (key: string, title: string, marks: number) => ({ key, title, marks });
  const first = (spell: string) => [a("dictation", "Dictation", 20), a("spelling", spell, 10)];
  return {
    6: [...first("Spelling Round"), a("meaning", "Word Meaning", 10), a("building", "Word Building", 5), a("synant", "Synonyms / Antonyms", 5)],
    7: [...first("Spelling"), a("meaning", "Word Meaning", 5), a("vowel", "Vowel Cluster", 5), a("pos", "Parts of Speech", 5), a("family", "Word Family", 5)],
    8: [...first("Spelling"), a("affix", "Suffix / Prefix", 5), a("sentence", "Sentence Completion", 5), a("vocab", "Vocabulary Challenge", 5), a("jumbled", "Jumbled Letters", 5)],
    9: [...first("Spelling"), a("vocab", "Vocabulary Challenge", 5), a("oneword", "One Word Substitutions", 5), a("phrasal", "Phrasal Verbs / Idioms", 5), a("homo", "Homophones / Homonyms", 5)],
    10: [...first("Spelling"), a("rapid", "Rapid Fire Round", 5), a("meaning", "Meaning to Word", 5), a("formation", "Word Formation", 5), a("phrasal", "Phrasal Verbs / Idioms", 5)],
    11: [...first("Oral Spelling"), a("silent", "Silent Letters", 5), a("synant", "Synonyms / Antonyms", 5), a("phonetic", "Phonetic Transcription", 5), a("pos", "Parts of Speech", 5)],
  };
})();

/** Spell Bee books in order. 11 is Junior Intermediate (1st year). */
export const SPELL_GRADES = [6, 7, 8, 9, 10, 11];
/** "Grade 6" … "Grade 10", and "Junior Inter" for 11. */
export const gradeName = (g: number | string) => (Number(g) === 11 ? "Junior Inter" : `Grade ${g}`);

/** A full answer counts 1 mark ("gold"); an answer won with the hint counts ½ mark ("silver"). */
export type Coins = { gold: number; silver: number };
export const coinsOf = (m: { score: number; gold?: number | null; silver?: number | null }): Coins => ({
  gold: m.gold ?? Math.floor(m.score),
  silver: m.silver ?? (m.score % 1 ? 1 : 0),
});

export type WrongAnswer = { q: string; a: string; given: string };

/** One test taken: the log students and teachers see. */
export type SpellAttempt = { studentId: string; grade: number; area: string; score: number; total: number; answered: number; wrong: WrongAnswer[]; at: string; gold?: number; silver?: number };

export const SPELL_LOG_LIMIT = 200;

/** The weekly test is stored like an activity of "grade 0": its area is `w` + the Monday of that week. */
export const WEEKLY_GRADE = 0;
export const WEEKLY_MARKS = 20;
export const isWeeklyArea = (key: string) => /^w\d{4}-\d{2}-\d{2}$/.test(key);
export const weeklyAreaFor = (date: string) => {
  const d = new Date(date + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); // back to Monday
  return "w" + d.toISOString().slice(0, 10);
};

/** The activity a score belongs to (a Spell Bee area, or the weekly test), or undefined if it does not exist. */
export function findArea(grade: number, key: string): { key: string; title: string; marks: number } | undefined {
  if (grade === WEEKLY_GRADE) return isWeeklyArea(key) ? { key, title: "Weekly test", marks: WEEKLY_MARKS } : undefined;
  return SPELL_AREAS[grade]?.find((a) => a.key === key);
}

export type SpellMark = { studentId: string; grade: number; area: string; score: number; gold?: number; silver?: number };
