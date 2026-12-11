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
  };
})();

export type WrongAnswer = { q: string; a: string; given: string };

/** One test taken: the log students and teachers see. */
export type SpellAttempt = { studentId: string; grade: number; area: string; score: number; total: number; answered: number; wrong: WrongAnswer[]; at: string };

export const SPELL_LOG_LIMIT = 200;

export type SpellMark = { studentId: string; grade: number; area: string; score: number };
