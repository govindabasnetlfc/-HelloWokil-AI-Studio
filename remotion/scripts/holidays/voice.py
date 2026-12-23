#!/usr/bin/env python3
"""Holiday reel voice edit, v2 (the owner's script change of 23 Dec 2026).
take-a = the first Viraj take, take-b = the added and changed paragraphs (same voice, settings and seed).
Order: A up to "…घुमघाम पनि गर्नुपर्‍यो।" · B "अनि हरेक धर्म… हो।" · A "विश्वका … रोकिन्न।" · B "त्यसैले सरकार … घटाउने?"
Joins sit only at paragraph pauses; take-b is matched to take-a in level and tone. Silences are shortened.
TEMPO (default 1) = pitch-preserving tempo of the whole mix, for the under-90-s version.
python3 scripts/holidays/voice.py [tempo] -> take-final/audio.wav + words.json + src/reels/holidays/words.json"""
import json, subprocess, os, sys
import numpy as np
SR = 48000; P = "public/narration/holidays/"; TEMPO = float(sys.argv[1]) if len(sys.argv) > 1 else 1.0
OUT = P + (sys.argv[2] if len(sys.argv) > 2 else "take-final")
def load(p):
    b = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(b, np.float32).copy()
def words(p):
    al = json.load(open(p)); W, cur, s0, e0, tag, nl = [], "", None, None, False, True
    for c, s, e in zip(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]):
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
def silences(x, thr=-38, mind=0.1, h=240):
    n = len(x) // h; q = 10 * np.log10((x[: n * h].reshape(n, h) ** 2).mean(1) + 1e-12) < thr
    d = np.flatnonzero(np.diff(np.concatenate([[0], q.astype(int), [0]])))
    return [(a * h / SR, b * h / SR) for a, b in zip(d[::2], d[1::2]) if (b - a) * h / SR >= mind]
def spectrum(x):
    n = 4096; fr = x[: len(x) // n * n].reshape(-1, n) * np.hanning(n); e = (fr ** 2).mean(1)
    return np.sqrt((np.abs(np.fft.rfft(fr[e > np.percentile(e, 45)])) ** 2).mean(0))
def match(b, a):  # gentle tone + level match of take-b to take-a (±3 dB, third-octave smooth)
    A, B = spectrum(a), spectrum(b); fq = np.fft.rfftfreq(4096, 1 / SR); g = np.ones_like(fq)
    for i, f0 in enumerate(fq):
        if f0 < 80 or f0 > 12000: continue
        m = (fq >= f0 / 1.19) & (fq <= f0 * 1.19); g[i] = np.sqrt((A[m] ** 2).mean() / (B[m] ** 2).mean())
    lv = np.median(g[(fq > 200) & (fq < 4000)]); g = lv * np.clip(g / lv, 0.71, 1.41); g[fq < 80] = lv; g[fq > 12000] = lv
    ir = np.fft.fftshift(np.fft.irfft(g)) * np.hanning(4096); return np.convolve(b, ir, "same").astype(np.float32), 20 * np.log10(lv)
PARA, SENT, INNER = 0.15, 0.13, 0.08
SPECIAL = {"तर|1": 0.28, "हुन|1": 0.32, "अब|1": 0.18, "त्यसैले|1": 0.18, "तपाईंलाई|1": 0.18}
xa, Wa = load(P + "take-a/audio.mp3"), words(P + "take-a/alignment.json")
xb, Wb = load(P + "take-b/audio.mp3"), words(P + "take-b/alignment.json")
xb, lv = match(xb, xa)
ix = lambda W, w: next(i for i, x in enumerate(W) if x["w"] == w)
i1, i2, j1 = ix(Wa, "विश्वका"), ix(Wa, "त्यसैले"), ix(Wb, "त्यसैले")
SEG = [(xa, Wa, 0, i1), (xb, Wb, 0, j1), (xa, Wa, i1, i2), (xb, Wb, j1, len(Wb))]
parts, W, t, seen, log = [], [], 0.0, {}, []
for sn, (x, WW, i0, i9) in enumerate(SEG):
    S = silences(x); V = WW[i0:i9]
    # segment edges: the longest silence around each join, so a join never touches a word
    def gap(k):  # silence between WW[k-1] and WW[k]
        lo, hi = WW[k - 1]["s"] + 0.05, WW[k]["s"] + 0.25
        c = [(e - s, s, e) for s, e in S if lo < (s + e) / 2 < hi]
        return max(c)[1:]
    a = max(0, (gap(i0)[1] if i0 else V[0]["s"]) - 0.03); b = gap(i9)[0] + 0.05 if i9 < len(WW) else min(len(x) / SR, V[-1]["e"] + 0.1)
    if sn: parts.append(np.zeros(int((PARA - 0.03 if V[0]["w"] != "त्यसैले" else 0.16) * SR), np.float32)); t += len(parts[-1]) / SR
    pos, M = a, []
    def add(p, q):
        global t
        s = x[int(p * SR): int(q * SR)].copy(); f = min(len(s) // 2, int(0.006 * SR))
        s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f); M.append((p, q, t)); parts.append(s); t += len(s) / SR
    for s, e in S:
        if s <= a + 0.04 or e >= b - 0.02: continue
        mid = (s + e) / 2; c = [k for k in range(1, len(V)) if V[k - 1]["s"] < mid]
        if not c: continue
        i = min(c, key=lambda k: abs((V[k]["s"] + V[k - 1]["e"]) / 2 - mid)); nx, pv = V[i], V[i - 1]
        if not (pv["e"] - 0.35 < mid < nx["s"] + 0.3): continue
        if nx["p"]:
            tgt = PARA; k = nx["w"]
            if k + "|1" in SPECIAL and not seen.get(k): tgt = SPECIAL[k + "|1"]; seen[k] = 1
        elif pv["w"][-1] in "।?!": tgt = SENT
        elif pv["w"][-1] == ",": tgt = 0.09
        else: tgt = INNER
        if e - s <= tgt + 0.02: continue
        add(pos, s + tgt * 0.45); pos = e - tgt * 0.55; log.append((pv["w"], nx["w"], round(e - s, 2), tgt))
    add(pos, b)
    def m(u):
        for p, q, o in M:
            if u <= q: return o + max(0, u - p)
        return M[-1][2] + M[-1][1] - M[-1][0]
    W += [{**w, "s": m(w["s"]), "e": m(w["e"])} for w in V]
y = np.concatenate(parts)
for sp, dp in json.load(open("scripts/holidays/display.json")):
    S, D = sp.split(), dp.split(); hit = False
    for i in range(len(W) - len(S) + 1):
        if [w["w"] for w in W[i:i + len(S)]] == S and not W[i].get("d"):
            s, e, p = W[i]["s"], W[i + len(S) - 1]["e"], W[i]["p"]; st = (e - s) / len(D)
            W[i:i + len(S)] = [{"w": d, "s": s + k * st, "e": s + (k + 1) * st, "p": p and k == 0, "d": 1} for k, d in enumerate(D)]; hit = True; break
    if not hit: raise SystemExit("rule not matched: " + sp)
out = [{"w": w["w"], "s": round(w["s"] / TEMPO, 3), "e": round(w["e"] / TEMPO, 3), "p": bool(w["p"])} for w in W]
os.makedirs(OUT, exist_ok=True)
raw = "/tmp/hol-voice.f32"; y.astype(np.float32).tofile(raw)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", raw, "-af",
    (f"rubberband=tempo={TEMPO}:pitchq=quality:transients=smooth:formant=preserved:window=short," if TEMPO != 1 else "") +
    "highpass=f=70,equalizer=f=220:t=q:w=1:g=-1.5,equalizer=f=3400:t=q:w=1.2:g=1.8,acompressor=threshold=-24dB:ratio=2.4:attack=8:release=120:makeup=2,loudnorm=I=-16:TP=-2:LRA=7:linear=true,aresample=48000",
    "-c:a", "pcm_s16le", OUT + "/audio.wav"], check=True); os.remove(raw)
fs = [OUT + "/words.json"] + (["src/reels/holidays/words.json"] if OUT.endswith("take-final") else [])
for f in fs: json.dump({"source": "take-a + take-b", "tempo": TEMPO, "words": out}, open(f, "w", encoding="utf8"), ensure_ascii=False, indent=0)
if "-v" in sys.argv: print(*log, sep="\n")
print("level match", round(lv, 1), "dB;", round(len(y) / SR / TEMPO, 2), "s;", len(out), "words; last word ends", out[-1]["e"])
