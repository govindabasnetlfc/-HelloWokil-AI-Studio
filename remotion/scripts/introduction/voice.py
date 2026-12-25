"""Introduction v2: the approved take, under two minutes. Speech is never stretched, moved in pitch or re-recorded:
only the pauses change length. Two parts are left out so that every feature gets room: the closing
summary paragraph (12) and, in paragraph 2, everything before the name ("यिनै कामहरूलाई … गरेका छौँ").
Then the bridge line before "आज" (bridge.flac: same voice and settings, a separate short take) goes into the pause
after "Platform।", and the longer pauses after it give back its length, so the video stays under two minutes.
The pictures keep the times they were drawn with; src/intro/warp.json tells which drawn moment belongs to which
moment of the finished video (theme.ts, sound.py and captions.py read it).
    python3 scripts/introduction/voice.py     (from remotion/) -> voice.flac, src/intro/words.json, src/intro/warp.json"""
import json, subprocess, sys
import numpy as np
SR = 48000; D = "scripts/introduction/"; V0 = 0.25; DROP = {12}; K = .06
a = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", D + "take1.flac", "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True, check=True).stdout, np.int16).astype(float) / 32768
W = json.load(open(D + "take1-words.json"))
# wanted length of the pause before a word (seconds); every other pause keeps .10 s + K of the rest
WANT = [(1, "नजिर", .35), (2, "हेलोवकिल,", .55), (2, "नेपाली", .2), (3, "आज,", .8), (3, "दैनिक", .3), (3, "महत्वपूर्ण", .2), (4, "नीति", .9), (4, "नेपाली", .25), (4, "जटिल", .9), (4, "र", .6), (5, "मुद्दा,", 1.0), (5, "Client", .2), (5, "Client", .8), (5, "कागजात,", .75), (5, "पेशी,", .85), (5, "र", .3), (6, "मस्यौदा,", 1.4), (6, "आवश्यक", .22), (6, "प्रारम्भिक", .2), (6, "र", .9),
        (7, "कम्पनी", .95), (7, "आवश्यक", .22), (7, "प्रबन्धपत्र", .25), (8, "नजिर", 1.3), (8, "निर्णय", .9), (8, "सम्बन्धित", .5), (8, "र", .75), (9, "कानून।", 1.9), (9, "ऐन,", .3), (9, "र", .5), (10, "नोट्स।", 1.0), (10, "मुद्दाका", .22), (11, "उपकरण।", 1.0), (11, "दैनिक", .22), (11, "एउटै", .25), (13, "अब", 1.5), (13, "वा", .25), (13, "हेलोवकिलको", .2), (14, "हेलोवकिल।", .5)]
h = 240; rms = np.array([np.sqrt((a[i:i + h] ** 2).mean()) for i in range(0, len(a) - h, h)]); q = 20 * np.log10(rms + 1e-9) < -42
P = []; i = 0
while i < len(q):  # the take's own pauses
    j = i
    while j < len(q) and q[j]: j += 1
    if (j - i) * h / SR >= .10: P.append([i * h / SR, j * h / SR])
    i = max(j, i + 1)
want = {}; pos = 0
for p, w, g in WANT:
    n = next(n for n in range(pos, len(W)) if W[n][3] == p and W[n][0] == w); pos = n + 1; t = W[n][1]
    k = min(range(len(P)), key=lambda k: 0 if P[k][0] - .06 <= t <= P[k][1] + .12 else min(abs(P[k][0] - t), abs(P[k][1] - t))); c = P[k]
    if not c[0] - .12 <= t <= c[1] + .2: print("no pause near", p, w, t, c); continue
    want[k] = g
W2 = [x for x in W if x[3] == 2]; k2 = next(i for i, x in enumerate(W2) if x[0] == "हेलोवकिल,"); GONE = {id(x) for x in W2[:k2]} | {id(x) for x in W if x[3] in DROP}
dropped = [(W2[0][1], W2[k2 - 1][2])] + [(min(x[1] for x in W if x[3] == p), max(x[2] for x in W if x[3] == p)) for p in DROP]
def pause(t): return min(range(len(P)), key=lambda k: abs((P[k][0] + P[k][1]) / 2 - t))
skip = [(pause(s), pause(e)) for s, e in dropped]
f = int(.010 * SR); out = [np.zeros(int(V0 * SR))]; mp = []; t = V0; first = P[0][1] if P[0][0] < .05 else 0.0; cur = first; END = 125.05
def put(s, e):
    global t
    x = a[int(s * SR):int(e * SR)].copy(); n = min(f, len(x) // 2); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n); mp.append((s, e, t)); out.append(x); t += len(x) / SR
k = 1 if first else 0
while k < len(P):
    s, e = P[k]; hit = next((z for z in skip if z[0] == k), None)
    if s < cur: k += 1; continue
    if e >= END - .1: break
    nxt = k
    if hit: nxt = hit[1]; e = P[nxt][1]
    keep = want.get(nxt, min(P[k][1] - s, .10 + max(0, P[k][1] - s - .10) * K)); tail = min(.06, keep * .4); lead = min(.05, keep * .3)
    put(cur, s + tail); gap = max(0, keep - tail - lead); out.append(np.zeros(int(gap * SR))); t += int(gap * SR) / SR; cur = e - lead; k = nxt + 1
put(cur, END)
def T(x):
    for s, e, st in mp:
        if x <= e: return st + max(0, x - s)
    return mp[-1][2] + x - mp[-1][0]
new = [[x[0], round(T(x[1]), 3), round(T(x[2]), 3), x[3]] for x in W if id(x) not in GONE]
v = np.concatenate(out)

# ---- the bridge
TOTAL, TAIL, OLD_END = 119.8, .25, 119.6   # finished length; seconds taken off the closing logo; length without the bridge
B0, S0, S1, B1 = 5.12, 5.217, 9.97, 10.25  # in bridge.flac: cut, first sound, last sound, cut
BEFORE, AFTER = .40, .66                   # pauses around the line
HOLD = 17.19                               # the pictures wait here (nine tiles, just before the app window comes)
KEEP = [(35.0, 35.7), (61.5, 62.6)]        # pauses with a document on screen stay as long as they were
b = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", D + "bridge.flac", "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True, check=True).stdout, np.int16).astype(float) / 32768
b = b[int(B0 * SR):int(B1 * SR)] * 10 ** (-.5 / 20); n = int(.012 * SR); b[:n] *= np.linspace(0, 1, n); n = int(.09 * SR); b[-n:] *= np.linspace(1, 0, n) ** 2
BW = [("आउनुहोस्,", 5.24, 5.79), ("हेलोवकिल", 6.16, 6.64), ("मार्फत", 6.68, 7.04), ("तपाईंले", 7.12, 7.55), ("के–के", 7.68, 7.92), ("गर्न", 7.96, 8.16), ("सक्नुहुन्छ,", 8.24, 8.85), ("छोटकरीमा", 9.08, 9.6), ("बुझौँ।", 9.64, 9.97)]
w = 480; e = np.array([np.sqrt((v[i:i + w] ** 2).mean()) for i in range(0, len(v) - w, w)]); on = np.where(e > e.max() * .04)[0]; runs = np.split(on, np.where(np.diff(on) > 14)[0] + 1)
gaps = [((x[-1] + 1) / 100, y[0] / 100) for x, y in zip(runs, runs[1:])]
here = min(gaps, key=lambda g: abs(g[1] - next(x for x in new if x[0] == "आज,")[1])); start = here[0] + BEFORE; shift = start + S1 - S0 + AFTER - here[1]
long = [g for g in gaps if g[0] > here[1] and g[1] - g[0] >= .5 and not any(a <= g[0] and g[1] <= z for a, z in KEEP)]
share = (OLD_END - TAIL + shift - TOTAL) / sum(g[1] - g[0] - .35 for g in long); assert 0 < share < .45, share
knots = [[0, 0], [HOLD, HOLD], [HOLD + shift, HOLD]]; off = shift; m5 = int(.005 * SR); final = np.zeros(int(TOTAL * SR))
def lay(x, at): x = x.copy(); x[:m5] *= np.linspace(0, 1, m5); x[-m5:] *= np.linspace(1, 0, m5); i = int(at * SR); x = x[:len(final) - i]; final[i:i + len(x)] += x
lay(v[:int((here[0] + .03) * SR)], 0); lay(b, start - (S0 - B0)); cur = here[1] - .05
for g in long:
    c = (g[1] - g[0] - .35) * share; m = (g[0] + g[1]) / 2; lay(v[int(cur * SR):int((m - c / 2) * SR)], cur + off); cur = m + c / 2
    knots.append([g[0] + off, g[0]]); off -= c; knots.append([g[1] + off, g[1]])
lay(v[int(cur * SR):], cur + off); knots.append([OLD_END + off, OLD_END])
T2 = lambda x: float(np.interp(x, [k[1] for k in knots[2:]], [k[0] for k in knots[2:]]))
i = next(k for k, x in enumerate(new) if x[0] == "आज,")
new = new[:i] + [[a, round(p + start - S0, 3), round(q + start - S0, 3), 2.5] for a, p, q in BW] + [[x[0], round(T2(x[1]), 3), round(T2(x[2]), 3), x[3]] for x in new[i:]]
json.dump({"duration": TOTAL, "bridge": [round(start, 3), round(start + S1 - S0, 3)], "knots": [[round(a, 4), round(z, 4)] for a, z in knots]}, open("src/intro/warp.json", "w"))
print("pause share", round(share, 3), "bridge", round(start, 2), round(start + S1 - S0, 2), "moved by", round(shift, 2), "closing now", round(T2(114.29), 2), "pauses", [(round(g[1] - g[0], 2), round((g[1] - g[0]) - (g[1] - g[0] - .35) * share, 2)) for g in long])

subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "flac", D + "voice.flac"], input=(np.clip(final, -1, 1) * 32767).astype(np.int16).tobytes(), check=True)
json.dump(new, open("src/intro/words.json", "w"), ensure_ascii=False)
print("length", round(len(final) / SR, 2), "last word ends", new[-1][2]); g = None
for w, s, e, p in new:
    if p != g: print(f"\n#{p}", end=" "); g = p
    print(f"{w}({s:.2f})", end=" ")
