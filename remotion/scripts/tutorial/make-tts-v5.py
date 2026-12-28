# Builds the ElevenLabs text for the tutorial script (v5 or later, same layout).
# Every piece (greeting, intro, "आज … हेरौँ" lines, bridges, bodies, endings) becomes one paragraph, spelled for the voice.
# Writes exports/tutorial-v5-tts/: segments.json (id -> text) and take-1…take-4.txt (pieces grouped under ~3,500 characters,
# so a take never runs long enough to be cut off). Later the takes are cut back into pieces by their word timings.
#   python3 remotion/scripts/tutorial/make-tts-v5.py [v5|v6]   (default v5; writes exports/tutorial-<v>-tts/)
import json, re, pathlib, sys
root = pathlib.Path(__file__).resolve().parents[3]
VER = sys.argv[1] if len(sys.argv) > 1 else "v5"
s = (root / f"exports/hellowokil-tutorial-script-{VER}.md").read_text()

def section(head):
    i = s.index("\n## " + head)
    j = s.find("\n## ", i + 1)
    return s[i:j if j > 0 else len(s)]

def prose(block):
    out = []
    for ln in block.split("\n")[1:]:
        t = ln.strip()
        if not t or t.startswith(("#", "|", "*(", "---")):
            continue
        out.append(t)
    return " ".join(out)

def table(block):
    rows = []
    for ln in block.split("\n"):
        c = [x.strip() for x in ln.strip().strip("|").split("|")]
        if ln.startswith("|") and len(c) == 2 and not set(c[0]) <= set("- ") and c[0] not in ("भिडियो", "भाग"):
            rows.append(c)
    return rows

seg = {"greet": prose(section("A.")), "full-intro": "\n\n".join(p.strip() for p in section("B.").strip().split("\n", 1)[1].split("\n\n") if p.strip())}
for k, line in table(section("C.")):
    seg[f"open-{k}"] = line
bridge_ids = {"Login": "login", "आज": "home", "नजिर": "najir", "नीति AI": "niti", "कानून": "laws", "मस्यौदा": "draft",
              "मुद्दा": "cases", "नोट्स": "notes", "कम्पनी": "company", "उपकरण": "tools"}
for k, line in table(section("D.")):
    seg[f"bridge-{bridge_ids[k]}"] = line
body = section("E.")
for n, bid in enumerate(bridge_ids.values(), 1):
    m = re.search(rf"\n### E{n} · [^\n]*\n(.*?)(?=\n### |\n---|\Z)", body, re.S)
    paras = [p.strip() for p in m.group(1).strip().split("\n\n") if p.strip()]
    seg[f"body-{bid}"] = "\n\n".join(paras)
seg["end-one"] = prose(section("F."))
g = section("G.")
seg["end-full"] = "\n\n".join(p.strip() for p in g.strip().split("\n", 1)[1].split("\n\n") if p.strip() and not p.strip().startswith(("*(", "---")))

SPELL = [("app.hellowokil.com", "एप डट हेलो वकिल डट कम"), ("HelloWokil", "हेलो वकिल"), ('"२०"', '"बीस"'), (" २० लेख्नुस्", " बीस लेख्नुस्"),
         ("धारा २०", "धारा बीस"), ("दफा २००", "दफा दुई सय"), ('"अपराध २००"', '"अपराध दुई सय"'), ("वडा ५", "वडा पाँच"),
         ("ने.का.प.", "नेकाप"), ("वि.सं. र ई.सं.", "विक्रम संवत र इस्वी संवत"), ('"मिति / म्याद"', '"मिति म्याद"'),
         ('"PDF / छाप्नुहोस्"', '"PDF वा छाप्नुहोस्"'), ('"छाप्ने / PDF"', '"छाप्ने वा PDF"'), ('"Google / फोन पात्रो"', '"Google वा फोन पात्रो"'),
         ("रोपनी-आना", "रोपनी आना"), ("बिघा-कट्ठा", "बिघा कट्ठा"), ("दुई-तीन", "दुई तीन"), ('"+ ट्याग"', '"प्लस ट्याग"'),
         ("‘", ""), ("’", ""), ('"', ""), ("हेलो वकिल मा", "हेलो वकिलमा"), ("हेलो वकिल को", "हेलो वकिलको"), ("हेलो वकिल ले", "हेलो वकिलले"),
         ("हेलो वकिल का", "हेलो वकिलका"), ("हेलो वकिल सँग", "हेलो वकिलसँग")]  # two words: the joined form was heard as "HelloKill" (28 Dec)
def spell(t):
    for a, b in SPELL:
        t = t.replace(a, b)
    return re.sub(r"[ ]+", " ", t).strip()
DISPLAY = dict(seg)  # the pieces as written (display forms, quotes kept), for captions and timing
seg = {k: spell(v) for k, v in seg.items()}

out = root / f"exports/tutorial-{VER}-tts"
out.mkdir(exist_ok=True)
(out / "display.json").write_text(json.dumps(DISPLAY, ensure_ascii=False, indent=1) + "\n")
(out / "segments.json").write_text(json.dumps(seg, ensure_ascii=False, indent=1) + "\n")
# Takes: the short shared pieces first, then the bodies in order, each take under ~3,500 characters.
order = ["greet", "full-intro"] + [k for k in seg if k.startswith("open-")] + [k for k in seg if k.startswith("bridge-")] + ["end-one", "end-full"]
takes, cur = [], []
for k in order:
    cur.append(k)
takes.append(cur)
cur = []
for k in [k for k in seg if k.startswith("body-")]:
    if cur and sum(len(seg[x]) + 2 for x in cur) + len(seg[k]) > 3500:
        takes.append(cur); cur = []
    cur.append(k)
takes.append(cur)
for f in out.glob("take-*.txt"):
    f.unlink()
plan = {}
for i, ks in enumerate(takes, 1):
    txt = "\n\n".join(seg[k] for k in ks) + "\n"
    (out / f"take-{i}.txt").write_text(txt)
    plan[f"take-{i}"] = ks
    print(f"take-{i}: {len(txt):5d} characters  {', '.join(ks)}")
(out / "takes.json").write_text(json.dumps(plan, ensure_ascii=False, indent=1) + "\n")
total = sum(len((out / f"take-{i}.txt").read_text()) for i in range(1, len(takes) + 1))
left = sorted({d for v in seg.values() for d in re.findall(r"[०-९0-9]+", v)})
print(f"total {total} characters in {len(takes)} takes, {len(seg)} pieces; digits left: {left}")
