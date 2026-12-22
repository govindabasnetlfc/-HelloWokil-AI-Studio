#!/usr/bin/env python3
"""4G reel v2 voice edit: the opening film's nine lines (one take of the chosen voice, each in its own
space), then Viraj: "तपाईंलाई नि यस्तै Situation…" with paragraph 1 (take v2/ask), then take-a from
"अचम्म त के छ भने" on. The repeated "अलिकति भित्रको… Tower मै" paragraph is left out. Nothing is sped up;
long pauses are only shortened. python3 voice2.py [kamal|milan|solo]"""
import json, subprocess, sys
import numpy as np, wave
sys.argv = [sys.argv[0]] + sys.argv[1:]
import opening as O
SR = O.SR; V = "public/narration/internet-4g/"
voice = sys.argv[1] if len(sys.argv) > 1 else "kamal"
PARA, SENT, INNER = 0.72, 0.5, 0.25 # before a new paragraph, a new sentence, inside a sentence

def words(p):
    al = json.load(open(p)); W, cur, s0, e0, tag, nl = [], "", None, None, False, False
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
    return [w for w in W if w["w"].strip("…—")]

def silences(x, thr=-42, mind=0.16, h=240):
    n = len(x) // h; q = 10 * np.log10((x[: n * h].reshape(n, h) ** 2).mean(1) + 1e-12) < thr
    d = np.flatnonzero(np.diff(np.concatenate([[0], q.astype(int), [0]])))
    return [(a * h / SR, b * h / SR) for a, b in zip(d[::2], d[1::2]) if (b - a) * h / SR >= mind]

def edit(x, W, i0, i1):
    """words i0…i1 of a take, silences set to PARA before a new paragraph (longer if needed) or cut to INNER"""
    a = max(0, W[i0]["s"] - 0.05); b = min(len(x) / SR, W[i1]["e"] + 0.14)
    if i1 + 1 < len(W): b = min(b, W[i1 + 1]["s"] - 0.03)
    parts, pos, t, M = [], a, 0.0, []
    def add(p, q):
        nonlocal t
        s = x[int(p * SR): int(q * SR)].copy(); f = min(len(s) // 2, int(0.006 * SR))
        s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f); M.append((p, q, t)); parts.append(s); t += len(s) / SR
    for s, e in silences(x):
        if s <= a + 0.02 or e >= b - 0.02: continue
        nxt = next((w for w in W if w["s"] >= s - 0.12 and w["e"] > e), None)
        prev = next((w for w in reversed(W) if nxt and w["s"] < nxt["s"]), None)
        tgt = PARA if nxt and nxt["p"] else SENT if prev and prev["w"][-1] in "।?!" else min(e - s, INNER)
        if abs(e - s - tgt) < 0.03: continue
        k = min(tgt, e - s) / 2; add(pos, s + k); pos = e - k
        gap = tgt - 2 * k
        if gap > 0: parts.append(np.zeros(int(gap * SR))); t += int(gap * SR) / SR
    add(pos, b)
    def m(u):
        for p, q, o in M:
            if u <= q: return o + max(0, u - p)
        return M[-1][2] + M[-1][1] - M[-1][0]
    return np.concatenate(parts), [{**w, "s": m(w["s"]), "e": m(w["e"])} for w in W[i0: i1 + 1]]

if __name__ == "__main__":
    d = O.N + voice; T, seg = O.build(d); L = O.lines(d); WC = words(d + "/alignment.json")
    ask, WA = O.norm(O.load(O.N + "ask/audio.mp3")), words(O.N + "ask/alignment.json")
    nar, WN = O.norm(O.load(V + "take-a/audio.mp3")), words(V + "take-a/alignment.json")
    k0 = next(i for i, w in enumerate(WN) if w["w"] == "अचम्म")
    out, tracks = [], []
    for i, ((t0, t1), s) in enumerate(zip(T, seg)):
        tracks.append((t0, s)); a0 = max(0, L[i][0] - 0.04)
        for w in WC:
            if L[i][0] - 0.01 <= w["s"] <= L[i][1]: out.append({"w": w["w"], "s": w["s"] - a0 + t0, "e": w["e"] - a0 + t0, "c": 1, "p": w["p"]})
    t = T[-1][1] + O.GAPS[9]
    x1, W1 = edit(ask, WA, 0, len(WA) - 1); tracks.append((t, x1)); N1 = [{**w, "s": w["s"] + t, "e": w["e"] + t, "c": 0} for w in W1]
    t += len(x1) / SR + PARA - 0.19
    x2, W2 = edit(nar, WN, k0, len(WN) - 1); tracks.append((t, x2)); N1 += [{**w, "s": w["s"] + t, "e": w["e"] + t, "c": 0} for w in W2]
    N1[0]["p"] = True
    for sp, dp in json.load(open("scripts/internet-4g/display.json")):
        S, D = sp.split(), dp.split(); hits = 0; i = 0
        while i <= len(N1) - len(S):
            if [w["w"] for w in N1[i:i + len(S)]] == S:
                s, e, p = N1[i]["s"], N1[i + len(S) - 1]["e"], N1[i]["p"]; st = (e - s) / len(D)
                N1[i:i + len(S)] = [{"w": q, "s": s + j * st, "e": s + (j + 1) * st, "c": 0, "p": p and j == 0} for j, q in enumerate(D)]
                hits += 1; i += len(D)
            else: i += 1
        if not hits: print("not in this version:", sp)
    out += N1; end = out[-1]["e"]
    y = np.zeros(int((end + 0.5) * SR) + 4 * SR)
    for t0, s in tracks: k = int(t0 * SR); y[k: k + len(s)] += s
    y = y[: int((end + 0.5) * SR)]; y *= min(1, 0.89 / np.abs(y).max())
    with wave.open(V + "final/audio.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype("<i2").tobytes())
    for w in out: w["s"] = round(w["s"], 3); w["e"] = round(w["e"], 3); w["p"] = bool(w["p"])
    json.dump({"words": out}, open("src/reels/internet-4g/words.json", "w"), ensure_ascii=False, indent=0)
    print(voice, "ask %.2f, ends %.2f" % (T[-1][1] + O.GAPS[9], end))
