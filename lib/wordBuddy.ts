import "server-only";
import { INJECTION, UNSAFE } from "./chat";
import { LEVELS } from "./levels";
import { getWords } from "./store";
import type { Level } from "./levels";
import type { DayWord, Word } from "./types";
import { buildFacts, type Facts } from "./buddyFacts";
import stored from "@/data/word-buddy.json";

/** Prepared facts for every course word (data/word-buddy.json, made by scripts/buddy-facts.ts).
 *  A word added later in Manage words is worked out on the spot instead. */
const STORED = stored as unknown as Record<string, Facts>;
const factKey = (w: Word) => `${w.level}:${w.word.toLowerCase()}`;
async function factsFor(w: Word): Promise<Facts> {
  const hit = STORED[factKey(w)];
  if (hit) return hit;
  const all = await course().catch(() => [] as Word[]);
  return buildFacts(w, all);
}

/* Word Buddy: answers questions about one day's words, using only the site's own word list.
 * No AI service or API key: everything comes from data/words.json / the Vercel database. */

export type Examples = { level: Level; word: string; meaning: string; sentences: string[]; fresh: boolean };
export type BuddyReply = { en: string; te?: string; refused?: boolean };

const ONLY_WORD: BuddyReply = {
  en: "Please ask only about today's word, ok? Like meaning, Telugu meaning, spelling, opposite word, sentences, plural, rhyming words.",
  te: "దయచేసి ఈ రోజు పదం గురించి మాత్రమే అడగండి. అర్థం, స్పెల్లింగ్, వ్యతిరేక పదం, వాక్యాలు అడగవచ్చు.",
  refused: true,
};

/* ---------- facts worked out from the word itself ---------- */

/* ---------- the whole course, for examples and links between words ---------- */

async function course(): Promise<Word[]> {
  const lists = await Promise.all([getWords(1), getWords(2), getWords(3)]);
  return lists.flat();
}
export async function moreExamples(_date: string, words: Record<Level, DayWord | null>): Promise<Examples[]> {
  const list = ([1, 2, 3] as const).map((l) => words[l]).filter((w): w is DayWord => Boolean(w));
  const facts = await Promise.all(list.map(factsFor));
  return list.map((w, i) => {
      const extra = facts[i].more.slice(0, 3);
      return { level: w.level, word: w.word, meaning: w.meaning, sentences: [...w.sentences, ...extra], fresh: extra.length > 0 };
    });
}

/* ---------- answering ---------- */

const has = (q: string, re: RegExp) => re.test(q);

export async function askBuddy(raw: string, words: Record<Level, DayWord | null>, level: Level): Promise<BuddyReply> {
  const q = raw.trim().slice(0, 200);
  if (!q || INJECTION.test(q) || UNSAFE.test(q)) return ONLY_WORD;
  const list = ([1, 2, 3] as const).map((l) => words[l]).filter((w): w is DayWord => Boolean(w));
  if (!list.length) return ONLY_WORD;
  const lq = q.toLowerCase();
  const named = list.find((w) => new RegExp(`\\b${w.word.toLowerCase()}`).test(lq) || (w.telugu && q.includes(w.telugu)));
  const lvAsk = lq.match(/level\s*([123])|\bl([123])\b/);
  const w = named ?? (lvAsk ? words[Number(lvAsk[1] ?? lvAsk[2]) as Level] : null) ?? words[level] ?? list[0];
  if (!w) return ONLY_WORD;
  const word = w.word.toLowerCase();
  const H = (re: RegExp) => has(q, re);
  const f = await factsFor(w);

  if (H(/all (the )?(three |3 )?(levels|words)|today.?s (all )?words|all words|మూడు పదాలు|అన్ని పదాలు/i))
    return { en: list.map((x) => `Level ${x.level}: ${x.word}, meaning ${x.meaning.replace(/\.$/, "")}`).join(". ") + ".", te: list.map((x) => `లెవెల్ ${x.level}: ${x.word} — ${x.telugu}`).join(". ") };
  if (H(/telugu|తెలుగు/i)) return { en: `${w.word} ki Telugu lo meaning…`, te: `${w.word} అంటే తెలుగులో ${w.telugu}. ఇలా పలకాలి: ${w.teluguSay}.` };
  if (H(/difference|vs\.?|versus|తేడా/i) && w.synonyms.length) return { en: `${w.word} and ${w.synonyms.join(", ")} mean almost the same thing. ${w.word} means: ${w.meaning}`, te: `ఇవి దాదాపు ఒకే అర్థం ఉన్న పదాలు.` };
  if (H(/synonym|same meaning|similar|another word|other word|పర్యాయ|సమానార్థ/i))
    return w.synonyms.length ? { en: `Same meaning words for ${w.word}: ${w.synonyms.join(", ")}.`, te: `${w.word} కి సమానార్థక పదాలు: ${w.synonyms.join(", ")}.` } : { en: `For ${w.word}, our list has no same meaning words, sorry.` };
  if (H(/antonym|opposite|వ్యతిరేక/i))
    return w.antonyms.length ? { en: `Opposite of ${w.word} is ${w.antonyms.join(", ")}.`, te: `${w.word} కి వ్యతిరేక పదం: ${w.antonyms.join(", ")}.` } : { en: `For ${w.word}, our list has no opposite word, sorry.` };
  if (H(/backward|reverse|ulta|తిరగేసి/i)) return { en: `${w.word} backwards is: ${word.split("").reverse().join(", ").toUpperCase()}.` };
  if (H(/first letter|start(s)? with|begin/i)) return { en: `${w.word} starts with the letter ${word[0].toUpperCase()}.`, te: `${w.word} మొదటి అక్షరం ${word[0].toUpperCase()}.` };
  if (H(/last letter|end(s)? with/i)) return { en: `${w.word} ends with the letter ${word.at(-1)!.toUpperCase()}.`, te: `${w.word} చివరి అక్షరం ${word.at(-1)!.toUpperCase()}.` };
  if (H(/vowel/i)) { const v = f.vowels; return { en: `${w.word} has ${v.length} vowels: ${v.join(", ").toUpperCase()}.`, te: `${w.word} లో ${v.length} అచ్చులు (vowels) ఉన్నాయి.` }; }
  if (H(/syllable|parts|break/i)) { const s = f.syllables; return { en: `${w.word} has ${s.length} parts: ${s.join(" - ")}. The loud part is in capital letters.`, te: `${w.word} ని ${s.length} భాగాలుగా పలకాలి.` }; }
  if (H(/spell|letters?|స్పెల్లింగ్|అక్షరా/i)) return { en: `${w.word} has ${word.length} letters: ${word.toUpperCase().split("").join(", ")}.`, te: `${w.word} లో ${word.length} అక్షరాలు ఉన్నాయి.` };
  if (H(/pronounc|how (do i|to|do you) say|sound|accent|ipa|పలక|ఉచ్చార/i)) return { en: `Say it like this… ${w.easy.replace(/-/g, " ")}. Repeat after me!`, te: `ఇలా పలకాలి: ${w.teluguSay}.` };
  if (H(/plural|many|more than one|past|tense|yesterday|\bforms?\b|-ing|ing form|comparative|bigger|ఎక్కువ|బహువచన|గతం/i)) return f.forms;
  if (H(/part of speech|noun|verb|adjective|adverb|what type|kind of word|ఏ రకం/i)) return { en: `${w.word} is a ${w.pos.toLowerCase()}.`, te: f.forms.te };
  if (H(/rhym|sounds like|ప్రాస/i)) {
    const r = f.rhymes;
    return r.length ? { en: `Words from our course that end like ${w.word}: ${r.join(", ")}.`, te: `ఇవి ${w.word} లాగా ముగిసే పదాలు.` } : { en: `I don't have rhyming words for ${w.word} in our course, sorry.` };
  }
  if (H(/example|sentence|use (it|this|in)|how to use|వాక్య|ఉదాహరణ/i)) {
    const s = [...w.sentences, ...f.more].slice(0, 4);
    return { en: `Sentences with ${w.word}: ${s.join(" ")}`, te: `${w.word} తో వాక్యాలు విన్నారు కదా! మీరు కూడా ఒక వాక్యం చెప్పండి.` };
  }
  if (H(/trick|remember|memory|గుర్తు/i)) return { en: `Small trick to remember: ${w.tip}`, te: `గుర్తుపెట్టుకోవడానికి ఈ చిన్న ట్రిక్ వాడండి.` };
  if (H(/which level|what level|hard|easy|difficult|లెవెల్|కష్ట/i)) return { en: `${w.word} is Level ${w.level}, ${LEVELS[w.level].en}.`, te: `${w.word} లెవెల్ ${w.level} — ${LEVELS[w.level].te}.` };
  if (H(/which day|what day|day number|when/i)) return { en: `${w.word} is the word for day ${w.day}.`, te: `${w.word} ${w.day} వ రోజు పదం.` };
  if (H(/quiz|test me|question|ask me|పరీక్ష/i)) {
    const qs: BuddyReply[] = [
      { en: `Quiz time! What is the Telugu meaning of ${w.word}? Think… The answer is coming.`, te: `జవాబు: ${w.telugu}. సరిగ్గా చెప్పారా?` },
      ...(w.antonyms.length ? [{ en: `Quiz time! What is the opposite of ${w.word}? Think…`, te: `జవాబు: ${w.antonyms[0]}. బాగుంది!` }] : []),
      { en: `Quiz time! How many letters are there in ${w.word}? Count with me…`, te: `జవాబు: ${word.length} అక్షరాలు.` },
    ];
    return qs[Math.floor(Math.random() * qs.length)];
  }
  if (named || H(/\b(mean|meaning|means|define|explain)\b|this word|the word|అర్థం/i)) return { en: `${w.word} ante meaning… ${w.meaning}`, te: `${w.word} అంటే ${w.telugu}.` };
  return ONLY_WORD;
}
