# Word timings for the v6 tutorial videos, written to remotion/src/reels/tutorial6/script.json.
#
#   python3 remotion/scripts/tutorial/make-v6-timing.py            # estimated timings (no voice yet)
#
# Until the owner's voice arrives, each word gets a time from its spoken length (about 15.5
# characters a second, ElevenLabs speed 1.1, plus pauses at commas, full stops and paragraphs).
# Every scene is keyed to spoken phrases, so when the real takes are timed (Scribe word times,
# mapped onto these display words) the same file is rewritten and the videos follow the voice.
import json, pathlib, re

root = pathlib.Path(__file__).resolve().parents[3]
disp = json.loads((root / "exports/tutorial-v6-tts/display.json").read_text())

RATE = 15.5  # spoken characters per second
# Display forms that are said longer than they are written.
SAID = {"app.hellowokil.com": "एप डट हेलोवकिल डट कम", "HelloWokil": "हेलोवकिल", "ने.का.प.": "नेकाप", "२००": "दुई सय", "२०": "बीस",
        "वि.सं.": "विक्रम संवत", "ई.सं.": "इस्वी संवत", "५": "पाँच", "/": "वा", "+": "प्लस", "AI": "एआई", "PDF": "पीडीएफ", "SMS": "एसएमएस"}

def words_of(text):
    out, ui = [], False
    for para_i, para in enumerate(p for p in text.split("\n\n") if p.strip()):
        toks = para.split()
        for k, t in enumerate(toks):
            opens = t.count('"') and t.startswith('"')
            core = t.replace('"', "")
            is_ui = ui or opens
            if t.count('"') % 2 == 1:
                ui = not ui
            if not core:
                continue
            out.append({"w": core, "ui": bool(is_ui and core not in ("/",)), "pe": k == len(toks) - 1})
    return out

def said_len(w):
    core = re.sub(r"[।?!,:;]+$", "", w)
    return len(SAID.get(core, core)) + 1

script = {"estimated": True, "rate": RATE, "segments": {}}
for sid, text in disp.items():
    t = 0.15
    ws = []
    for w in words_of(text):
        d = said_len(w["w"]) / RATE
        item = {"w": w["w"], "s": round(t, 3), "e": round(t + d, 3)}
        if w["ui"]:
            item["ui"] = True
        ws.append(item)
        t += d
        if w["pe"]:
            t += 0.55
        elif re.search(r"[।?!]$", w["w"]):
            t += 0.38
        elif re.search(r"[,:;]$", w["w"]):
            t += 0.14
    script["segments"][sid] = {"dur": round(t + 0.2, 3), "words": ws}

out = root / "remotion/src/reels/tutorial6/script.json"
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps(script, ensure_ascii=False) + "\n")
full = ["greet", "full-intro"] + [x for b in ["login", "home", "najir", "niti", "laws", "draft", "cases", "notes", "company", "tools"] for x in (f"bridge-{b}", f"body-{b}")] + ["end-full"]
tot = sum(script["segments"][k]["dur"] for k in full)
print(f"{len(script['segments'])} pieces; full video voice about {tot/60:.1f} min")
for k in ["greet", "full-intro", "body-najir", "end-one"]:
    print(f"  {k}: {script['segments'][k]['dur']:.1f} s")
