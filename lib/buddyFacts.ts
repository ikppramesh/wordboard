// Word Buddy facts worked out from a word and the course list. Pure code (no server, no AI),
// shared by the website and scripts/buddy-facts.ts, which stores them in data/word-buddy.json.
import type { Word } from "./types";

export type Reply = { en: string; te?: string };
export type Facts = { forms: Reply; syllables: string[]; vowels: string[]; rhymes: string[]; more: string[] };

const VOWELS = /[aeiou]/;
const IRREGULAR_PLURAL: Record<string, string> = { child: "children", man: "men", woman: "women", person: "people", tooth: "teeth", foot: "feet", mouse: "mice", leaf: "leaves", knife: "knives", life: "lives", wife: "wives", sheep: "sheep", fish: "fish", deer: "deer" };
const IRREGULAR_VERB: Record<string, [string, string]> = { go: ["went", "gone"], come: ["came", "come"], see: ["saw", "seen"], eat: ["ate", "eaten"], run: ["ran", "run"], give: ["gave", "given"], take: ["took", "taken"], write: ["wrote", "written"], speak: ["spoke", "spoken"], begin: ["began", "begun"], know: ["knew", "known"], grow: ["grew", "grown"], fly: ["flew", "flown"], sing: ["sang", "sung"], swim: ["swam", "swum"], drink: ["drank", "drunk"], make: ["made", "made"], buy: ["bought", "bought"], bring: ["brought", "brought"], think: ["thought", "thought"], teach: ["taught", "taught"], catch: ["caught", "caught"], keep: ["kept", "kept"], sleep: ["slept", "slept"], feel: ["felt", "felt"], find: ["found", "found"], build: ["built", "built"], tell: ["told", "told"], hold: ["held", "held"], stand: ["stood", "stood"], understand: ["understood", "understood"], forgive: ["forgave", "forgiven"] };

function plural(w: string) {
  if (IRREGULAR_PLURAL[w]) return IRREGULAR_PLURAL[w];
  if (/[^aeiou]y$/.test(w)) return w.slice(0, -1) + "ies";
  if (/(s|x|z|ch|sh)$/.test(w)) return w + "es";
  return w + "s";
}
function verbForms(w: string) {
  const s = /[^aeiou]y$/.test(w) ? w.slice(0, -1) + "ies" : /(s|x|z|ch|sh|o)$/.test(w) ? w + "es" : w + "s";
  const ing = /ie$/.test(w) ? w.slice(0, -2) + "ying" : /[^e]e$/.test(w) ? w.slice(0, -1) + "ing" : w + "ing";
  const [past, pp] = IRREGULAR_VERB[w] ?? [/e$/.test(w) ? w + "d" : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + "ied" : w + "ed", ""];
  return { s, ing, past, pp: pp || past };
}
export function syllables(w: Word) {
  return w.easy.split(/[-\s]+/).filter(Boolean);
}

/** Word forms, worded carefully ("usually") because English has exceptions. */
export function forms(w: Word): Reply {
  const pos = w.pos.toLowerCase();
  const word = w.word.toLowerCase();
  if (/noun/.test(pos)) return { en: `${w.word} is a noun. One ${word}, many ${plural(word)}.`, te: `ఒకటి అయితే ${word}, ఎక్కువ అయితే ${plural(word)}.` };
  if (/verb/.test(pos)) {
    const f = verbForms(word);
    return { en: `${w.word} is a verb. Forms: ${word}, ${f.s}, ${f.ing}, ${f.past}${f.pp !== f.past ? `, ${f.pp}` : ""}. For example: I ${word}, she ${f.s}, we are ${f.ing}, yesterday they ${f.past}.`, te: `ఇది క్రియ (verb). నిన్న జరిగితే ${f.past} అంటాం.` };
  }
  if (/adjective/.test(pos)) {
    const n = syllables(w).length;
    const short = n <= 1 || (n === 2 && /y$/.test(word));
    const er = /[^aeiou]y$/.test(word) ? word.slice(0, -1) + "ier" : /e$/.test(word) ? word + "r" : word + "er";
    const est = er.replace(/r$/, "") + (er.endsWith("ier") ? "st" : er.endsWith("er") ? "st" : "st");
    return short
      ? { en: `${w.word} is an adjective, a describing word. Usually: ${word}, ${er}, ${est}.`, te: `ఇది విశేషణం (వర్ణించే పదం).` }
      : { en: `${w.word} is an adjective, a describing word. We say: ${word}, more ${word}, most ${word}.`, te: `ఇది విశేషణం (వర్ణించే పదం). more ${word}, most ${word} అంటాం.` };
  }
  if (/adverb/.test(pos)) return { en: `${w.word} is an adverb. It tells us how something is done.`, te: `ఇది క్రియా విశేషణం — పని ఎలా జరిగిందో చెబుతుంది.` };
  return { en: `${w.word} is a ${pos}.`, te: `${w.word} ఒక ${pos}.` };
}


const stem = (w: string) => w.toLowerCase().replace(/(e|y)$/, "").slice(0, Math.max(3, w.length - 2));

/** Sentences from other words of the course that also use this word. */
export function otherSentences(w: Word, all: Word[]) {
  const re = new RegExp(`\\b${stem(w.word)}\\w*`, "i");
  const own = new Set(w.sentences);
  return [...new Set(all.flatMap((x) => x.sentences).filter((s) => re.test(s) && !own.has(s)))];
}

/** Course words that end like this one (last 3 letters). */
export function rhymes(w: Word, all: Word[]) {
  const word = w.word.toLowerCase(), end = word.slice(-3);
  return [...new Set(all.map((x) => x.word.toLowerCase()).filter((x) => x !== word && x.endsWith(end)))].slice(0, 6);
}

export function buildFacts(w: Word, all: Word[]): Facts {
  return {
    forms: forms(w),
    syllables: syllables(w),
    vowels: w.word.toLowerCase().split("").filter((c) => VOWELS.test(c)),
    rhymes: rhymes(w, all),
    more: otherSentences(w, all).slice(0, 6),
  };
}
