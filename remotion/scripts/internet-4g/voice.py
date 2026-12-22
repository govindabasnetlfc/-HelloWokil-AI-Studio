#!/usr/bin/env python3
"""4G reel voice edit: places the five Aswin character lines and the Viraj narration on one timeline.
Long pauses are only shortened (never the speech): silences over MAXP are cut to a target length,
paragraph breaks keep a little more air. Writes final/audio.wav and src/reels/internet-4g/words.json."""
import json, subprocess, sys
import numpy as np
import wave
SR = 48000
N = "public/narration/internet-4g/"

def load(p):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", p, "-ac", "1", "-ar", str(SR), "/tmp/v.wav"], check=True)
    with wave.open("/tmp/v.wav") as w:
        return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768

def words(al):
    ch, st, en = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
    W, cur, s0, e0, tag, nl = [], "", None, None, False, False
    for c, s, e in zip(ch, st, en):
        if c == "[": tag = True
        if tag:
            if c == "]": tag = False
            continue
        if c.isspace():
            if cur: W.append({"w": cur, "s": s0, "e": e0, "p": nl}); nl = False
            cur, s0 = "", None
            if c == "\n": nl = True
            continue
        if s0 is None: s0 = s
        cur += c; e0 = e
    if cur: W.append({"w": cur, "s": s0, "e": e0, "p": nl})
    return W

def rms(x, h=240):
    n = len(x) // h
    return np.sqrt((x[: n * h].reshape(n, h) ** 2).mean(1) + 1e-12), h

def silences(x, thr_db=-42, mind=0.16):
    r, h = rms(x); q = 20 * np.log10(r) < thr_db
    out, i = [], 0
    while i < len(q):
        if q[i]:
            j = i
            while j < len(q) and q[j]: j += 1
            if (j - i) * h / SR >= mind: out.append((i * h / SR, j * h / SR))
            i = j
        else: i += 1
    return out

def shorten(x, W, para, inner):
    """cut each long silence down to `para` (new paragraph) or `inner`; returns audio, mapping fn"""
    cuts = []
    for a, b in silences(x):
        nxt = next((w for w in W if w["s"] >= a - 0.12 and w["e"] > b), None)
        target = para if (nxt and nxt["p"]) else inner
        if b - a > target + 0.03:
            keep = target / 2
            cuts.append((a + keep, b - keep))
    y, pos = [], 0.0
    f = int(0.008 * SR)
    for a, b in cuts:
        y.append(x[int(pos * SR): int(a * SR)]); pos = b
    y.append(x[int(pos * SR):])
    out = y[0].copy()
    for seg in y[1:]:
        seg = seg.copy(); r = np.linspace(0, 1, f)
        out[-f:] = out[-f:] * (1 - r) + seg[:f] * r
        out = np.concatenate([out, seg[f:]])
    def m(t):
        d = 0.0
        for a, b in cuts:
            if t >= b: d += (b - a) + 0.008
            elif t > a: d += t - a
        return t - d
    return out, m, sum(b - a for a, b in cuts)

narr = load(N + "take-a/audio.mp3"); aN = json.load(open(N + "take-a/alignment.json")); WN = words(aN)
char = load(N + "char-a/audio.mp3"); WC = words(json.load(open(N + "char-a/alignment.json")))

# ---- character lines: split on the paragraphs, placed at the film's beats (seconds) ----
lines, cur = [], []
for w in WC:
    if w["p"] and cur: lines.append(cur); cur = []
    cur.append(w)
lines.append(cur)
assert len(lines) == 5, len(lines)
PLACE = json.load(open("scripts/internet-4g/places.json"))
def norm(x, tgt=-19.0):
    r, h = rms(x); r = r[20 * np.log10(r) > -42]
    return x * 10 ** ((tgt - 20 * np.log10(np.sqrt((r ** 2).mean()))) / 20)
char, narr = norm(char), norm(narr)
nar2, m, cut = shorten(narr, WN, PLACE["para"], PLACE["inner"])
total = PLACE["narr"] + len(nar2) / SR + 0.05
mix = np.zeros(int(total * SR) + SR)
out = []
for i, ln in enumerate(lines):
    a = max(0, ln[0]["s"] - 0.06); b = min(len(char) / SR, ln[-1]["e"] + 0.16)
    if i + 1 < len(lines): b = min(b, lines[i + 1][0]["s"] - 0.05)
    seg = char[int(a * SR): int(b * SR)].copy(); f = int(0.012 * SR)
    seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
    t0 = PLACE["char"][i]; k = int(t0 * SR); mix[k: k + len(seg)] += seg
    for w in ln: out.append({"w": w["w"], "s": round(w["s"] - a + t0, 3), "e": round(w["e"] - a + t0, 3), "c": 1, "p": bool(w["p"])})
    print(f"char {i+1}: {t0:.2f} -> {t0 + (b - a):.2f}  ", " ".join(w["w"] for w in ln))
k = int(PLACE["narr"] * SR); mix[k: k + len(nar2)] += nar2
RULES = json.load(open("scripts/internet-4g/display.json"))
NW = [{"w": w["w"], "s": round(m(w["s"]) + PLACE["narr"], 3), "e": round(m(w["e"]) + PLACE["narr"], 3), "c": 0, "p": bool(w["p"])} for w in WN]
for sp, dp in RULES:
    S, D = sp.split(), dp.split(); hits = 0; i = 0
    while i <= len(NW) - len(S):
        if [w["w"] for w in NW[i:i + len(S)]] == S:
            s, e, p = NW[i]["s"], NW[i + len(S) - 1]["e"], NW[i]["p"]; st = (e - s) / len(D)
            NW[i:i + len(S)] = [{"w": d, "s": round(s + j * st, 3), "e": round(s + (j + 1) * st, 3), "c": 0, "p": p and j == 0} for j, d in enumerate(D)]
            hits += 1; i += len(D)
        else: i += 1
    assert hits, sp
out += NW
end = NW[-1]["e"]
mix = mix[: int((end + 0.5) * SR)]
pk = np.abs(mix).max(); mix = mix * min(1, 0.89 / pk)
with wave.open(N + "final/audio.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
json.dump({"words": out}, open("src/reels/internet-4g/words.json", "w"), ensure_ascii=False, indent=0)
print(f"pauses shortened by {cut:.1f}s; narration {PLACE['narr']:.2f} -> {end:.2f}")
