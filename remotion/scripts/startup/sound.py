# Music bed and synthesized effects for the startup reel (no samples, no memes). It ducks under every word.
# Usage (from remotion/): python3 scripts/startup/sound.py src/reels/startup/words.json public
import json, os, sys, wave
import numpy as np

words, pub = sys.argv[1], sys.argv[2]
SR, FPS = 48000, 30
W = json.load(open(words))["words"]
rng = np.random.default_rng(11)
strip = lambda s: "".join(ch for ch in s if ch not in "।?!,.…“”\"").strip()

def at(phrase, nth=1):
    toks, seen = [strip(x) for x in phrase.split()], 0
    for i in range(len(W) - len(toks) + 1):
        if all(strip(W[i + k]["w"]) == toks[k] for k in range(len(toks))):
            seen += 1
            if seen == nth: return W[i]["s"]
    raise SystemExit("missing " + phrase)

END = round(W[-1]["e"] * FPS)
OUTRO = (END + 14) / FPS
TOTAL = (END + 14 + 72) / FPS
N = int(TOTAL * SR)
t = np.arange(N) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def write(path, y, w_ms=0.0):
    y = np.asarray(y, dtype=np.float64)
    st = np.stack([y, np.roll(y, int(w_ms * SR / 1000))], axis=1)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR)
        wf.writeframes((np.clip(st, -1, 1) * 32767).astype(np.int16).tobytes())

def lp(x, fc, passes=2):
    k = max(1, int(SR / fc / 2))
    for _ in range(passes): x = np.convolve(x, np.ones(k) / k, mode="same")
    return x

def pad(y, notes, a, b, gain=1.0, bright=0.2, atk=0.6, rel=0.8):
    i0, i1 = max(0, int(a * SR)), min(N, int(b * SR))
    if i1 <= i0: return
    tt = t[i0:i1] - a; L = b - a
    env = np.clip(np.minimum(tt / atk, (L - tt) / rel), 0, 1) ** 1.5
    for k, m in enumerate(notes):
        f = hz(m); s = 0
        for d in (-0.12, 0.0, 0.13):
            ph = 2 * np.pi * f * (1 + d / 100) * tt + k
            s = s + np.sin(ph) + bright * 0.35 * np.sin(2 * ph) + bright * 0.12 * np.sin(3 * ph)
        y[i0:i1] += s / 3 * env * (0.9 if m < 52 else 0.55) * gain

def note(y, m, a, gain=1.0, dec=7.0, length=0.8, wood=0.0):
    """pizzicato / marimba-like pluck"""
    i0 = int(a * SR); i1 = min(N, i0 + int(length * SR))
    if i0 < 0 or i1 <= i0: return
    tt = t[i0:i1] - a; f = hz(m)
    env = np.exp(-tt * dec) * np.minimum(1, tt / 0.003)
    y[i0:i1] += (np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(4 * np.pi * f * tt) * np.exp(-tt * 9) + wood * np.sin(2 * np.pi * f * 3.93 * tt) * np.exp(-tt * 26)) * env * gain

def bass(y, m, a, d, gain=0.3):
    i0 = int(a * SR); i1 = min(N, i0 + int(d * SR))
    if i1 <= i0: return
    tt = t[i0:i1] - a; f = hz(m)
    env = np.minimum(1, tt / 0.006) * np.exp(-tt * 2.2) * np.minimum(1, (d - tt) / 0.03)
    y[i0:i1] += (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(4 * np.pi * f * tt)) * env * gain

def kick(y, a, gain=0.3):
    i0 = int(a * SR); i1 = min(N, i0 + int(0.3 * SR))
    if i0 < 0 or i1 <= i0: return
    tt = t[i0:i1] - a
    y[i0:i1] += np.sin(2 * np.pi * np.cumsum(48 + 80 * np.exp(-tt * 32)) / SR) * np.exp(-tt * 10) * gain

def hat(y, a, gain=0.05, dec=90):
    i0 = int(a * SR); i1 = min(N, i0 + int(0.06 * SR))
    if i0 < 0 or i1 <= i0: return
    n = rng.standard_normal(i1 - i0); n = n - lp(n, 3000, 1)
    y[i0:i1] += n * np.exp(-np.arange(i1 - i0) / SR * dec) * gain

def snap(y, a, gain=0.12):
    i0 = int(a * SR); i1 = min(N, i0 + int(0.14 * SR))
    if i0 < 0 or i1 <= i0: return
    n = rng.standard_normal(i1 - i0); n = lp(n, 7000, 1) - lp(n, 900, 1)
    y[i0:i1] += n * np.exp(-np.arange(i1 - i0) / SR * 34) * gain

def loop(y, a, b, bpm, fn):
    """fn(y, bar, step16, time) for every 16th note between a and b"""
    d, k = 60 / bpm / 4, 0
    while a + k * d < b - 0.02:
        fn(y, k // 16, k % 16, a + k * d); k += 1

def flute(y, m, a, d, gain=0.2, bend=0.0):
    """bansuri-like: soft attack, late vibrato, a little breath"""
    i0 = int(a * SR); i1 = min(N, i0 + int(d * SR))
    if i0 < 0 or i1 <= i0: return
    tt = t[i0:i1] - a
    vib = 0.055 * np.clip((tt - 0.22) / 0.3, 0, 1) * np.sin(2 * np.pi * 5.1 * tt)
    f = hz(m + vib - bend * np.exp(-tt * 16)); ph = 2 * np.pi * np.cumsum(f) / SR
    env = np.minimum(1, tt / 0.07) * np.clip((d - tt) / 0.12, 0, 1) * (0.86 + 0.14 * np.sin(np.pi * tt / d))
    n = rng.standard_normal(i1 - i0); n = lp(n, 5200, 1) - lp(n, 1500, 1)
    y[i0:i1] += (np.sin(ph) + 0.22 * np.sin(2 * ph) + 0.07 * np.sin(3 * ph) + 0.05 * n) * env * gain

def madal(y, a, gain=0.3, hi=False):
    """soft two-headed hand drum: low 'ghin' or high 'tang'"""
    i0 = int(a * SR); i1 = min(N, i0 + int(0.42 * SR))
    if i0 < 0 or i1 <= i0: return
    tt = t[i0:i1] - a
    if hi: v = np.sin(2 * np.pi * 392 * tt) * np.exp(-tt * 22) + 0.5 * np.sin(2 * np.pi * 791 * tt) * np.exp(-tt * 34)
    else: v = np.sin(2 * np.pi * np.cumsum(92 + 44 * np.exp(-tt * 20)) / SR) * np.exp(-tt * 9)
    n = rng.standard_normal(i1 - i0); n = lp(n, 3500, 1) - lp(n, 500, 1)
    y[i0:i1] += (v + 0.25 * n * np.exp(-tt * 80)) * np.minimum(1, tt / 0.002) * gain

c = {k: at(*v) if isinstance(v, tuple) else at(v) for k, v in {
    "no": "चाहिँदैन", "land": "बुबाको", "jag": "जग्गा", "bank": "पत्याउनुभएन", "first": "पहिलो", "dh": "धितो के", "three": "समस्या", "eye": "एक", "swing": "दुई", "loan": ("तीन", 2),
    "dots": "तर गत", "queue": "यसपालि", "what": "अब गर्ने", "form": "बैंक लालपुर्जासँगै", "steps": "अनि हामी", "road": "विदेश", "home": "देशमै", "door": "भाषण", "mauka": "मौका", "ans": "अब कसैले", "say": "मेरो काम", "poll": "तपाईंलाई"}.items()}
y = np.zeros(N)
def groove(CH, level, br=0.3):
    """light pizzicato groove: curious or hopeful depending on the chords"""
    def fn(y, bar, s, x):
        h = CH[bar % len(CH)]
        if s == 0: pad(y, h, x, x + 2.3, 0.2, br, atk=0.1, rel=0.4)
        if s in (0, 3, 6, 8, 11, 14): note(y, h[1 + (s // 3) % 3] + 12, x, 0.14, dec=9, wood=0.35, length=0.5)
        if s in (0, 6, 8, 14): bass(y, h[0] - 12 if h[0] > 44 else h[0], x, 0.24, 0.25)
        if s % 8 == 0: kick(y, x, 0.26 * level)
        if s in (4, 12): snap(y, x, 0.09 * level)
        if s % 4 == 2: hat(y, x, 0.035 * level)
    return fn
MAJ = [[48, 55, 60, 64], [43, 55, 59, 62], [45, 52, 57, 60], [41, 53, 57, 60]]
MIN = [[45, 57, 60, 64], [41, 53, 57, 60], [43, 55, 59, 62], [40, 56, 59, 64]]
# 1 hook: bright for the idea, a hard drop on "चाहिँदैन", then a sly tiptoe for the land
loop(y, 0.0, c["no"] - 0.04, 116, groove(MAJ, 1.0))
pad(y, [33, 45, 52, 57], c["no"], c["land"], 0.4, 0.3, atk=0.01, rel=0.3)
def tip(y, bar, s, x):
    m = {0: 57, 3: 60, 6: 64, 8: 63, 11: 60, 14: 57}
    if s in m: note(y, m[s], x, 0.2, dec=12, wood=0.45, length=0.4)
    if s in (0, 8): bass(y, 33, x, 0.24, 0.26); kick(y, x, 0.2)
    if s % 8 == 4: snap(y, x, 0.06)
loop(y, c["land"], c["bank"] - 0.04, 116, tip)
loop(y, c["bank"], c["first"], 104, groove(MAJ, 0.6))
pad(y, [40, 52, 56, 59], c["first"], c["dh"], 0.34, 0.25, atk=0.7, rel=0.04)
pad(y, [33, 45, 52, 57, 60], c["dh"], c["three"], 0.42, 0.2, atk=0.01, rel=0.4)
# 2 the three problems: curious, tighter each time
loop(y, c["three"], c["swing"] - 0.04, 112, groove(MIN, 1.0))
def waltz(y, k, s, x):
    if s % 6 == 0: note(y, [57, 53, 55, 52][(s // 6 + k * 2) % 4], x, 0.2, dec=4, wood=0.2, length=1.0)
    if s % 6 in (2, 4): note(y, 72, x, 0.09, dec=8, length=0.5); note(y, 76, x, 0.08, dec=8, length=0.5)
loop(y, c["swing"], c["loan"] - 0.04, 96, waltz)
loop(y, c["loan"], c["dots"] - 0.04, 112, groove(MAJ, 0.8))
loop(y, c["dots"], c["what"] - 0.3, 112, groove(MIN, 1.1, 0.15))
# 3 the turn: a small lift, then hopeful to the end of the suggestions
pad(y, [43, 55, 59, 62, 67], c["what"] - 0.25, c["form"], 0.36, 0.4, atk=0.5, rel=0.05)
loop(y, c["form"], c["steps"] - 0.04, 114, groove(MAJ, 1.05, 0.4))
loop(y, c["steps"], c["road"] - 0.04, 114, groove([[50, 57, 62, 66], [45, 57, 61, 64], [47, 54, 59, 62], [43, 55, 59, 62]], 1.2, 0.45))
# 4 the heart: one held chord, a felt piano, then the door opens
pad(y, [38, 50, 57, 62, 65], c["road"], c["home"], 0.3, 0.12, atk=0.2, rel=0.3)
pad(y, [34, 46, 53, 58, 62, 65], c["home"], c["door"], 0.36, 0.25, atk=0.3, rel=0.3)
for k, m in enumerate([74, 77, 81, 77, 74]): note(y, m, c["home"] + k * 0.42, 0.13, dec=3, length=1.6)
pad(y, [36, 48, 55, 58], c["door"], c["mauka"], 0.32, 0.25, atk=0.2, rel=0.04)
pad(y, [29, 41, 53, 57, 60, 65, 69], c["mauka"], c["ans"] + 0.1, 0.46, 0.4, atk=0.01, rel=0.3); kick(y, c["mauka"], 0.45)
loop(y, c["ans"], c["say"] - 0.06, 116, tip)
# 5 "मेरो काम।" and the question
pad(y, [36, 48, 55, 60, 64, 67], c["say"], c["poll"], 0.46, 0.45, atk=0.01, rel=0.3); kick(y, c["say"], 0.5)
loop(y, c["poll"], OUTRO - 0.05, 116, groove(MAJ, 1.1, 0.4))
pad(y, [36, 48, 55, 60, 64, 67, 72], OUTRO, TOTAL, 0.55, 0.45, atk=0.02, rel=1.0)
kick(y, OUTRO, 0.6)
for k, m in enumerate([72, 76, 79, 84, 88]): note(y, m, OUTRO + 0.08 + k * 0.1, 0.17, dec=2.8, length=1.8)

def level(y, target=0.16, amount=0.65, win=2.4):
    k = int(win * SR); hop = SR // 20
    e = np.cumsum(np.concatenate([[0.0], y ** 2])); i = np.arange(0, N, hop)
    a, b = np.clip(i - k // 2, 0, N), np.clip(i + k // 2, 0, N)
    r = np.sqrt((e[b] - e[a]) / np.maximum(1, b - a))
    return y * np.interp(np.arange(N), i, np.clip((target / (r + 1e-4)) ** amount, 0.4, 3.2))
y = level(y)
duck = np.ones(N)  # -9 dB under speech
for w in W: duck[max(0, int((w["s"] - 0.07) * SR)):min(N, int((w["e"] + 0.1) * SR))] = 10 ** (-9 / 20)
k = int(0.2 * SR); duck = np.convolve(np.pad(duck, k, mode="edge"), np.ones(k) / k, mode="same")[k:-k]
y = lp(y * duck, 6500, 1)
y = np.tanh(y / (np.percentile(np.abs(y), 99.8) + 1e-9) * 0.9) * 0.5
y[-int(0.25 * SR):] *= np.linspace(1, 0, int(0.25 * SR))
write(os.path.join(pub, "reels/startup/audio/bed.wav"), y, 6)

S = lambda d: np.arange(int(d * SR)) / SR
nz = lambda d: rng.standard_normal(int(d * SR))
fx = lambda n, x, w=0.0: write(os.path.join(pub, f"sfx/startup/{n}.wav"), x / (np.max(np.abs(x)) + 1e-9) * 0.7, w)
# the bulb: a warm hum-up, and a small glassy crack when it dies
q = S(0.6); fx("bulb-on", (np.sin(2 * np.pi * np.cumsum(180 + 420 * q / 0.6) / SR) + 0.4 * np.sin(2 * np.pi * 1320 * q) * np.exp(-((q - 0.45) / 0.09) ** 2)) * np.sin(np.pi * q / 0.6) ** 0.7)
q = S(0.45); n = nz(0.45); x = (n - lp(n, 4200, 1)) * np.exp(-q * 34)
for a, h in ((0.02, 3100), (0.05, 4300), (0.09, 3700), (0.14, 5100)): i = int(a * SR); r = q[: len(q) - i]; x[i:] += 0.6 * np.sin(2 * np.pi * h * r) * np.exp(-r * 38)
fx("glass", x, 1)
# rope and wood creak, one per swing
q = S(0.7); f0 = 150 + 46 * np.sin(np.pi * q / 0.7); ph = 2 * np.pi * np.cumsum(f0) / SR
fx("creak", lp(np.sign(np.sin(ph)) * (0.5 + 0.5 * np.sin(2 * np.pi * 23 * q)), 2100, 2) * np.sin(np.pi * q / 0.7) ** 1.4, 2)
# coins
q = S(0.6); x = np.zeros(len(q))
for k in range(7): i = int((k * 0.07 + 0.01) * SR); r = q[: len(q) - i]; x[i:] += (np.sin(2 * np.pi * (2350 + 170 * (k % 4)) * r) + 0.6 * np.sin(2 * np.pi * (3890 + 90 * k) * r)) * np.exp(-r * 30) * (1 - k * 0.09)
fx("coins", x, 3)
# door latch and a slow breath of air
q = S(0.7); n = nz(0.7); fx("door", np.sin(2 * np.pi * 190 * q) * np.exp(-q * 60) + 0.5 * (lp(n, 2400, 1) - lp(n, 300, 1)) * np.sin(np.pi * np.clip((q - 0.08) / 0.6, 0, 1)) ** 1.5, 5)
print("bed", round(TOTAL, 2), "s")
