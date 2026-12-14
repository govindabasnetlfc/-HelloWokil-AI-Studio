# Music bed for the Home Minister explainer (synthesized here, no samples, no licence needed), after
# scripts/safe-nepal/music-bed.py. Sections follow the narration (words.json):
#   hook: a low D-minor pad with a quiet, dry pluck pulse (investigative, a little sarcastic)
#   news: the pad alone with soft low "documentary" thumps
#   flood: sparse, sensitive A-minor pad
#   PM question: silence before and after the rhetorical question
#   women: a barely-there low drone, then nothing for "अब तपाईंलाई चाहिँ कहाँ थुन्ने?"
#   law: clean C – G pad
#   process: C – G – Am – F with a light pluck (lawful, confident)
#   hope → end: soft piano-like arpeggios over a warm pad, resolving under the logo.
# Ducked −10 dB under every spoken word. Usage:
#   python3 scripts/home-minister/music-bed.py src/reels/home-minister/words.json public/reels/home-minister/audio/bed.wav <totalFrames>
import json, re, sys, wave
import numpy as np
words, out, total = sys.argv[1], sys.argv[2], int(sys.argv[3])
SR, FPS = 48000, 30
W = json.load(open(words))["words"]
T = total / FPS
N = int(T * SR)
t = np.arange(N) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
norm = lambda s: re.sub(r"[।?!,.…“”]", "", s).strip()

def at(phrase, nth=1):
    toks = [norm(x) for x in phrase.split()]
    seen = 0
    for i in range(len(W) - len(toks) + 1):
        if all(norm(W[i + k]["w"]) == toks[k] for k in range(len(toks))):
            seen += 1
            if seen == nth: return W[i]["s"]
    raise SystemExit("not found: " + phrase)

def pad(notes, a, b, gain=1.0, bright=0.25):
    y = np.zeros(N); i0, i1 = int(a * SR), min(N, int(b * SR))
    if i1 <= i0: return y
    tt = t[i0:i1] - a; L = b - a
    env = np.clip(np.minimum(1, tt / 1.2) * np.minimum(1, (L - tt) / 1.2), 0, 1) ** 1.5
    for k, m in enumerate(notes):
        f = hz(m); s = 0
        for d in (-0.12, 0.0, 0.13):
            ph = 2 * np.pi * f * (1 + d / 100) * tt + k
            s = s + np.sin(ph) + bright * 0.35 * np.sin(2 * ph) + bright * 0.12 * np.sin(3 * ph)
        y[i0:i1] += s / 3 * env * (0.9 if m < 52 else 0.55)
    return y * gain

def pluck(m, a, gain=1.0, decay=3.2, length=1.6):
    y = np.zeros(N); i0 = int(a * SR); i1 = min(N, i0 + int(length * SR))
    if i0 >= N: return y
    tt = t[i0:i1] - a; f = hz(m)
    env = np.exp(-tt * decay) * np.minimum(1, tt / 0.004)
    y[i0:i1] = (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(4 * np.pi * f * tt) * np.exp(-tt * 6)) * env * gain
    return y

def piano(m, a, gain=1.0):
    y = np.zeros(N); i0 = int(a * SR); i1 = min(N, i0 + int(3.0 * SR))
    if i0 >= N: return y
    tt = t[i0:i1] - a; f = hz(m)
    env = np.exp(-tt * 1.6) * np.minimum(1, tt / 0.003)
    s = np.sin(2 * np.pi * f * tt) + 0.42 * np.sin(4 * np.pi * f * tt) * np.exp(-tt * 2.5) + 0.18 * np.sin(6 * np.pi * f * tt) * np.exp(-tt * 4) + 0.06 * np.sin(2 * np.pi * f * 1.002 * tt)
    y[i0:i1] = s * env * gain
    return y

def thump(a, gain=1.0):
    y = np.zeros(N); i0 = int(a * SR); i1 = min(N, i0 + int(0.5 * SR))
    tt = t[i0:i1] - a
    y[i0:i1] = np.sin(2 * np.pi * (70 * tt - 40 * tt * tt)) * np.exp(-tt * 9) * gain
    return y

HAPPENED, FLOOD, PM, WOMEN = at("वीर अस्पतालको") - 0.2, at("अब यही logic") - 0.1, at("त्यसो भए के") - 0.2, at("२५ नोभेम्बरदेखि") - 0.3
QUEST, LAW, PROC, HOPE = at("अब तपाईंलाई") - 0.2, at("संविधानको धारा") - 0.2, at("काम गरेन") - 0.1, at("हामीले कति") - 0.2
SYST, CLIMAX, VEND = at("सस्तो publicity") - 0.1, at("हामीले सत्ता") - 0.2, W[-1]["e"]
END = VEND + 1.2
y = np.zeros(N)
# hook
y += pad([38, 45, 50, 53], 0.0, HAPPENED + 0.8, 0.55, 0.15)
for j in range(int(HAPPENED / 0.5)):
    y += pluck(62 if j % 4 else 57, 0.25 + j * 0.5, 0.06, decay=9, length=0.4)
# news
y += pad([38, 45, 50, 53], HAPPENED, FLOOD + 0.6, 0.5, 0.12)
for j in range(int((FLOOD - HAPPENED) / 0.75)):
    y += thump(HAPPENED + 0.3 + j * 0.75, 0.35)
# flood (sensitive), ends before the PM question
y += pad([45, 52, 57, 60], FLOOD, PM + 0.3, 0.45, 0.1)
# PM: silence. women: low drone, then silence for the question
y += pad([33, 40], WOMEN + 0.2, QUEST + 0.2, 0.35, 0.03)
# law: clean C – G
y += pad([48, 55, 60, 64], LAW, LAW + (PROC - LAW) / 2 + 0.6, 0.45, 0.2)
y += pad([43, 50, 59, 62], LAW + (PROC - LAW) / 2, PROC + 0.6, 0.45, 0.2)
# process: C – G – Am – F, light pluck
CH = [[48, 55, 60, 64], [43, 50, 59, 62], [45, 52, 57, 60], [41, 48, 57, 60]]
ARP = [[72, 67, 64, 67], [71, 67, 62, 67], [69, 64, 60, 64], [69, 65, 60, 65]]
dur = (HOPE - PROC) / 4
for k in range(4):
    y += pad(CH[k], PROC + k * dur, PROC + (k + 1) * dur + 0.4, 0.42, 0.25)
    for j in range(4):
        y += pluck(ARP[k][j], PROC + k * dur + j * dur / 4, 0.08)
# hope → climax: piano arpeggios over a warm pad (F – C – Am – G … F – C)
PCH = [[53, 57, 60, 65], [48, 52, 55, 60], [45, 48, 52, 57], [43, 47, 50, 55]]
x, k = HOPE, 0
while x < END:
    ch = PCH[k % 4]
    y += pad([n - 12 for n in ch[:2]] + ch[2:], x, min(T, x + 4.4), 0.32, 0.2)
    for j in range(8):
        tj = x + j * 0.5
        if tj < END - 0.4: y += piano(ch[j % 4] + 12, tj, 0.11)
    x += 4.0; k += 1
# resolution under the logo: C major, a slow rolled chord
y += pad([48, 55, 60, 64, 67], END - 0.4, T, 0.4, 0.2)
for j, m in enumerate([60, 64, 67, 72]):
    y += piano(m, END + 0.1 + j * 0.18, 0.14)

# duck under the voice
duck = np.ones(N)
for w in W:
    i0, i1 = int((w["s"] - 0.08) * SR), int((w["e"] + 0.12) * SR)
    duck[max(0, i0):min(N, i1)] = 10 ** (-10 / 20)
k = int(0.25 * SR)
duck = np.convolve(duck, np.ones(k) / k, mode="same")
y *= duck
# one-pole low-pass for softness (vectorised via lfilter-like recursion in blocks)
alpha = np.exp(-2 * np.pi * 3400 / SR)
z = np.empty_like(y); acc = 0.0
for i in range(N):
    acc = (1 - alpha) * y[i] + alpha * acc
    z[i] = acc
y = z / (np.max(np.abs(z)) + 1e-9) * 0.5
st = np.stack([y, y * 0.98 + np.roll(y, 240) * 0.02], axis=1)
with wave.open(out, "wb") as wf:
    wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes((st * 32767).astype(np.int16).tobytes())
print("ok", out, round(T, 2), "s")
