// Word data tool. `node scripts/words.mjs build` turns data/content/L1-*.txt and L2-*.txt into
// data/words-l1.json and data/words-l2.json; `node scripts/words.mjs check` validates all three lists.
// Content line format (12 fields, '|' separated):
// word|pos|ipa|easy spelling|meaning|telugu meaning|telugu-script pronunciation|synonyms|antonyms|sentence##sentence|emoji|memory tip
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..", "data");
const COURSE_DAYS = 366;
const FIELDS = ["word", "pos", "ipa", "easy", "meaning", "telugu", "teluguSay", "synonyms", "antonyms", "sentences", "emoji", "tip"];
const POS = new Set(["Noun", "Verb", "Adjective", "Adverb", "Preposition", "Determiner"]);
const LIST_FILE = { 1: "words-l1.json", 2: "words-l2.json", 3: "words.json" };

const errors = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);

function parseContent(level) {
  const dir = path.join(ROOT, "content");
  const files = fs.readdirSync(dir).filter((f) => f.startsWith(`L${level}-`) && f.endsWith(".txt")).sort((a, b) => Number(a.match(/-(\d+)/)[1]) - Number(b.match(/-(\d+)/)[1]));
  const out = [];
  for (const f of files) {
    fs.readFileSync(path.join(dir, f), "utf8").split("\n").forEach((line, i) => {
      if (!line.trim()) return;
      const where = `${f}:${i + 1}`;
      const p = line.split("|");
      if (p.length !== FIELDS.length) return err(where, `expected ${FIELDS.length} fields, found ${p.length}`);
      const r = Object.fromEntries(FIELDS.map((k, j) => [k, p[j].trim()]));
      out.push({
        word: r.word.toLowerCase(), pos: r.pos, ipa: r.ipa, easy: r.easy ?? "", meaning: r.meaning, telugu: r.telugu, teluguSay: r.teluguSay,
        synonyms: r.synonyms.split(",").map((s) => s.trim()).filter(Boolean),
        antonyms: r.antonyms.split(",").map((s) => s.trim()).filter((s) => s && s !== "-"),
        sentences: r.sentences.split("##").map((s) => s.trim()).filter(Boolean),
        emoji: r.emoji, tip: r.tip, level,
      });
    });
  }
  return out;
}

/** The checks every word must pass. */
function validateList(level, words, where) {
  if (words.length !== COURSE_DAYS) err(where, `has ${words.length} words, expected ${COURSE_DAYS} (one per day)`);
  words.forEach((w, i) => {
    const at = `${where}[day ${i + 1}] ${w.word || "(no word)"}`;
    for (const k of ["word", "pos", "ipa", "easy", "meaning", "telugu", "teluguSay", "emoji", "tip"]) if (!w[k]) err(at, `missing ${k}`);
    if (w.pos && !POS.has(w.pos)) err(at, `unknown part of speech "${w.pos}"`);
    if (w.word && !/^[a-z][a-z' -]*$/.test(w.word)) err(at, "word should be plain letters");
    if (w.ipa && !/^\/.+\/$/.test(w.ipa)) err(at, "IPA should be between slashes");
    if (w.easy && !/[A-Z]/.test(w.easy)) err(at, "easy spelling needs a stressed syllable in CAPITALS");
    if (w.synonyms.length < 1) err(at, "needs at least one synonym");
    if (w.antonyms.length < 1) err(at, "needs at least one antonym");
    if (w.sentences.length < 2) err(at, "needs two example sentences");
    if (w.level !== level) err(at, `level is ${w.level}, expected ${level}`);
  });
}

function loadJson(level) {
  const file = path.join(ROOT, LIST_FILE[level]);
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : [];
}

function checkDuplicates(lists) {
  const seen = new Map();
  for (const [level, words] of Object.entries(lists)) {
    for (const w of words) {
      const key = String(w.word).toLowerCase();
      if (seen.has(key)) err(`level ${level} ${key}`, `duplicate of level ${seen.get(key)}`);
      else seen.set(key, level);
    }
  }
}

const cmd = process.argv[2] ?? "check";
if (cmd === "build") {
  const l1 = parseContent(1);
  const l2 = parseContent(2);
  validateList(1, l1, "L1 content");
  validateList(2, l2, "L2 content");
  const l3 = loadJson(3).map((w) => ({ ...w, level: 3 }));
  validateList(3, l3, "L3 list");
  checkDuplicates({ 1: l1, 2: l2, 3: l3 });
  if (!errors.length) {
    fs.writeFileSync(path.join(ROOT, LIST_FILE[1]), JSON.stringify(l1, null, 1) + "\n");
    fs.writeFileSync(path.join(ROOT, LIST_FILE[2]), JSON.stringify(l2, null, 1) + "\n");
    fs.writeFileSync(path.join(ROOT, LIST_FILE[3]), JSON.stringify(l3, null, 1) + "\n");
    console.log(`wrote L1 ${l1.length}, L2 ${l2.length}, L3 ${l3.length}`);
  }
} else {
  const lists = { 1: loadJson(1), 2: loadJson(2), 3: loadJson(3) };
  for (const lv of [1, 2, 3]) validateList(lv, lists[lv], `${LIST_FILE[lv]}`);
  checkDuplicates(lists);
  console.log(`checked L1 ${lists[1].length}, L2 ${lists[2].length}, L3 ${lists[3].length}`);
}
if (errors.length) {
  console.error(`${errors.length} problem(s):\n` + errors.slice(0, 60).join("\n") + (errors.length > 60 ? `\n… and ${errors.length - 60} more` : ""));
  process.exit(1);
}
console.log("all words pass the checks");
