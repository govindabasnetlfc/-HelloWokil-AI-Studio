#!/usr/bin/env python3
# Tutorial voice text v7 (lawyer wording, approved 30 Dec 2026) for the nine feature videos.
# Reads exports/hellowokil-tutorial-script-v7-draft.md (sections "## ०१ …" to "## ०९ …"), replaces the ten body pieces in
# exports/tutorial-v6-tts/display.json (captions, button names in "…") and segments.json (voice text), and rewrites
# take-2…take-5.txt from takes-feature.json. The greeting, "आज … सिकौँ" lines and ending (take-f1) are not touched.
#   python3 remotion/scripts/tutorial/make-tts-v7.py
import json, pathlib, re

root = pathlib.Path(__file__).resolve().parents[3]
tts = root / "exports/tutorial-v6-tts"
src = (root / "exports/hellowokil-tutorial-script-v7-draft.md").read_text()

def paras(head):
    i = src.index("\n## " + head)
    j = src.find("\n## ", i + 1)
    j = min(x for x in (j, src.find("\n---", i + 1)) if x > 0)
    return [p.strip() for p in src[i:j].split("\n", 2)[2].split("\n\n") if p.strip()]

def display(t):
    t = t.replace("‘", '"').replace("’", '"')
    t = t.replace("एप डट /hɛloʊwʌkɪl/ डट कम", "app.hellowokil.com").replace("/hɛloʊwʌkɪl/", "HelloWokil")
    return re.sub(r"[ ]+", " ", t).strip()

SPELL = [("app.hellowokil.com", "एप डट /hɛloʊwʌkɪl/ डट कम"), ("HelloWokil", "/hɛloʊwʌkɪl/"),
         ('"मिति / म्याद"', '"मिति म्याद"'), ("रोपनी-आना", "रोपनी आना"), ("बिघा-कट्ठा", "बिघा कट्ठा"),
         ("दुई–तीन", "दुई तीन"), ("दुई-तीन", "दुई तीन"), ('"', "")]
def voice(t):
    for a, b in SPELL:
        t = t.replace(a, b)
    return re.sub(r"[ ]+", " ", t).strip()

p01 = paras("०१ ")
bodies = {"body-login": p01[:4], "body-home": p01[4:]}
for head, bid in [("०२ ", "najir"), ("०३ ", "niti"), ("०४ ", "laws"), ("०५ ", "draft"), ("०६ ", "cases"),
                  ("०७ ", "notes"), ("०८ ", "company"), ("०९ ", "tools")]:
    bodies[f"body-{bid}"] = paras(head)
assert bodies["body-home"][0].startswith("Login गर्नासाथ"), bodies["body-home"][0][:30]

disp = json.loads((tts / "display.json").read_text())
seg = json.loads((tts / "segments.json").read_text())
for k, ps in bodies.items():
    disp[k] = "\n\n".join(display(p) for p in ps)
    seg[k] = voice(disp[k])
(tts / "display.json").write_text(json.dumps(disp, ensure_ascii=False, indent=1) + "\n")
(tts / "segments.json").write_text(json.dumps(seg, ensure_ascii=False, indent=1) + "\n")

takes = json.loads((tts / "takes-feature.json").read_text())
for take, pieces in takes.items():
    if take == "take-f1":
        continue
    (tts / f"{take}.txt").write_text("[warmly] " + "\n\n".join(seg[p] for p in pieces) + "\n")
    print(take, len((tts / f"{take}.txt").read_text()), "characters")
