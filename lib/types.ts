import type { Level } from "./levels";

export type Word = {
  word: string;
  level: Level; // 1 Easy, 2 Medium, 3 Higher
  ipa: string;
  easy: string; // easy spelling, stressed syllable in CAPS
  pos: string;
  meaning: string;
  telugu: string;
  teluguSay: string;
  synonyms: string[];
  antonyms: string[];
  sentences: string[];
  emoji: string;
  tip: string;
};

export type DayWord = Word & { date: string; day: number };
/** One day: `word`/`meaning` are the Level 3 word (the default); `words` has all three levels. */
export type DaySummary = { date: string; day: number; word: string; meaning: string; words: Partial<Record<Level, { word: string; meaning: string }>> };

export type Student = { id: string; name: string; classCode: string; joined: string };
export type ClassRoom = { code: string; name: string; created: string };
export type ProgressEntry = { learned?: boolean; quiz?: number; spoke?: boolean; at: string };

export type DB = {
  classes: ClassRoom[];
  students: Student[];
  progress: Record<string, Record<string, ProgressEntry>>; // studentId -> date -> entry
  published: Record<string, string>; // date -> word (locked once published)
};
