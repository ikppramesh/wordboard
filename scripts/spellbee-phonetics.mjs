// Adds "p" (phonetics) to every typed or spoken answer: the book's own IPA where it prints it
// (already set by spellbee-build.py), otherwise from the CMU pronouncing dictionary.
import fs from "node:fs";
import { dictionary } from "cmu-pronouncing-dictionary";

const IPA = { AA: "ɑː", AE: "æ", AH: "ʌ", AO: "ɔː", AW: "aʊ", AY: "aɪ", B: "b", CH: "tʃ", D: "d", DH: "ð", EH: "ɛ", ER: "ɜːr", EY: "eɪ", F: "f", G: "ɡ", HH: "h", IH: "ɪ", IY: "iː", JH: "dʒ", K: "k", L: "l", M: "m", N: "n", NG: "ŋ", OW: "oʊ", OY: "ɔɪ", P: "p", R: "r", S: "s", SH: "ʃ", T: "t", TH: "θ", UH: "ʊ", UW: "uː", V: "v", W: "w", Y: "j", Z: "z", ZH: "ʒ" };

function ipaWord(w) {
  const arp = dictionary[w];
  if (!arp) return null;
  const parts = arp.split(" ");
  const syllables = parts.filter((x) => /\d$/.test(x)).length;
  let out = "", onset = 0; // where the current syllable starts in `out`
  for (const x of parts) {
    const stress = x.match(/\d$/)?.[0], key = x.replace(/\d$/, "");
    let sound = IPA[key];
    if (key === "AH" && stress === "0") sound = "ə";
    if (key === "ER" && stress === "0") sound = "ər";
    if (stress !== undefined) {
      if (stress === "1" && syllables > 1) out = out.slice(0, onset) + "ˈ" + out.slice(onset);
      out += sound;
      onset = out.length;
    } else out += sound;
  }
  return out;
}

function ipa(text) {
  const words = text.toLowerCase().replace(/’/g, "'").split(/[\s-]+/).map((w) => w.replace(/[^a-z']/g, "")).filter(Boolean);
  if (!words.length || words.length > 4) return null;
  // British spellings: try the American form as well.
  const found = words.map((w) => ipaWord(w) ?? ipaWord(w.replace(/our/, "or")) ?? ipaWord(w.replace(/is(e|ed|ing|ation)$/, "iz$1")) ?? ipaWord(w.replace(/re$/, "er")));
  return found.every(Boolean) ? `/${found.join(" ")}/` : null;
}

for (const g of [6, 7, 8, 9, 10]) {
  const file = `public/spellbee/data/grade-${g}.json`;
  const areas = JSON.parse(fs.readFileSync(file, "utf8"));
  let have = 0, all = 0;
  for (const a of areas) {
    if (a.mode === "choose") continue;
    for (const it of a.items) {
      all++;
      it.p ??= ipa(it.a) ?? undefined;
      if (it.p) have++;
    }
  }
  fs.writeFileSync(file, JSON.stringify(areas));
  console.log(`grade ${g}: phonetics for ${have} of ${all}`);
}
