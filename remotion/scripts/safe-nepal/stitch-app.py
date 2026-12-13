#!/usr/bin/env python3
"""Stitch the app's arrive + stop screenshots of one capture into one tall strip of the reader's
scrolling content, so the reel can scroll it smoothly and draw highlights at exact positions.

Usage: python3 stitch-app.py <captureDir>
Writes strip.png (the content band only, 3x), header.png, footer.png and strip.json
(doc coordinates in CSS px: D = on-screen y at the arrive shot; marks of every phrase).
"""
import json, sys, os
from PIL import Image
d = sys.argv[1]
S = 3
TOP, BOT = 163, 723            # content band (CSS px) between the fixed header and the bottom bars
cap = json.load(open(os.path.join(d, "capture.json")))
shots = [s for s in cap["steps"] if "-" in s.get("file", "") and s["file"].split("-")[1].startswith(("arrive", "stop"))]
base = shots[0]
def offset(s):
    for p, lines in base["marks"].items():
        if lines and s["marks"].get(p):
            return lines[0]["y"] - s["marks"][p][0]["y"]
    raise SystemExit("no common phrase")
items = [(s, offset(s)) for s in shots]
dmin = min(o + TOP for _, o in items)
dmax = max(o + BOT for _, o in items)
strip = Image.new("RGB", (390 * S, int((dmax - dmin) * S)), (250, 248, 242))
# paste from the bottom-most offset upward so the arrive shot (offset 0) wins where they overlap
for s, o in sorted(items, key=lambda x: -abs(x[1])):
    im = Image.open(os.path.join(d, s["file"])).convert("RGB")
    band = im.crop((0, TOP * S, 390 * S, BOT * S))
    strip.paste(band, (0, int(round((o + TOP - dmin) * S))))
# the pointer rested over the reader while capturing, which tints the row under it light blue;
# repaint that flat tint to the card's white so no clause looks selected
import numpy as np
a = np.asarray(strip).copy()
hover = (np.abs(a.astype(int) - np.array([238, 242, 253])).sum(axis=2) <= 3)
a[hover] = [255, 255, 255]
strip = Image.fromarray(a)
strip.save(os.path.join(d, "strip.png"), optimize=True)
first = Image.open(os.path.join(d, base["file"])).convert("RGB")
first.crop((0, 0, 390 * S, TOP * S)).save(os.path.join(d, "header.png"))
first.crop((0, BOT * S, 390 * S, 844 * S)).save(os.path.join(d, "footer.png"))
out = {"scale": S, "top": TOP, "bottom": BOT, "dMin": dmin, "dMax": dmax,
       "stops": [{"file": s["file"], "offset": o} for s, o in items],
       "marks": base["marks"]}
json.dump(out, open(os.path.join(d, "strip.json"), "w"), ensure_ascii=False, indent=1)
print(d, "strip", strip.size, "doc", round(dmin), "→", round(dmax))
