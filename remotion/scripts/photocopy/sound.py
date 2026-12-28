# Music bed and effects for the "Digital Nepal कि Photocopy Nepal?" reel. Everything here is synthesized; the shared, logged Mixkit
# recordings (paper, keys, marker …) are only trimmed and levelled into public/sfx/photocopy. No memes, no wind or wave noises.
# Arc: curiosity → the copier interrupts → playful loop that tightens → a dead stop on "लाइनमै" → dry office → light and precise (law)
# → bright travel (three countries) → evidence pulse (point 29) → quiet hope (build) → a bouncy errand (Rs 200) → an empty shelf (file)
# → warm morning → silence before the officer speaks → "System मै छ त!" → logo. It ducks under every spoken word.
# Usage (from remotion/): python3 scripts/photocopy/sound.py src/reels/photocopy/words.json public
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
OUTRO = (END + 34) / FPS
TOTAL = (END + 34 + 102) / FPS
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

def madal(y, a, gain=0.3, hi=False):
    """soft two-headed hand drum: low 'ghin' or high 'tang'"""
    i0 = int(a * SR); i1 = min(N, i0 + int(0.42 * SR))
    if i0 < 0 or i1 <= i0: return
    tt = t[i0:i1] - a
    if hi: v = np.sin(2 * np.pi * 392 * tt) * np.exp(-tt * 22) + 0.5 * np.sin(2 * np.pi * 791 * tt) * np.exp(-tt * 34)
    else: v = np.sin(2 * np.pi * np.cumsum(92 + 44 * np.exp(-tt * 20)) / SR) * np.exp(-tt * 9)
    n = rng.standard_normal(i1 - i0); n = lp(n, 3500, 1) - lp(n, 500, 1)
    y[i0:i1] += (v + 0.25 * n * np.exp(-tt * 80)) * np.minimum(1, tt / 0.002) * gain

c = {
    "sab": at("सबैभन्दा बढी"), "sark": at("सरकारी कार्यालयबाहिरको"), "photo": at("Photocopy पसललाई"), "loop": at("नागरिकता सरकारले"), "ani": at("अनि हरेक सरकारी"), "kati": at("थुप्रो बोकेर"), "online": at("अझ Online"),
    "akhir": at("आखिर"), "lain": at("लाइनमै"), "chahi": at("Online चाहिँ"), "day1": at("Office बाट"), "day2": at("भोलिपल्ट"), "fine": at("अनि हामीले"), "again": at("अर्को दिन"), "law": at("हुन त"), "paach": at("पाँच हजार"), "who": at("तर यस्तो"),
    "est": at("Estonia"), "agenda": at("हाम्रो सरकारले"), "tyas": at("त्यसको"), "think": at("अब एउटा"), "build": at("यस्तै काममा"), "wins": at("Startup ले"), "order": at("सरकार, दुई"), "file": at("सरकारी कार्यालयमा"), "dream": at("Digital Nepal बनेको"), "jun": at("जुन"),
    "q": at("“Photocopy किन"), "sys": at("System मै"),
}
y = np.zeros(N)
C1 = [[45, 57, 60, 64], [43, 55, 59, 62], [41, 53, 57, 60], [40, 56, 59, 64]]
MAJ = [[48, 55, 60, 64], [43, 55, 59, 62], [45, 57, 60, 64], [41, 53, 57, 60]]
def curious(level, CH=C1, g=1.0):
    def fn(y, bar, s, x):
        h = CH[bar % 4]
        if s in (0, 3, 6, 8, 11, 14): note(y, h[1 + (s // 3) % 3], x, 0.15 * g, dec=12, wood=0.4, length=0.4)
        if s in (0, 8): bass(y, h[0], x, 0.26, 0.24 * g)
        if s % 4 == 2: hat(y, x, 0.024 * g)
        if level > 1 and s in (4, 12): snap(y, x, 0.06 * g)
        if level > 1 and s % 8 == 0: kick(y, x, 0.2 * g)
        if level > 2 and s in (6, 14): madal(y, x, 0.14 * g, True)
    return fn
def hope(level):
    def fn(y, bar, s, x):
        h = MAJ[bar % 4]
        if s == 0: pad(y, h + [h[-1] + 12], x, x + 2.3, 0.28, 0.35, atk=0.1, rel=0.4)
        if s % 2 == 0: note(y, h[1 + (s // 2) % 3] + 12, x, 0.12, dec=8, wood=0.15, length=0.5)
        if level > 0.8 and s % 8 == 0: kick(y, x, 0.26 * level)
        if level > 1 and s in (4, 12): snap(y, x, 0.08 * level)
        if s % 4 == 2: bass(y, h[0] - 12, x, 0.22, 0.24); hat(y, x, 0.026 * level)
    return fn
def empty(y, bar, s, x):
    m = {0: 64, 4: 63, 8: 60, 12: 59}
    if s in m: note(y, m[s] - 12 * (bar % 2), x, 0.17, dec=8, wood=0.45, length=0.6)
    if s == 0: pad(y, [40, 52, 55], x, x + 2.2, 0.24, 0.15, atk=0.3, rel=0.5)
def law(y, bar, s, x):
    h = [[48, 60, 64, 67], [45, 57, 60, 64], [41, 57, 60, 65], [43, 55, 62, 67]][bar % 4]
    if s == 0: pad(y, h, x, x + 2.3, 0.26, 0.3, atk=0.1, rel=0.4)
    if s % 2 == 0: note(y, h[1 + (s // 2) % 3] + 12, x, 0.12, dec=9, wood=0.2, length=0.5)
    if s % 8 == 0: kick(y, x, 0.18); bass(y, h[0] - 12, x, 0.24, 0.24)
def march(y, bar, s, x):
    if s % 4 == 0: snap(y, x, 0.07); bass(y, [43, 38][(s // 8) % 2], x, 0.2, 0.22)
    if s in (0, 6, 8, 14): note(y, [67, 70, 74, 70][(s // 4) % 4], x, 0.12, dec=10, wood=0.35, length=0.4)
# 1 the air over the valley, then one question, then the machine takes over
for k, m in enumerate([76, 81, 83, 88]): note(y, m, 0.01 + k * 0.13, 0.17, dec=5, wood=0.3, length=0.9)
loop(y, 0.02, c["sab"] - 0.05, 112, hope(1.1)); loop(y, c["sab"], c["sark"] - 0.05, 112, curious(1)); loop(y, c["sark"], c["photo"] - 0.18, 112, curious(2))
for k, m in enumerate([67, 66, 65, 60]): note(y, m, c["photo"] + 0.50 + k * 0.17, 0.2, dec=9, wood=0.6, length=0.5)  # a dry little tag after the hit
# 2 the loop: climbs and tightens on the planet
loop(y, c["loop"] - 0.1, c["ani"] - 0.05, 112, curious(3))
FIG, k, x, step = [57, 60, 64, 63], 0, c["ani"], 0.27
while x < c["online"] - 0.1:
    m = FIG[k % 4] + (k // 8); note(y, m, x, 0.17, dec=8, wood=0.4, length=0.6); note(y, m - 24, x, 0.12, dec=9, length=0.5)
    if k % 2 == 0: kick(y, x, 0.22)
    if k % 4 == 2: madal(y, x, 0.16, True)
    hat(y, x + step / 2, 0.02); k += 1; x += step; step = max(0.15, step * 0.98)
# 3 online: cheerful, four steps up … and the floor goes on "लाइनमै"
loop(y, c["online"], c["akhir"] - 0.05, 116, hope(1.15))
pad(y, [44, 56, 59, 62], c["akhir"], c["lain"] - 0.02, 0.4, 0.2, atk=0.05, rel=0.05)
for k, m in enumerate([64, 60, 57, 52]): note(y, m, c["lain"] + 0.5 + k * 0.2, 0.17, dec=6, wood=0.4, length=0.7)
loop(y, c["chahi"] - 0.05, c["day1"] - 0.08, 100, empty)
# 4 two days in an office: dry, a clock in it
loop(y, c["day1"], c["day2"] - 0.05, 100, curious(2)); loop(y, c["day2"], c["fine"] - 0.08, 100, curious(3, [[43, 55, 58, 62], [41, 53, 57, 60], [40, 52, 55, 60], [38, 50, 54, 57]]))
# 5 fine against another day
loop(y, c["fine"], c["again"] - 0.06, 108, march); loop(y, c["again"], c["law"] - 0.06, 88, empty)
# 6 the law: light and precise; the amount lands on a chord; the question is almost bare
loop(y, c["law"], c["paach"] - 0.05, 108, law); pad(y, [36, 48, 55, 60, 64], c["paach"], c["who"] - 0.02, 0.42, 0.35, atk=0.02, rel=0.4); kick(y, c["paach"], 0.4)
loop(y, c["who"], c["est"] - 0.08, 92, empty)
# 7 three countries: bright, moving
loop(y, c["est"], c["agenda"] - 0.05, 112, hope(1.2))
# 8 point 29: an evidence pulse, then a clock
loop(y, c["agenda"], c["tyas"] - 0.05, 104, curious(2, [[45, 57, 60, 64], [41, 53, 57, 60], [43, 55, 58, 62], [40, 52, 56, 59]])); loop(y, c["tyas"], c["think"] - 0.1, 104, empty)
# 9 quiet, then hope that grows
def felt(y, bar, s, x):
    h = MAJ[bar % 4]
    if s == 0: pad(y, h, x, x + 3.1, 0.2, 0.1, atk=0.5, rel=0.9); note(y, h[0], x, 0.17, dec=2.2, length=2.4)
    if s in (0, 4, 8, 12): note(y, h[1 + (s // 4) % 3] + 12, x, 0.13, dec=3.0, length=1.9)
loop(y, c["think"], c["build"] - 0.05, 84, felt); loop(y, c["build"], c["wins"] - 0.05, 108, hope(0.95)); loop(y, c["wins"], c["order"] - 0.08, 108, hope(1.2))
# 10 a small errand with a bounce, and a file nobody can find
loop(y, c["order"], c["file"] - 0.08, 118, curious(3, MAJ)); loop(y, c["file"], c["dream"] - 0.1, 96, empty)
# 11 the morning it works; silence before the officer speaks; the answer
loop(y, c["dream"], c["jun"], 92, felt); loop(y, c["jun"], c["q"] - 0.2, 100, hope(0.8))
pad(y, [36, 48, 55, 60, 64, 67], c["sys"], OUTRO + 0.05, 0.6, 0.45, atk=0.01, rel=0.5); kick(y, c["sys"], 0.6)
for k, m in enumerate([72, 76, 79, 84]): note(y, m, c["sys"] + k * 0.12, 0.18, dec=2.4, length=1.8)
pad(y, [36, 48, 55, 60, 64, 67, 72], OUTRO, TOTAL, 0.55, 0.45, atk=0.02, rel=1.2); kick(y, OUTRO, 0.6)
loop(y, OUTRO + 0.4, TOTAL - 0.7, 108, hope(1.0))
for k, m in enumerate([72, 76, 79, 84, 88]): note(y, m, OUTRO + 0.08 + k * 0.11, 0.17, dec=2.6, length=2.0)

def level(y, target=0.16, amount=0.65, win=2.4):
    k = int(win * SR); hop = SR // 20
    e = np.cumsum(np.concatenate([[0.0], y ** 2])); i = np.arange(0, N, hop)
    a, b = np.clip(i - k // 2, 0, N), np.clip(i + k // 2, 0, N)
    r = np.sqrt((e[b] - e[a]) / np.maximum(1, b - a))
    return y * np.interp(np.arange(N), i, np.clip((target / (r + 1e-4)) ** amount, 0.4, 3.2))
y = level(y)
def gain(a, b, g, ramp=0.25):
    i0, i1 = max(0, int(a * SR)), min(N, int(b * SR)); r = max(1, min(int(ramp * SR), (i1 - i0) // 2)); e = np.full(i1 - i0, g)
    e[:r] = np.linspace(1, g, r); e[-r:] = np.linspace(g, 1, r); y[i0:i1] *= e
gain(c["photo"] - 0.16, c["photo"] + 0.48, 0.0, 0.02)       # the copier interrupts
gain(c["lain"] - 0.05, c["lain"] + 0.48, 0.0, 0.02)          # two letters fall in silence
gain(c["think"], c["build"], 0.7, 0.4)
gain(c["q"] - 0.24, c["sys"] - 0.004, 0.0, 0.05)             # nobody plays while the officer asks
duck = np.ones(N)
for w in W: duck[max(0, int((w["s"] - 0.07) * SR)):min(N, int((w["e"] + 0.1) * SR))] = 10 ** (-9 / 20)
k = int(0.2 * SR); duck = np.convolve(np.pad(duck, k, mode="edge"), np.ones(k) / k, mode="same")[k:-k]
y = lp(y * duck, 6500, 1)
y = np.tanh(y / (np.percentile(np.abs(y), 99.8) + 1e-9) * 0.9) * 0.5
y[-int(0.25 * SR):] *= np.linspace(1, 0, int(0.25 * SR))
write(os.path.join(pub, "reels/photocopy/audio/bed.wav"), y, 6)

# ---------- effects ----------
S = lambda d: np.arange(int(d * SR)) / SR
nz = lambda d: rng.standard_normal(int(d * SR))
band = lambda n, lo, hi: lp(n, hi, 1) - lp(n, lo, 1)
def fx(n, x, w=0.0, peak=0.7):
    x = np.asarray(x, float); e = min(len(x), int(0.012 * SR)); x[-e:] *= np.linspace(1, 0, e)
    write(os.path.join(pub, f"sfx/photocopy/{n}.wav"), x / (np.max(np.abs(x)) + 1e-9) * peak, w)
def hits(L, items):
    x = np.zeros(int(L * SR))
    for a, v in items:
        i = int(a * SR); m = min(len(v), len(x) - i); x[i:i + m] += v[:m]
    return x
clack = lambda f=240, d=60: (lambda r: np.sin(2 * np.pi * f * r) * np.exp(-r * d) + 0.7 * band(nz(0.12), 700, 5200) * np.exp(-r * 95))(S(0.12))
# a photocopier: the lamp carriage whirs across and back, the belt runs under it, rollers click, a page drops
q = S(1.9); f = 210 + 330 * np.clip(np.where(q < 0.85, q / 0.85, np.maximum(0, (1.35 - q) / 0.5)), 0, 1); ph = 2 * np.pi * np.cumsum(f) / SR
motor = (np.sin(ph) + 0.55 * np.sin(2 * ph) + 0.35 * np.sin(3 * ph) + 0.2 * np.sin(5 * ph)) * (0.8 + 0.2 * np.sin(2 * np.pi * 27 * q)) * np.clip(q / 0.05, 0, 1) * np.clip((1.45 - q) / 0.16, 0, 1)
belt = band(nz(1.9), 500, 2600) * (0.55 + 0.45 * np.sin(2 * np.pi * 13 * q)) * np.clip(q / 0.05, 0, 1) * np.clip((1.85 - q) / 0.3, 0, 1)
fx("copier", 0.34 * motor + 0.9 * belt + 0.9 * hits(1.9, [(0.0, clack(150, 40)), (0.06, clack(300)), (0.88, clack(210)), (1.2, clack(260)), (1.46, clack(180, 45))])[: len(q)], 0.5)
# an office printer: short even feeds and the head going left and right
q = S(1.5); x = np.zeros(len(q))
for k in range(5):
    i = int(k * 0.27 * SR); r = S(0.2); f = 520 + (90 if k % 2 else 0); v = (0.5 * np.sin(2 * np.pi * f * r) + 0.3 * np.sin(2 * np.pi * f * 2 * r) + 0.9 * band(nz(0.2), 900, 4200)) * np.sin(np.pi * r / 0.2) ** 0.5; x[i:i + len(r)] += v * 0.5; x[i + len(r):i + len(r) + int(0.12 * SR)] += clack(330, 80)[: max(0, min(int(0.12 * SR), len(x) - i - len(r)))] * 0.6
fx("printer", x, 0.4)
# one sheet leaves the tray
q = S(0.42); fx("eject", band(nz(0.42), 900, 6000) * np.exp(-((q - 0.12) / 0.09) ** 2) * (0.6 + 0.4 * np.sin(2 * np.pi * 46 * q)) + 0.5 * hits(0.42, [(0.25, clack(170, 60))])[: len(q)], 0.3)
q = S(0.55); fx("upload", np.sin(2 * np.pi * np.cumsum(330 + 620 * (q / 0.55) ** 1.5) / SR) * np.sin(np.pi * q / 0.55) ** 0.8 + 0.25 * hits(0.55, [(a, np.sin(2 * np.pi * 1500 * S(0.03)) * np.exp(-S(0.03) * 160)) for a in np.arange(0, 0.5, 0.07)])[: len(q)])
bell = lambda m, d=0.7, k=5.0: (lambda r: (np.sin(2 * np.pi * hz(m) * r) + 0.4 * np.sin(4 * np.pi * hz(m) * r) + 0.15 * np.sin(2 * np.pi * hz(m) * 2.76 * r)) * np.exp(-r * k) * np.minimum(1, r / 0.004))(S(d))
fx("token", hits(1.1, [(0, bell(76, 0.6)), (0.26, bell(72, 0.8, 4))]), 4)
fx("ding", bell(88, 0.9, 5), 3); fx("coin", hits(0.42, [(0, bell(93, 0.2, 18)), (0.06, bell(100, 0.36, 12))]), 2)
fx("confirm", hits(0.7, [(0, bell(76, 0.3, 11)), (0.09, bell(83, 0.6, 7))]), 3)
fx("verify", hits(1.2, [(0, bell(72, 0.5, 7)), (0.08, bell(76, 0.6, 6)), (0.16, bell(79, 0.8, 5)), (0.26, bell(84, 0.94, 4))]), 5)
fx("pay", hits(0.8, [(0, clack(420, 60) * 0.7), (0.09, bell(81, 0.3, 12)), (0.18, bell(88, 0.6, 7))]), 3)
q = S(0.5); fx("error", (np.sign(np.sin(2 * np.pi * 185 * q)) * 0.25 + np.sin(2 * np.pi * 185 * q) + 0.6 * np.sin(2 * np.pi * 196 * q)) * ((q < 0.16) | ((q > 0.22) & (q < 0.46))) * 0.7)
q = S(0.36); fx("buzz", lp((np.sign(np.sin(2 * np.pi * 116 * q)) + 0.4 * np.sin(2 * np.pi * 232 * q)) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 21 * q))), 1800, 1) * np.exp(-q * 5))
fx("data", hits(0.8, [(k * 0.062, np.sin(2 * np.pi * hz([84, 91, 88, 96, 86, 93, 89, 98, 91, 100, 88, 96][k]) * S(0.05)) * np.exp(-S(0.05) * 70) * (1 - k * 0.05)) for k in range(12)]), 4)
fx("track", hits(0.4, [(0, bell(79, 0.2, 18)), (0.07, bell(84, 0.3, 13))]), 2)
q = S(0.12); fx("tick", np.sin(2 * np.pi * 1900 * q) * np.exp(-q * 160) + 0.4 * np.sin(2 * np.pi * 720 * q) * np.exp(-q * 70))
q = S(0.3); fx("pop", np.sin(2 * np.pi * np.cumsum(300 + 420 * np.exp(-q * 30)) / SR) * np.exp(-q * 18) + 0.25 * np.sin(2 * np.pi * 880 * q) * np.exp(-q * 22))
q = S(0.55); fx("stamp", np.sin(2 * np.pi * np.cumsum(46 + 110 * np.exp(-q * 34)) / SR) * np.exp(-q * 8.5) + 0.7 * band(nz(0.55), 260, 3400) * np.exp(-q * 60))
q = S(0.6); fx("thud", np.sin(2 * np.pi * np.cumsum(40 + 74 * np.exp(-q * 24)) / SR) * np.exp(-q * 6.5) + 0.35 * band(nz(0.6), 120, 1200) * np.exp(-q * 30))
q = S(0.16); fx("step", (np.sin(2 * np.pi * np.cumsum(90 + 120 * np.exp(-q * 60)) / SR) * np.exp(-q * 34) + 0.45 * band(nz(0.16), 400, 2400) * np.exp(-q * 70)))
# a scooter passing: a soft two-stroke putter that comes and goes
q = S(2.2); f = 62 + 16 * np.sin(np.pi * q / 2.2); ph = 2 * np.pi * np.cumsum(f) / SR
fx("scooter", lp((np.maximum(0, np.sin(ph)) ** 6 + 0.4 * np.maximum(0, np.sin(2 * ph + 0.6)) ** 6 - 0.2) * (1 + 0.25 * nz(2.2)), 1500, 2) * np.sin(np.pi * q / 2.2) ** 1.3, 3)
# trimmed from the shared, logged recordings
import subprocess
def cut(n, src, a, d, gain_db=0):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(a), "-t", str(d), "-i", os.path.join(pub, "sfx", src), "-af", f"afade=t=out:st={max(0, d - 0.06)}:d=0.06,loudnorm=I=-16:TP=-3:LRA=7,volume={gain_db}dB", "-ar", "48000", "-ac", "2", os.path.join(pub, f"sfx/photocopy/{n}.wav")], check=True)
for n, s, a, d in [("paper", "internet-4g/papers-rustle.wav", 0.0, 0.55), ("folder", "safe-nepal/paper-page-turn-big.wav", 0, 0.75), ("flip", "holidays/page-flip.wav", 0, 0.32), ("key", "internet-4g/laptop-typing-steady.wav", 0.4, 0.42), ("click", "internet-4g/switch-click-quick.wav", 0, 0.2), ("marker", "internet-4g/marker-line-squeak.wav", 0, 0.38), ("scroll", "safe-nepal/paper-page-turn.wav", 0, 0.3)]: cut(n, s, a, d)
print("bed", round(TOTAL, 2), "s")
