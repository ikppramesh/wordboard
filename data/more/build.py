# Converts data/more/*.txt (one word per line, '|' separated) and appends to data/words.json.
# word|ipa|easy|pos|meaning|telugu|teluguSay|syn,syn|ant,ant|sentence;;sentence|emoji|tip
import glob, json, os, sys
here = os.path.dirname(os.path.abspath(__file__))
wf = os.path.join(here, "..", "words.json")
words = json.load(open(wf, encoding="utf8"))
seen = {w["word"] for w in words}
added, problems = 0, []
for f in sorted(glob.glob(os.path.join(here, "*.txt"))):
    for n, line in enumerate(open(f, encoding="utf8"), 1):
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        p = [x.strip() for x in line.split("|")]
        if len(p) != 12:
            problems.append(f"{os.path.basename(f)}:{n} has {len(p)} fields: {line[:40]}"); continue
        w = dict(word=p[0].lower(), ipa=p[1], easy=p[2], pos=p[3], meaning=p[4], telugu=p[5], teluguSay=p[6],
                 synonyms=[x.strip() for x in p[7].split(",") if x.strip() and x.strip() != "-"], antonyms=[x.strip() for x in p[8].split(",") if x.strip() and x.strip() != "-"],
                 sentences=[x.strip() for x in p[9].split(";;") if x.strip() and x.strip() != "-"], emoji=p[10], tip=p[11])
        if w["word"] in seen:
            problems.append(f"duplicate: {w['word']}"); continue
        if not (w["synonyms"] and w["antonyms"] and w["sentences"] and w["telugu"]):
            problems.append(f"missing field: {w['word']}"); continue
        seen.add(w["word"]); words.append(w); added += 1
print("added", added, "total", len(words))
print("\n".join(problems))
if "--write" in sys.argv:
    json.dump(words[:366], open(wf, "w", encoding="utf8"), ensure_ascii=False, indent=1)
    print("written")
