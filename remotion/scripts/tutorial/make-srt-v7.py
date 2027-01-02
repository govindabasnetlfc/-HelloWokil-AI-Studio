#!/usr/bin/env python3
# YouTube subtitle files (.srt, Nepali) for the voiced tutorial videos 01–09, from the real word
# timings in remotion/src/reels/tutorial6/script.json. Same timeline as make-chapters-v6.py
# (each piece lasts round(dur*30) + EXTRA frames, GAP frames between). Writes
# exports/tutorial-v6/subtitles/<video name>.srt and prints each video's voice end time.
#   python3 remotion/scripts/tutorial/make-srt-v7.py
import json, pathlib, re

root = pathlib.Path(__file__).resolve().parents[3]
sc = json.loads((root / "remotion/src/reels/tutorial6/script.json").read_text())["segments"]
FPS, GAP = 30, 6
EXTRA = {"greet": 12, "open": 20, "body": 14, "endOne": 24}
VID = {"01": (["login", "home"], "Login-Aaja"), "02": (["najir"], "Najir"), "03": (["niti"], "Niti-AI"),
       "04": (["laws"], "Kanun"), "05": (["draft"], "Masyauda"), "06": (["cases"], "Mudda-Peshi"),
       "07": (["notes"], "Notes"), "08": (["company"], "Company"), "09": (["tools"], "Upakaran")}
MAXC, MAXD, PAUSE = 42, 6.0, 0.55
END = re.compile(r"[।?!]$")


def ts(t):
    ms = int(round(t * 1000))
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


out = root / "exports/tutorial-v6/subtitles"
out.mkdir(parents=True, exist_ok=True)
for v, (bodies, name) in VID.items():
    items = [("greet", "greet"), (f"open-{int(v)}", "open")] + [(f"body-{b}", "body") for b in bodies] + [("end-one", "endOne")]
    t, cues = 0, []
    for pid, kind in items:
        off = t / FPS
        cur = []
        for i, w in enumerate(sc[pid]["words"]):
            s, e = off + w["s"], off + w["e"]
            if cur:
                text = " ".join(x[2] for x in cur)
                if (len(text) + 1 + len(w["w"]) > MAXC or s - cur[-1][1] > PAUSE or e - cur[0][0] > MAXD):
                    cues.append((cur[0][0], cur[-1][1], text)); cur = []
            cur.append((s, e, w["w"]))
            if END.search(w["w"]):
                cues.append((cur[0][0], cur[-1][1], " ".join(x[2] for x in cur))); cur = []
        if cur:
            cues.append((cur[0][0], cur[-1][1], " ".join(x[2] for x in cur)))
        t += round(sc[pid]["dur"] * FPS) + EXTRA[kind] + GAP
    # keep each cue on screen a little longer, never into the next one
    fixed = []
    for i, (a, b, x) in enumerate(cues):
        nxt = cues[i + 1][0] if i + 1 < len(cues) else b + 1.0
        fixed.append((a, min(max(b + 0.25, a + 1.0), nxt - 0.04), x))
    srt = "\n".join(f"{i}\n{ts(a)} --> {ts(b)}\n{x}\n" for i, (a, b, x) in enumerate(fixed, 1))
    (out / f"HelloWokil-Tutorial-{v}-{name}.srt").write_text(srt, encoding="utf-8")
    print(v, len(fixed), "cues, voice ends", round(t / FPS, 1), "s")
