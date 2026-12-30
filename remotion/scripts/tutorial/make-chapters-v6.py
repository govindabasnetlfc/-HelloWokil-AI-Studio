#!/usr/bin/env python3
# YouTube chapters for the voiced tutorial videos 01–09, from the real word timings in
# remotion/src/reels/tutorial6/script.json. Rewrites the "## Chapter" part of
# exports/tutorial-v6/youtube.md. Run after apply-voice-v6.py:
#   python3 remotion/scripts/tutorial/make-chapters-v6.py
# The timeline must match Tutorial6.tsx: each piece lasts round(dur*30) + EXTRA frames, GAP between.
import json, pathlib, re

root = pathlib.Path(__file__).resolve().parents[3]
sc = json.loads((root / "remotion/src/reels/tutorial6/script.json").read_text())["segments"]
FPS, GAP = 30, 6
EXTRA = {"greet": 12, "open": 20, "body": 14, "endOne": 24}
VID = {"01": ["login", "home"], "02": ["najir"], "03": ["niti"], "04": ["laws"], "05": ["draft"],
       "06": ["cases"], "07": ["notes"], "08": ["company"], "09": ["tools"]}
TITLE = {"login": "Login र Free Trial", "home": "आज page र Ctrl K खोज", "najir": "नजिर खोज",
         "niti": "नीति AI मा प्रश्न", "laws": "ऐन र दफा खोज", "draft": "मस्यौदा: नीति AI सँग",
         "cases": "मुद्दा थप्ने", "notes": "नयाँ नोट र बोलेर लेख्ने", "company": "कम्पनी दर्ता सुरु",
         "tools": "उपकरण र अदालती शुल्क"}
SUB = {"home": [("आजको पेशी सूची", "१०३ अदालतको पेशी सूची")],
       "najir": [("क्रम बदल्न यहाँ", "क्रम र filter"), ("कुनै फैसलामा click", "Preview, research र तुलना"),
                 ("बुलेटिन tab मा", "बुलेटिन र अन्तर्राष्ट्रिय")],
       "niti": [("कुनै कागजात वा फैसला", "कागजात र फैसलाको सारांश")],
       "laws": [("अब यो थप button", "थप menu र अर्थ फेरिदिने शब्द"), ("संविधानमा पनि उस्तै", "संविधान, मूल PDF र राजपत्र")],
       "draft": [("दोस्रो, प्रश्नको", "मस्यौदा: प्रश्नको जवाफ दिँदै"), ("तेस्रो, तयार", "मस्यौदा: दुई सयभन्दा बढी तयार ढाँचा"),
                 ("सबै मस्यौदा", "मेरा मस्यौदा")],
       "cases": [("सेवाग्राहीलाई अर्को तारेखको खबर", "सेवाग्राहीलाई खबर: Viber, WhatsApp, SMS"), ("पात्रो tab", "पात्रो, कागजात र अनुसन्धान")],
       "notes": [("लामो नोटमा", "AI सार, पिन र खोज")],
       "company": [("अब सबैभन्दा समय", "AI ले फाराम भर्छ"), ("दोस्रो step", "संस्थापक, शेयर र Word")],
       # "म्याद गणना" comes less than 10 s after "ब्याज हिसाब", so the two are one chapter
       "tools": [("ब्याज हिसाब", "ब्याज, जग्गा, म्याद र मिति"), ("कागजात चेकलिस्ट", "चेकलिस्ट, स्क्यान, टाइपिङ र शब्दकोश")]}
N = lambda s: re.sub(r"[।?!,.:;\"“”‘’]", "", s)


def at(words, phrase):
    p = [N(x) for x in phrase.split()]
    ws = [N(w["w"]) for w in words]
    for i in range(len(ws) - len(p) + 1):
        if ws[i:i + len(p)] == p:
            return words[i]["s"]
    raise SystemExit(f"phrase not found: {phrase}")


mmss = lambda t: f"{int(t // 60)}:{int(t % 60):02d}"
nums = dict(zip(VID, "०१ ०२ ०३ ०४ ०५ ०६ ०७ ०८ ०९".split()))
text, lengths = "", {}
for v, bodies in VID.items():
    items = [("greet", "greet"), (f"open-{int(v)}", "open")] + [(f"body-{b}", "body") for b in bodies] + [("end-one", "endOne")]
    t, ch = 0, [(0.0, "स्वागत")]
    for pid, kind in items:
        start = t / FPS
        if kind == "body":
            b = pid[5:]
            ch.append((start, TITLE[b]))
            for ph, label in SUB.get(b, []):
                ch.append((start + at(sc[pid]["words"], ph), label))
        if kind == "endOne":
            ch.append((start, "अन्त्य र सहयोग"))
        t += round(sc[pid]["dur"] * FPS) + EXTRA[kind] + GAP
    short = [l for (a, l), (b, _) in zip(ch, ch[1:]) if b - a < 10]
    if short:
        print(f"{v}: chapter shorter than 10 s (YouTube needs 10 s): {short}")
    lengths[v] = t / FPS
    text += f"\n**{nums[v]}**\n\n```\n" + "\n".join(f"{mmss(a)} {l}" for a, l in ch) + "\n```\n"

p = root / "exports/tutorial-v6/youtube.md"
s = p.read_text(encoding="utf-8")
head = s.split("\n## Chapter")[0]
p.write_text(head + "\n## Chapter (description मा paste गर्ने, आवाजसहितको video अनुसार)\n\n"
             "पूरा video मा अहिले आवाज छैन, त्यसैले त्यसको chapter पछि बनाउँछु।\n" + text, encoding="utf-8")
print(json.dumps({v: mmss(x) for v, x in lengths.items()}, ensure_ascii=False))
