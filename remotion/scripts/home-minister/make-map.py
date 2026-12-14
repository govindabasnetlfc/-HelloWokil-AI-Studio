#!/usr/bin/env python3
"""Nepal district map for the Home Minister explainer.

Input: nepal-districts-new.geojson from github.com/mesaugat/geoJSON-Nepal (MIT, via cdn.jsdelivr.net).
Output: src/reels/home-minister/districts.json with one simplified SVG path per district in a
1000-wide frame (equirectangular, x scaled by cos(28.3°)), plus label points for a few districts.
Usage: python3 -I make-map.py <districts.geojson> <out.json>
"""
import json, math, sys
src, out = sys.argv[1], sys.argv[2]
g = json.load(open(src))
K = math.cos(math.radians(28.3))
def rings(geom):
    if geom["type"] == "Polygon": return [geom["coordinates"][0]]
    return [p[0] for p in geom["coordinates"]]
allpts = [(x * K, y) for f in g["features"] for r in rings(f["geometry"]) for x, y in r]
minx, maxx = min(p[0] for p in allpts), max(p[0] for p in allpts)
miny, maxy = min(p[1] for p in allpts), max(p[1] for p in allpts)
S = 1000 / (maxx - minx); H = (maxy - miny) * S
proj = lambda x, y: ((x * K - minx) * S, (maxy - y) * S)
def simplify(pts, tol):
    if len(pts) < 3: return pts
    a, b = pts[0], pts[-1]; dmax, idx = 0, 0
    for i in range(1, len(pts) - 1):
        p = pts[i]; dx, dy = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dy) or 1e-9
        d = abs(dy * p[0] - dx * p[1] + b[0] * a[1] - b[1] * a[0]) / L
        if d > dmax: dmax, idx = d, i
    if dmax > tol: return simplify(pts[:idx + 1], tol)[:-1] + simplify(pts[idx:], tol)
    return [a, b]
res = {"source": "github.com/mesaugat/geoJSON-Nepal nepal-districts-new.geojson (MIT)", "w": 1000, "h": round(H, 1), "districts": {}}
for f in g["features"]:
    name = f["properties"]["DIST_EN"]
    paths, cx, cy, n = [], 0, 0, 0
    for r in rings(f["geometry"]):
        full = [proj(x, y) for x, y in r]
        m = len(full) // 2  # a closed ring starts and ends on the same point: simplify each half
        pts = simplify(full[:m + 1], 0.6)[:-1] + simplify(full[m:], 0.6)
        if len(pts) < 4: continue
        paths.append("M" + " L".join(f"{x:.1f},{y:.1f}" for x, y in pts) + "Z")
        for x, y in pts: cx += x; cy += y; n += 1
    if not n: continue
    res["districts"][name] = {"d": " ".join(paths), "c": [round(cx / n, 1), round(cy / n, 1)]}
json.dump(res, open(out, "w"), separators=(",", ":"))
print(len(res["districts"]), "districts", res["h"], sorted(k for k in res["districts"] if k.lower().startswith(("ras", "nuw", "kath", "dhad", "sind"))))
