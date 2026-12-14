#!/usr/bin/env python3
"""SRT for the Home Minister reel, with the same pages as the on-screen captions (Captions.tsx):
sentences, split at the comma or word boundary nearest the middle while longer than 38 characters.
Usage: python3 -I make-srt.py src/reels/home-minister/words.json out.srt"""
import json, re, sys
W = json.load(open(sys.argv[1]))["words"]
MAX = 38
is_end = lambda w: re.search(r"[।?!]$", w) is not None
is_pause = lambda w: w.endswith(",")
sent, cur = [], []
for w in W:
    cur.append(w)
    if is_end(w["w"]): sent.append(cur); cur = []
if cur: sent.append(cur)
L = lambda ws: sum(len(x["w"]) + 1 for x in ws) - 1
def split(ws):
    if L(ws) <= MAX or len(ws) < 2: return [ws]
    total, best, score, acc = L(ws), 1, 1e9, 0
    for i in range(1, len(ws)):
        acc += len(ws[i - 1]["w"]) + 1
        sc = abs(acc - total / 2) - (8 if is_pause(ws[i - 1]["w"]) else 0)
        if sc < score: score, best = sc, i
    return split(ws[:best]) + split(ws[best:])
pages = [p for s in sent for p in split(s)]
def ts(s):
    ms = max(0, round(s * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); sec, ms = divmod(ms, 1000)
    return f"{h:02}:{m:02}:{sec:02},{ms:03}"
out = []
for i, p in enumerate(pages):
    s, e = p[0]["s"], p[-1]["e"]
    end = min(pages[i + 1][0]["s"] - 0.05, e + 0.8) if i + 1 < len(pages) else e + 0.8
    out.append(f"{i + 1}\n{ts(s)} --> {ts(end)}\n{' '.join(x['w'] for x in p)}\n")
open(sys.argv[2], "w", encoding="utf-8").write("\n".join(out))
print(len(pages), "entries")
