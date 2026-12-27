#!/usr/bin/env python3
"""Startup reel voice edit. take-a = the full Viraj take (one generation, no splices of different takes).
Long pauses are shortened, then the whole take gets one pitch-preserving tempo (the owner asked for 1.05-1.09x).
python3 scripts/startup/voice.py [tempo] -> take-final/audio.wav + words.json + src/reels/startup/words.json"""
import json, subprocess, os, sys, re
import numpy as np
SR = 48000; P = "public/narration/startup/"; TEMPO = float(sys.argv[1]) if len(sys.argv) > 1 else 1.07
OUT = P + "take-final"
b = subprocess.run(["ffmpeg", "-v", "error", "-i", P + "take-a/audio.mp3", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
x = np.frombuffer(b, np.float32).copy()
# words: drop the [direction] tags, mark paragraph starts from the locked script
raw = json.load(open(P + "take-a/words-raw.json"))["words"]; W, tag = [], False
for w in raw:
    t = w["text"].strip()
    if w.get("type") not in (None, "word") or not t: continue
    if t.startswith("["): tag = True
    if tag:
        if t.endswith("]"): tag = False
        continue
    W.append({"w": t, "s": w["start"], "e": w["end"], "p": False})
def silences(x, thr=-38, mind=0.1, h=240):
    n = len(x) // h; q = 10 * np.log10((x[: n * h].reshape(n, h) ** 2).mean(1) + 1e-12) < thr
    d = np.flatnonzero(np.diff(np.concatenate([[0], q.astype(int), [0]])))
    return [(a * h / SR, b * h / SR) for a, b in zip(d[::2], d[1::2]) if (b - a) * h / SR >= mind]
S = silences(x)
# a word that follows a tag starts late in the transcript's own clock: snap starts to the end of the pause before it
for i in range(1, len(W)):
    for s, e in S:
        if W[i - 1]["s"] + 0.05 < (s + e) / 2 < W[i]["e"] - 0.05 and s < W[i]["s"] < e: W[i]["s"] = e - 0.01
        if W[i - 1]["s"] + 0.05 < s < W[i - 1]["e"] and abs(W[i]["s"] - e) < 0.25: W[i - 1]["e"] = s + 0.02
# display words (locked spelling) and paragraphs
lock = open(P + "script-locked.txt", encoding="utf8").read()
paras = [p.split() for p in re.split(r"\n\s*\n", lock.strip())]
REP = json.load(open("scripts/startup/display.json"))
for sp, dp in REP:
    A, D = sp.split(), dp.split()
    for i in range(len(W) - len(A) + 1):
        if [w["w"] for w in W[i:i + len(A)]] == A:
            s, e = W[i]["s"], W[i + len(A) - 1]["e"]; st = (e - s) / len(D)
            W[i:i + len(A)] = [{"w": d, "s": s + k * st, "e": s + (k + 1) * st, "p": False, "raw": 1} for k, d in enumerate(D)]; break
    else: raise SystemExit("rule not matched: " + sp)
norm = lambda s: re.sub(r"[।?!,.“”\"'…–]", "", s)
flat = [(w, j == 0) for p in paras for j, w in enumerate(p)]
k = 0; miss = []
for w, first in flat:
    if k < len(W) and norm(W[k]["w"]) == norm(w): W[k]["p"] = first; W[k]["w"] = w; k += 1
    else: miss.append((w, W[k]["w"] if k < len(W) else None)); k += 1
if miss or k != len(W): print("MISMATCH", miss[:12], k, len(W), len(flat))
PARA, SENT, COMMA, INNER = 0.17, 0.14, 0.10, 0.09
AFTER = {"खै?": 0.26, "पनि।": 0.24, "हुँदैन?”": 0.42, "होला?": 0.24, "सोधोस्,": 0.16, "छ?”": 0.3, "आओस्,": 0.42, "काम।”": 0.4}
pos, M, parts, t = 0.0, [], [], 0.0
a0 = max(0, S[0][1] - 0.02) if S[0][0] < 0.02 else 0.0; pos = a0
end = min(len(x) / SR, W[-1]["e"] + 0.06)
def add(p, q):
    global t
    s = x[int(p * SR): int(q * SR)].copy(); f = min(len(s) // 2, int(0.006 * SR))
    s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f); M.append((p, q, t)); parts.append(s); t += len(s) / SR
for s, e in S:
    if s <= a0 + 0.04 or e >= end - 0.02: continue
    mid = (s + e) / 2; c = [i for i in range(1, len(W)) if W[i - 1]["s"] < mid]
    if not c: continue
    i = min(c, key=lambda k: abs((W[k]["s"] + W[k - 1]["e"]) / 2 - mid)); nx, pv = W[i], W[i - 1]
    if not (pv["e"] - 0.35 < mid < nx["s"] + 0.3): continue
    tgt = AFTER.get(pv["w"]) if pv["w"] in AFTER else PARA if nx["p"] else SENT if pv["w"][-1] in "।?!”" else COMMA if pv["w"][-1] == "," else INNER
    if e - s <= tgt + 0.02: continue
    add(pos, s + tgt * 0.45); pos = e - tgt * 0.55
add(pos, end)
def m(u):
    for p, q, o in M:
        if u <= q: return o + max(0, u - p)
    return M[-1][2] + M[-1][1] - M[-1][0]
y = np.concatenate(parts)
out = [{"w": w["w"], "s": round(m(w["s"]) / TEMPO, 3), "e": round(m(w["e"]) / TEMPO, 3), "p": bool(w["p"])} for w in W]
os.makedirs(OUT, exist_ok=True); tmp = OUT + "/raw.f32"; y.astype(np.float32).tofile(tmp)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", tmp, "-af",
    (f"rubberband=tempo={TEMPO}:pitchq=quality:transients=smooth:formant=preserved:window=short," if TEMPO != 1 else "") +
    "highpass=f=70,equalizer=f=220:t=q:w=1:g=-1.5,equalizer=f=3400:t=q:w=1.2:g=1.8,acompressor=threshold=-24dB:ratio=2.4:attack=8:release=120:makeup=2,loudnorm=I=-16:TP=-2:LRA=7:linear=true,aresample=48000",
    "-c:a", "pcm_s16le", OUT + "/audio.wav"], check=True); os.remove(tmp)
for f in [OUT + "/words.json", "src/reels/startup/words.json"]:
    json.dump({"source": "take-a", "tempo": TEMPO, "words": out}, open(f, "w", encoding="utf8"), ensure_ascii=False, indent=0)
print("cut", round(len(x) / SR - len(y) / SR, 2), "s; final", round(len(y) / SR / TEMPO, 2), "s;", len(out), "words; last ends", out[-1]["e"])
