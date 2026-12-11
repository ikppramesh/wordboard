"""Turns the table rows read from the Spell Bee PDFs into public/spellbee/data/grade-N.json."""
import json, re, sys, os

rows_dir = sys.argv[1]
# (key, title, marks, mode) per grade, in the order of the sections in the book; marks are from each cover.
AREAS = {
    6: [("dictation", "Dictation", 20, "dictation"), ("spelling", "Spelling Round", 10, "spell"), ("meaning", "Word Meaning", 10, "choose"), ("building", "Word Building", 5, "type"), ("synant", "Synonyms / Antonyms", 5, "choose")],
    7: [("dictation", "Dictation", 20, "dictation"), ("spelling", "Spelling", 10, "spell"), ("meaning", "Word Meaning", 5, "choose"), ("vowel", "Vowel Cluster", 5, "choose"), ("pos", "Parts of Speech", 5, "choose"), ("family", "Word Family", 5, "type")],
    8: [("dictation", "Dictation", 20, "dictation"), ("spelling", "Spelling", 10, "spell"), ("affix", "Suffix / Prefix", 5, "choose"), ("sentence", "Sentence Completion", 5, "choose"), ("vocab", "Vocabulary Challenge", 5, "type"), ("jumbled", "Jumbled Letters", 5, "type")],
    9: [("dictation", "Dictation", 20, "dictation"), ("spelling", "Spelling", 10, "spell"), ("vocab", "Vocabulary Challenge", 5, "choose"), ("oneword", "One Word Substitutions", 5, "type"), ("phrasal", "Phrasal Verbs / Idioms", 5, "choose"), ("homo", "Homophones / Homonyms", 5, "choose")],
    10: [("dictation", "Dictation", 20, "dictation"), ("spelling", "Spelling", 10, "spell"), ("rapid", "Rapid Fire Round", 5, "type"), ("meaning", "Meaning to Word", 5, "type"), ("formation", "Word Formation", 5, "type"), ("phrasal", "Phrasal Verbs / Idioms", 5, "choose")],
}
# 9 has two parts (5A/5B, 6A/6B) that belong to one area each: section number -> area index
SECTION = re.compile(r"^(\d)\s*[AB]?\s*\.")

def clean(c):
    c = re.sub(r"\b(IPA|Pronunciation)\b", "", c)
    return re.sub(r"\s+", " ", c).strip()

# Words that spilled over from a neighbouring row of a wrapped table (Grade 9).
SPILL = {"put all your eggs in one basket": "playfully ", "bark up the wrong tree": "understand ", "the tip of the iceberg": "unbearable ", "get cold feet": "steps ", "hard": "helper ", "screen": "similar artists or thinkers ", "pass": "book; "}

def item(grade, key, c):
    ipa = [x for x in c if x.startswith("/")]
    c = [x for x in c if not x.startswith("/")]
    if len(c) < 1: return None
    if key in ("dictation", "spelling"):
        printed = {"p": ipa[0]} if ipa else {}
        if key == "spelling" and grade == 10 and len(c) < 2: return None
        return {"a": c[0], "hint": c[-1] if len(c) > 1 else "", **printed}
    if len(c) < 2: return None
    if grade == 6 and key == "meaning": return {"q": c[-2], "a": c[-1]} if len(c) >= 3 else None
    if grade == 6 and key == "building": return {"q": f"{c[-3]} + {c[-2]} = ?", "a": c[-1]} if len(c) >= 4 else None
    if grade == 6 and key == "synant": return {"q": f"{c[-3]} of “{c[-2]}”", "a": c[-1]} if len(c) >= 3 else None
    if key == "meaning" and grade == 7: return {"q": c[0], "a": c[1]}
    if key == "vowel":
        cl = re.sub(r"^.*Clusters\s*", "", c[1]).strip()
        return {"q": f"Which vowel cluster is in “{c[0]}”?", "a": cl} if re.fullmatch(r"[aeiou]{2,3}", cl) and cl in c[0] else None
    if key == "pos": return {"q": f"Part of speech of the key word: “{c[0]}”", "a": c[-1]}
    if key == "family":
        fam = [w.strip() for w in re.split(r"[–—,-]", c[-1]) if w.strip()]
        fam = [w for w in fam if w.lower() != c[0].lower()]
        return {"q": f"Say or type another word from the family of “{c[0]}”", "a": fam[0], "accept": fam} if fam else None
    if key == "affix": return {"q": f"Which prefix or suffix is in “{c[0]}”?", "a": c[1]} if len(c) >= 3 and "-" in c[1] else None
    if key == "sentence": 
        m = re.match(r"^(.*?)\s*\((.*)\)\s*$", c[0])
        return {"q": m.group(1), "a": c[-1], "options": [x.strip() for x in m.group(2).split("/")]} if m else None
    if grade == 8 and key == "vocab":
        words = [w.strip() for w in c[-1].split(",") if w.strip()]
        return {"q": f"Say or type one word related to “{c[0]}”", "a": words[0], "accept": words} if len(words) > 2 else None
    if key == "jumbled": return {"q": f"Unjumble: {c[-2]}", "a": c[-1]}
    if key == "formation":
        if len(c) < 5: return None
        kind, ans = [("noun", c[1]), ("adjective", c[3]), ("adverb", c[4])][len(c[0]) % 3]
        return {"q": f"Give the {kind} form of “{c[0]}”", "a": ans}
    if grade == 10 and key == "meaning": return {"q": c[1], "a": c[0]}
    if key == "rapid": return {"q": c[0], "a": c[-1]}
    if key == "oneword": return {"q": c[0], "a": c[-1]}
    if grade == 9 and key == "vocab": return {"q": c[0], "a": c[-1]}
    if key == "phrasal" or key == "homo": return {"q": f"What is the meaning of “{c[0]}”?", "a": c[1]}
    return None

os.makedirs("public/spellbee/data", exist_ok=True)
for grade, areas in AREAS.items():
    pools = [[] for _ in areas]; cur = None
    for r in json.load(open(f"{rows_dir}/rows{grade}.json")):
        if "h" in r:
            m = SECTION.match(r["h"].replace(" ", ""))
            if m: cur = int(m.group(1)) - 1
            continue
        if cur is None: continue
        it = item(grade, areas[cur][0], [x for x in (clean(c) for c in r["c"]) if x])
        if it and grade == 9 and areas[cur][0] in ("phrasal", "homo"):
            word = it["q"].split("“")[1].split("”")[0]
            if word in SPILL and it["a"].startswith(SPILL[word]): it["a"] = it["a"][len(SPILL[word]):]
            first = word.split("/")[0].strip() + " ="
            if "/" in word and first in it["a"]: it["a"] = it["a"][it["a"].index(first):]
        if it and it.get("a") and not any(x.get("q") == it.get("q") and x["a"] == it["a"] for x in pools[cur]): pools[cur].append(it)
    out = [{"key": k, "title": t, "marks": mk, "mode": mode, "items": pool} for (k, t, mk, mode), pool in zip(areas, pools)]
    json.dump(out, open(f"public/spellbee/data/grade-{grade}.json", "w"), ensure_ascii=False, separators=(",", ":"))
    print(grade, [(a["key"], len(a["items"])) for a in out])
    for a in out: print("   ", a["key"], json.dumps(a["items"][1] if len(a["items"]) > 1 else a["items"], ensure_ascii=False)[:170])
