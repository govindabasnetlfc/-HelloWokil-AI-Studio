#!/usr/bin/env python3
"""Startup reel voice edit. take-a = the full Viraj take (one generation, no splices of different takes).
v2 (the owner: v1 was too fast and clipped, wants more feel): the take keeps its own speed and its breaths;
only over-long pauses are trimmed, and two paragraphs the take read slower are brought to the pace of the rest (PACE), with the pitch kept.
python3 scripts/startup/voice.py [tempo] -> take-final/audio.wav + words.json + src/reels/startup/words.json"""
import json, subprocess, os, sys, re
import numpy as np
SR = 48000; P = "public/narration/startup/"; TEMPO = float(sys.argv[1]) if len(sys.argv) > 1 else 1.0
OUT = P + "take-final"
b = subprocess.run(["ffmpeg", "-v", "error", "-i", P + "take-a/audio.mp3", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
x = np.frombuffer(b, np.float32).copy()
# words: drop the [direction] tags, mark paragraph starts from the locked script
raw = json.load(open(P + "take-a/words-raw.json"))["words"]; W, tag, after = [], False, False
for w in raw:
    t = w["text"].strip()
    if w.get("type") not in (None, "word") or not t: continue
    if t.startswith("["): tag = True
    if tag:
        if t.endswith("]"): tag = False; after = True
        continue
    W.append({"w": t, "s": w["start"], "e": w["end"], "p": False, "tag": len(W) > 0 and after}); after = False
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
# the transcript hides the pause inside the tag: a word after a tag or a full stop really starts where that pause ends (up to 0.3 s
# earlier). Without this, a cut "between" the two words lands inside the second one ("Trai…ning").
for i in range(1, len(W)):
    if not (W[i].get("tag") or W[i - 1]["w"][-1] in "।?!,”"): continue
    q = [(s, e) for s, e in S if W[i - 1]["s"] + 0.05 < s and W[i - 1]["e"] - 0.35 < e <= W[i]["s"] + 0.02]
    if q: s, e = q[-1]; W[i]["s"] = e - 0.01; W[i - 1]["e"] = min(W[i - 1]["e"], s + 0.02)
# three joins the rule above can't see, read off the waveform: the pause (from, to) before this word, and the start of the word before it
for w, (s0, e0, ps) in {"अरे,": (17.57, 17.835, 17.45), "त्रिभुवन": (65.91, 66.13, 65.72), "जवाफ": (118.52, 118.835, 118.40)}.items():
    i = next(i for i, v in enumerate(W) if v["w"].startswith(w)); W[i]["s"] = e0; W[i - 1]["e"] = s0; W[i - 1]["s"] = min(W[i - 1]["s"], ps); W[i - 2]["e"] = min(W[i - 2]["e"], W[i - 1]["s"])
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
PARA, SENT, COMMA, INNER = 0.42, 0.32, 0.2, 0.15
AFTER = {"आएको!": 0.45, "पाइँदैन।": 0.45, "खै?": 0.45, "पनि।": 0.45, "हुँदैन?”": 0.5, "सोधोस्,": 0.24, "छ?”": 0.42, "आओस्,": 0.34, "काम।”": 0.5}
BREATH = {"अरे,": 0.26, "देशमै": 0.5}  # the shortest pause before these paragraphs (0.42 s elsewhere)
PACE = {"यस्तो": 1.06, "जवाफ": 1.06}  # by the first word of the paragraph: these two were read slower than the rest of the take; now one flow (v2 slowed the whole ending 3-7% and the owner heard it drag)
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
T0 = [{"w": w["w"], "s": m(w["s"]), "e": m(w["e"]), "p": bool(w["p"])} for w in W]
# paragraphs, cut in the middle of the pauses between them, each at its own tempo
P0 = [i for i, w in enumerate(T0) if w["p"]]; P0[0] = 0
cuts = [0.0] + [(T0[i - 1]["e"] + T0[i]["s"]) / 2 for i in P0[1:]] + [len(y) / SR]
for i, u in zip(P0[1:], cuts[1:]):
    lv = 10 * np.log10((y[int((u - 0.01) * SR): int((u + 0.01) * SR)] ** 2).mean() + 1e-12)
    if lv > -50: raise SystemExit(f"the cut before {T0[i]['w']} is inside speech ({lv:.0f} dB)")
out, chunks, t, FADE = [], [], 0.0, []
for k, i in enumerate(P0):
    v = PACE.get(T0[i]["w"], 1.0) * TEMPO; c = y[int(cuts[k] * SR): int(cuts[k + 1] * SR)].astype(np.float32); n = int(len(c) / v)
    if abs(v - 1) > 1e-3:
        r = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", f"rubberband=tempo={v}:pitchq=quality:transients=smooth:formant=preserved:window=short", "-f", "f32le", "-"], input=c.tobytes(), capture_output=True, check=True).stdout
        c = np.frombuffer(r, np.float32).copy()[:n]; c = np.pad(c, (0, n - len(c)))
    c = c.copy()
    if FADE: k0 = FADE.pop(); c[:k0] *= np.linspace(0, 1, k0, dtype=np.float32)
    for w in T0[i: P0[k + 1] if k + 1 < len(P0) else len(T0)]:
        out.append({"w": w["w"], "s": round(t + (w["s"] - cuts[k]) / v, 3), "e": round(t + (w["e"] - cuts[k]) / v, 3), "p": w["p"]})
    chunks.append(c); t += len(c) / SR
    # a breath where two paragraphs run into each other: a short silence (the music bed plays under it)
    if k + 1 < len(P0):
        h = 240; e = 10 * np.log10((np.concatenate([c[-SR:], y[int(cuts[k + 1] * SR): int(cuts[k + 1] * SR) + SR]])[: 400 * h].reshape(-1, h) ** 2).mean(1) + 1e-12) < -38
        a = b = len(c[-SR:]) // h
        while a > 0 and e[a - 1]: a -= 1
        while b < len(e) and e[b]: b += 1
        gap, want = (b - a) * h / SR, BREATH.get(T0[P0[k + 1]]["w"], 0.42)
        if gap < want:
            n1 = int(0.035 * SR); n2 = int(0.006 * SR); c[-n1:] *= np.linspace(1, 0, n1, dtype=np.float32) ** 1.5; FADE.append(n2)  # let the last sound die away, never chop it
            z = np.zeros(int((want - gap) * SR), np.float32); chunks.append(z); t += len(z) / SR; print("breath before", T0[P0[k + 1]]["w"], round(gap, 2), "->", want)
y = np.concatenate(chunks)
os.makedirs(OUT, exist_ok=True); tmp = OUT + "/raw.f32"; y.astype(np.float32).tofile(tmp)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", tmp, "-af",
    "highpass=f=70,equalizer=f=220:t=q:w=1:g=-1.5,equalizer=f=3400:t=q:w=1.2:g=1.8,acompressor=threshold=-20dB:ratio=1.7:attack=12:release=160:makeup=1.5,loudnorm=I=-16:TP=-2:LRA=11:linear=true,aresample=48000",
    "-c:a", "pcm_s16le", OUT + "/audio.wav"], check=True); os.remove(tmp)
for f in [OUT + "/words.json", "src/reels/startup/words.json"]:
    json.dump({"source": "take-a", "tempo": TEMPO, "words": out}, open(f, "w", encoding="utf8"), ensure_ascii=False, indent=0)
print("cut", round(len(x) / SR - len(y) / SR, 2), "s; final", round(len(y) / SR, 2), "s;", len(out), "words; last ends", out[-1]["e"])
