"""Splits the official HelloWokil logo PNG into animation layers without redrawing anything.

Each coloured shape (navy/red) is found as a connected component, grouped into a layer
(H, swoosh, W, lawyer, text), and every remaining opaque pixel (white sticker outline, face)
joins the nearest coloured shape. Layers keep the full canvas, so stacking them gives back
the original logo pixel for pixel.

Usage (from remotion/): python3 scripts/split-logo.py public/brand/hello-wokil-logo.png public/brand/logo-layers
"""
import json, sys, os
from collections import deque
import numpy as np
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
img = np.array(Image.open(src).convert("RGBA"))
H, W, _ = img.shape
r, g, b, a = (img[..., i].astype(np.int16) for i in range(4))
opaque = a > 0
red = (a > 40) & (r > 150) & (g < 110) & (b < 110)
navy = (a > 40) & (r < 90) & (g < 90) & (b < 140) & ~red

def components(mask):
    lab = np.zeros(mask.shape, np.int32); comps = []; n = 0
    for y0, x0 in zip(*np.nonzero(mask)):
        if lab[y0, x0]: continue
        n += 1; q = deque([(y0, x0)]); lab[y0, x0] = n; pts = []
        while q:
            y, x = q.popleft(); pts.append((y, x))
            for dy, dx in ((1,0),(-1,0),(0,1),(0,-1),(1,1),(1,-1),(-1,1),(-1,-1)):
                yy, xx = y + dy, x + dx
                if 0 <= yy < H and 0 <= xx < W and mask[yy, xx] and not lab[yy, xx]:
                    lab[yy, xx] = n; q.append((yy, xx))
        ys = [p[0] for p in pts]; xs = [p[1] for p in pts]
        comps.append(dict(id=n, area=len(pts), x0=min(xs), x1=max(xs), y0=min(ys), y1=max(ys), cx=sum(xs)/len(xs), cy=sum(ys)/len(ys)))
    return lab, comps

GROUPS = ["H", "swoosh", "W", "lawyer", "text"]
TEXT_TOP = 560  # the "HelloWokil" wordmark sits below this line
label = np.zeros((H, W), np.int8)  # 0 = unassigned, else 1 + group index
letters = []
for color, mask in (("navy", navy), ("red", red)):
    lab, comps = components(mask)
    for c in comps:
        if c["area"] < 150: continue  # tiny anti-aliasing bits: assigned by proximity below
        if c["cy"] > TEXT_TOP:
            grp = "text"; letters.append(dict(color=color, x0=int(c["x0"]), x1=int(c["x1"]), y0=int(c["y0"]), y1=int(c["y1"])))
        elif color == "navy" and c["x1"] < 600: grp = "H"
        elif color == "red" and c["area"] > 50000: grp = "swoosh"
        elif color == "navy" and c["x0"] > 880 and c["y1"] < 450 and c["area"] > 30000: grp = "W"
        else: grp = "lawyer"  # figure, desk line, laptop, scales icon, circuit lines
        label[lab == c["id"]] = 1 + GROUPS.index(grp)

# Grow labels into the remaining opaque pixels (nearest shape wins).
for _ in range(400):
    todo = opaque & (label == 0)
    if not todo.any(): break
    grown = label.copy()
    for dy, dx in ((1,0),(-1,0),(0,1),(0,-1)):
        shifted = np.zeros_like(label)
        ys = slice(max(dy,0), H + min(dy,0)); yd = slice(max(-dy,0), H + min(-dy,0))
        xs = slice(max(dx,0), W + min(dx,0)); xd = slice(max(-dx,0), W + min(-dx,0))
        shifted[ys, xs] = label[yd, xd]
        take = todo & (grown == 0) & (shifted > 0)
        grown[take] = shifted[take]
    if (grown == label).all(): break
    label = grown

# Stray specks not touching any shape (faint edge pixels): join the nearest labelled pixel.
ys0, xs0 = np.nonzero(opaque & (label == 0))
for y, x in zip(ys0, xs0):
    for rad in range(2, 200, 2):
        y0_, y1_ = max(0, y - rad), min(H, y + rad + 1); x0_, x1_ = max(0, x - rad), min(W, x + rad + 1)
        win = label[y0_:y1_, x0_:x1_]
        if (win > 0).any():
            wy, wx = np.nonzero(win > 0)
            k = int(np.argmin((wy + y0_ - y) ** 2 + (wx + x0_ - x) ** 2))
            label[y, x] = win[wy[k], wx[k]]
            break

left = int((opaque & (label == 0)).sum())
boxes = {}
recombined = np.zeros_like(img)
for i, name in enumerate(GROUPS):
    m = label == i + 1
    layer = np.zeros_like(img); layer[m] = img[m]
    Image.fromarray(layer).save(os.path.join(out, f"{name}.png"), optimize=True)
    recombined[m] = img[m]
    ys, xs = np.nonzero(m)
    boxes[name] = dict(x0=int(xs.min()), x1=int(xs.max()), y0=int(ys.min()), y1=int(ys.max()))

same = bool((recombined[opaque] == img[opaque]).all()) and left == 0
letters.sort(key=lambda l: l["x0"])
# Merge the dot of "i" into its stem.
merged = []
for l in letters:
    if merged and l["x0"] >= merged[-1]["x0"] - 2 and l["x1"] <= merged[-1]["x1"] + 2:
        p = merged[-1]; p.update(y0=min(p["y0"], l["y0"]), y1=max(p["y1"], l["y1"])); continue
    merged.append(l)
meta = dict(size=dict(w=W, h=H), boxes=boxes, letters=merged, unassignedPixels=left, recombinesExactly=same)
json.dump(meta, open(os.path.join(out, "layers.json"), "w"), indent=2)
print(json.dumps(dict(boxes=boxes, letters=[(l["x0"], l["x1"], l["color"]) for l in merged], unassigned=left, recombinesExactly=same)))
