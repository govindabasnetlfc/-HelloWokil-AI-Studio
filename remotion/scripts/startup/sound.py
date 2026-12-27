# Music bed and synthesized effects for the startup reel (no samples, no memes, no wind or wave noises).
# Arc: tension (the red paper) → dry curiosity (bank, investor; a hard stop on "अरे") → a closing loop → earthy
# documentary (fields) → evidence pulse (loan) → light and precise (the law) → polite irony (the centre) → hope that
# grows (the journey) → one felt piano (the airport) → resolve (the people already working) → silence before
# "मेरो काम।" → a warm question → logo sting. It ducks under every spoken word.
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
OUTRO = (END + 26) / FPS
TOTAL = (END + 26 + 102) / FPS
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


c = {
    "bubako": at("बुबाको जग्गा"), "bank": at("पत्याउनुभएन"), "dhito": at("“धितो के छ?”"), "data": at("धितो छैन"), "inv": at("Investor भेट्नुस्"), "pahila": at("पहिला अलिकति"), "are": at("अरे"), "aayeko": at("आएको"),
    "loop": at("नेपालमा नयाँ"), "agri": at("ल Agriculture"), "farm": at("तर यहाँ"), "motiv": at("Motivation पनि"), "loan": at("हुन त"), "n922": at("९२२"), "yes": at("यसपालि"),
    "law": at("अझ औद्योगिक"), "tubic": at("त्रिभुवन"), "site": at("तर Official"), "versus": at("Training कतिले"), "khai": at("Business चाहिँ"), "solve": at("अब राम्रो"), "govt": at("सरकार आफैँ"), "yasari": at("यसरी"),
    "leave": at("आज पैसा"), "air": at("अनि हामी"), "q": at("“नेपालमै"), "speech": at("देशमै केही गर"), "now": at("अब केही"), "again": at("यस्तो वातावरण"), "dhito2": at("“धितो के", 2), "ans": at("जवाफ"), "mero": at("“मेरो"), "ask": at("तपाईंसँग पनि"),
}
y = np.zeros(N)
def tense(CH, gain, kicks=True):
    def fn(y, bar, s, x):
        h = CH[bar % len(CH)]
        if s % 2 == 0: note(y, h[0] + 12 + (12 if s in (6, 14) else 0), x, 0.12 * gain, dec=15, wood=0.2, length=0.3)
        if s == 0: pad(y, h, x, x + 2.4, 0.26 * gain, 0.15, atk=0.2, rel=0.5)
        if kicks and s in (0, 7, 10): kick(y, x, 0.26 * gain)
    return fn
def curious(level, CH=[[45, 57, 60, 64], [43, 55, 59, 62], [41, 53, 57, 60], [40, 56, 59, 64]]):
    def fn(y, bar, s, x):
        h = CH[bar % 4]
        if s in (0, 3, 6, 8, 11, 14): note(y, h[1 + (s // 3) % 3], x, 0.15, dec=12, wood=0.4, length=0.4)
        if s in (0, 8): bass(y, h[0], x, 0.26, 0.24)
        if s % 4 == 2: hat(y, x, 0.024)
        if level > 1 and s in (4, 12): snap(y, x, 0.06)
        if level > 1 and s % 8 == 0: kick(y, x, 0.2)
    return fn
# 1 — an idea, and then the paper: two bright notes that are cut by a low hit
for k, m in enumerate([76, 81, 85]): note(y, m, 0.02 + k * 0.16, 0.16, dec=5, wood=0.3, length=0.9)
pad(y, [45, 57, 61, 64], 0.0, 1.5, 0.3, 0.35, atk=0.03, rel=0.25)
loop(y, 1.72, c["bank"] - 0.05, 104, tense([[33, 45, 48, 52]], 1.1))
# 2 — the bank: dry, a little absurd
loop(y, c["bank"], c["dhito"] - 0.1, 104, curious(2))
pad(y, [32, 44, 51, 56], c["dhito"], c["data"] + 0.05, 0.4, 0.2, atk=0.02, rel=0.25)
loop(y, c["data"], c["inv"] - 0.05, 104, curious(1))
# 3 — the investor: warm, then the floor goes
loop(y, c["inv"], c["pahila"], 104, curious(2, [[48, 55, 60, 64], [43, 55, 59, 62], [45, 57, 60, 64], [41, 53, 57, 60]]))
loop(y, c["pahila"], c["are"] - 0.12, 104, tense([[40, 52, 55, 59]], 0.7))
pad(y, [28, 40, 47, 52, 55], c["are"] + 0.02, c["loop"] - 0.1, 0.42, 0.2, atk=0.02, rel=0.5)
# 4 — the loop: a four-note figure that climbs, tightens and never resolves
FIG, k, x, step = [57, 60, 64, 63], 0, c["loop"], 0.30
while x < c["agri"] - 0.08:
    m = FIG[k % 4] + (k // 8); note(y, m, x, 0.17, dec=8, wood=0.35, length=0.6); note(y, m - 24, x, 0.12, dec=9, length=0.5)
    if k % 2 == 0: kick(y, x, 0.24)
    hat(y, x + step / 2, 0.02); k += 1; x += step; step = max(0.16, step * 0.975)
pad(y, [33, 45, 52, 56], c["loop"], c["agri"] + 0.05, 0.26, 0.2, atk=0.4, rel=0.2)
# 5 — the fields: madal and a bansuri line of our own
def mad(y, bar, s, x):
    if s in (0, 6, 10): madal(y, x, 0.24)
    if s in (4, 8, 12, 14): madal(y, x, 0.12, True)
loop(y, c["agri"], c["farm"] - 0.05, 92, mad); b = 60 / 92
pad(y, [45, 52, 57, 64], c["agri"] - 0.1, c["farm"] + 0.2, 0.32, 0.3, atk=0.15, rel=0.5)
for p, d, m in [(0, 1, 69), (1, .5, 73), (1.5, .5, 76), (2, 1.2, 78), (3.4, .6, 76), (4, .5, 73)]:
    if c["agri"] + p * b < c["farm"]: flute(y, m, c["agri"] + p * b, d * b, 0.18, bend=0.5 if d > 0.9 else 0)
loop(y, c["farm"], c["motiv"] - 0.05, 92, tense([[38, 50, 53, 57], [34, 46, 53, 58]], 0.8))
for k, m in enumerate([65, 62, 60, 57, 53]): note(y, m, c["motiv"] + k * 0.27, 0.16, dec=4, wood=0.2, length=1.1)
pad(y, [26, 38, 45, 50], c["motiv"], c["loan"] + 0.05, 0.34, 0.15, atk=0.05, rel=0.4)
# 6 — the loan: evidence, a steady pulse
loop(y, c["loan"], c["n922"] - 0.05, 108, curious(2))
pad(y, [31, 43, 50, 55, 58], c["n922"], c["yes"] + 0.05, 0.42, 0.25, atk=0.01, rel=0.3)
loop(y, c["yes"], c["law"] - 0.05, 108, curious(2))
# 7 — the law: light and precise
def law(y, bar, s, x):
    h = [[48, 60, 64, 67], [45, 57, 60, 64], [41, 57, 60, 65], [43, 55, 62, 67]][bar % 4]
    if s == 0: pad(y, h, x, x + 2.3, 0.26, 0.3, atk=0.1, rel=0.4)
    if s % 2 == 0: note(y, h[1 + (s // 2) % 3] + 12, x, 0.12, dec=9, wood=0.2, length=0.5)
    if s % 8 == 0: kick(y, x, 0.18); bass(y, h[0] - 12, x, 0.24, 0.24)
loop(y, c["law"], c["tubic"] - 0.05, 108, law)
# 8 — the centre: polite, then an open question
loop(y, c["tubic"], c["site"] - 0.05, 108, curious(2, [[48, 55, 60, 64], [45, 57, 60, 64], [43, 55, 59, 62], [41, 53, 57, 60]]))
def empty(y, bar, s, x):
    m = {0: 64, 4: 63, 8: 60, 12: 59}
    if s in m: note(y, m[s] - 12 * (bar % 2), x, 0.17, dec=8, wood=0.45, length=0.6)
    if s == 0: pad(y, [40, 52, 55], x, x + 2.2, 0.24, 0.15, atk=0.3, rel=0.5)
loop(y, c["site"], c["versus"] - 0.05, 108, empty)
loop(y, c["versus"], c["khai"], 108, curious(1))
pad(y, [40, 47, 52, 58], c["khai"], c["solve"] - 0.05, 0.34, 0.2, atk=0.05, rel=0.2)
# 9 — the journey: hope that grows, one layer per station
def hope(level):
    H = [[48, 55, 60, 64], [43, 55, 59, 62], [45, 52, 57, 60], [41, 53, 57, 60]]
    def fn(y, bar, s, x):
        h = H[bar % 4]
        if s == 0: pad(y, h + [h[-1] + 12], x, x + 2.3, 0.28, 0.35, atk=0.1, rel=0.4)
        if s % 2 == 0: note(y, h[1 + (s // 2) % 3] + 12, x, 0.12, dec=8, wood=0.15, length=0.5)
        if level > 0.8 and s % 8 == 0: kick(y, x, 0.26 * level)
        if level > 1 and s in (4, 12): snap(y, x, 0.08 * level)
        if s % 4 == 2: bass(y, h[0] - 12, x, 0.22, 0.24); hat(y, x, 0.026 * level)
        if level > 1.1 and s in (0, 3, 6, 10, 12): note(y, h[3] + 12 + (0 if s % 6 else 3), x, 0.1, dec=6, wood=0.5, length=0.6)
    return fn
g0 = c["solve"]; bar = 4 * 60 / 108
loop(y, g0, g0 + 2 * bar, 108, hope(0.7)); loop(y, g0 + 2 * bar, g0 + 4 * bar, 108, hope(1.05)); loop(y, g0 + 4 * bar, c["leave"] - 0.12, 108, hope(1.2))
# 10 — leaving: one felt piano, almost nothing under the question
PH = [[45, 57, 60, 64], [41, 53, 57, 60], [48, 55, 60, 64], [43, 55, 59, 62]]
def felt(y, bar, s, x):
    h = PH[bar % 4]
    if s == 0: pad(y, h, x, x + 3.1, 0.18, 0.08, atk=0.7, rel=0.9); note(y, h[0], x, 0.17, dec=2.2, length=2.4)
    if s in (0, 4, 8, 12): note(y, h[1 + (s // 4) % 3] + 12, x, 0.13, dec=3.0, length=1.9)
loop(y, c["leave"] - 0.05, c["q"] - 0.1, 76, felt)
for k, m in enumerate([76, 72, 69]): note(y, m, c["q"] + 0.02 + k * 0.5, 0.12, dec=2.2, length=2.0)
pad(y, [45, 52, 57], c["q"], c["speech"], 0.14, 0.05, atk=0.5, rel=0.4)
# 11 — the speech (a plain march, tired by the end), then the people already doing the work
def march(y, bar, s, x):
    if s % 4 == 0: snap(y, x, 0.09); bass(y, [43, 38][(s // 8) % 2], x, 0.2, 0.22)
    if s in (0, 6, 8, 14): note(y, [67, 71, 74, 71][(s // 4) % 4], x, 0.12, dec=10, wood=0.3, length=0.4)
loop(y, c["speech"], c["now"] - 0.1, 104, march)
loop(y, c["now"], c["again"] - 0.05, 100, hope(1.1))
loop(y, c["again"], c["dhito2"] - 0.1, 100, tense([[45, 57, 60, 64], [41, 53, 57, 60]], 0.55, False))
note(y, 45, c["ans"], 0.16, dec=2, length=1.0)  # one low note, then real silence …
pad(y, [36, 48, 55, 60, 64, 67], c["mero"], c["ask"] + 0.1, 0.62, 0.45, atk=0.01, rel=0.5)  # … and his answer
kick(y, c["mero"], 0.7); note(y, 72, c["mero"], 0.2, dec=2.2, length=1.6); note(y, 79, c["mero"] + 0.36, 0.2, dec=2.2, length=1.6)
# 12 — your turn
loop(y, c["ask"], OUTRO - 0.05, 100, hope(0.9))
pad(y, [36, 48, 55, 60, 64, 67, 72], OUTRO, TOTAL, 0.55, 0.45, atk=0.02, rel=1.2)
kick(y, OUTRO, 0.6)
for k, m in enumerate([72, 76, 79, 84, 88]): note(y, m, OUTRO + 0.08 + k * 0.11, 0.17, dec=2.6, length=2.0)

def level(y, target=0.16, amount=0.65, win=2.4):
    k = int(win * SR); hop = SR // 20
    e = np.cumsum(np.concatenate([[0.0], y ** 2])); i = np.arange(0, N, hop)
    a, b = np.clip(i - k // 2, 0, N), np.clip(i + k // 2, 0, N)
    r = np.sqrt((e[b] - e[a]) / np.maximum(1, b - a))
    return y * np.interp(np.arange(N), i, np.clip((target / (r + 1e-4)) ** amount, 0.4, 3.2))
y = level(y)
# music lowers for the airport, stops for "अरे" and before "मेरो काम।"
def gain(a, b, g, ramp=0.25):
    i0, i1 = max(0, int(a * SR)), min(N, int(b * SR)); r = max(1, min(int(ramp * SR), (i1 - i0) // 2)); e = np.full(i1 - i0, g)
    e[:r] = np.linspace(1, g, r); e[-r:] = np.linspace(g, 1, r); y[i0:i1] *= e
gain(c["leave"], c["speech"], 0.62, 0.6)
gain(c["are"] - 0.14, c["aayeko"], 0.32, 0.05)
gain(c["ans"] + 0.18, c["mero"] - 0.002, 0.0, 0.06)

duck = np.ones(N)
for w in W: duck[max(0, int((w["s"] - 0.07) * SR)):min(N, int((w["e"] + 0.1) * SR))] = 10 ** (-9 / 20)
k = int(0.2 * SR); duck = np.convolve(np.pad(duck, k, mode="edge"), np.ones(k) / k, mode="same")[k:-k]
i0, i1 = int((c["mero"] - 0.02) * SR), int((c["mero"] + 0.7) * SR); duck[i0:i1] = np.maximum(duck[i0:i1], 0.62)
y = lp(y * duck, 6500, 1)
y = np.tanh(y / (np.percentile(np.abs(y), 99.8) + 1e-9) * 0.9) * 0.5
y[-int(0.25 * SR):] *= np.linspace(1, 0, int(0.25 * SR))
write(os.path.join(pub, "reels/startup/audio/bed.wav"), y, 6)

# ---------- effects ----------
S = lambda d: np.arange(int(d * SR)) / SR
nz = lambda d: rng.standard_normal(int(d * SR))
fx = lambda n, x, w=0.0: write(os.path.join(pub, f"sfx/startup/{n}.wav"), x / (np.max(np.abs(x)) + 1e-9) * 0.7, w)
# the heavy paper lands: a deep thud, a flat slap, a short flutter
q = S(0.7); n = nz(0.7)
fx("doc-slam", np.sin(2 * np.pi * np.cumsum(42 + 95 * np.exp(-q * 34)) / SR) * np.exp(-q * 7.5) + 0.75 * (lp(n, 3200, 1) - lp(n, 260, 1)) * np.exp(-q * 55) + 0.13 * (n - lp(n, 2400, 1)) * np.exp(-((q - 0.16) / 0.05) ** 2) * (0.5 + 0.5 * np.sin(2 * np.pi * 30 * q)))
q = S(0.42); fx("bulb-off", 0.8 * np.sin(2 * np.pi * np.cumsum(1500 * np.exp(-q * 9) + 120) / SR) * np.exp(-q * 12) + 0.5 * lp(nz(0.42), 5000, 1) * np.exp(-q * 190))
q = S(0.5); fx("bulb-on", (np.sin(2 * np.pi * 1318 * q) + 0.6 * np.sin(2 * np.pi * 1976 * q)) * np.exp(-q * 9) * np.minimum(1, q / 0.006) * 0.6)
q = S(0.3); fx("panel", np.sin(2 * np.pi * np.cumsum(300 + 420 * np.exp(-q * 30)) / SR) * np.exp(-q * 18) + 0.25 * np.sin(2 * np.pi * 880 * q) * np.exp(-q * 22))
for k, m in enumerate([57, 60, 64, 67, 56]):
    q = S(0.5); fx(f"node-{k + 1}", (np.sin(2 * np.pi * hz(m) * q) + 0.5 * np.sin(2 * np.pi * hz(m + 12) * q) * np.exp(-q * 9)) * np.exp(-q * 7) * np.minimum(1, q / 0.004) + 0.4 * np.sin(2 * np.pi * np.cumsum(60 + 60 * np.exp(-q * 40)) / SR) * np.exp(-q * 14))
q = S(0.34); fx("coin", (np.sin(2 * np.pi * 1760 * q) + 0.7 * np.sin(2 * np.pi * 2637 * q) + 0.3 * np.sin(2 * np.pi * 4186 * q)) * np.exp(-q * 15) * (1 + 0.5 * (q > 0.06)))
q = S(0.5); fx("drain", np.sin(2 * np.pi * np.cumsum(640 * np.exp(-q * 2.6)) / SR) * np.exp(-q * 5) * 0.8)
q = S(0.12); fx("tick-soft", np.sin(2 * np.pi * 1900 * q) * np.exp(-q * 160) + 0.4 * np.sin(2 * np.pi * 720 * q) * np.exp(-q * 70))
q = S(0.55); fx("grow", np.sin(2 * np.pi * np.cumsum(210 + 520 * (q / 0.55) ** 1.6) / SR) * np.sin(np.pi * q / 0.55) ** 0.8 * 0.8)
q = S(0.5); fx("soft-impact", np.sin(2 * np.pi * np.cumsum(44 + 60 * np.exp(-q * 26)) / SR) * np.exp(-q * 8))
q = S(0.3); fx("laptop-close", np.sin(2 * np.pi * np.cumsum(120 + 160 * np.exp(-q * 70)) / SR) * np.exp(-q * 32) + 0.6 * lp(nz(0.3), 3600, 1) * np.exp(-q * 120))
# suitcase wheels on a floor: even little knocks over a dry rumble
q = S(2.4); x = 0.35 * lp(nz(2.4), 420, 2) * 5 * (0.8 + 0.2 * np.sin(2 * np.pi * 6 * q))
for a in np.arange(0.03, 2.3, 0.155):
    for d, g in ((0, 1.0), (0.034, 0.7)):
        i = int((a + d) * SR); L = min(len(q) - i, int(0.05 * SR)); r = q[:L]; x[i:i + L] += g * (np.sin(2 * np.pi * 190 * r) * np.exp(-r * 90) + 0.35 * rng.standard_normal(L) * np.exp(-r * 260))
fx("suitcase-wheels", lp(x, 2600, 1) * np.minimum(1, q / 0.1) * np.clip((2.4 - q) / 0.3, 0, 1), 2)
# a terminal: the chime before an announcement (two soft notes), no voice
q = S(1.7); x = np.zeros(len(q))
for a, m in ((0.0, 76), (0.42, 72)):
    i = int(a * SR); r = q[: len(q) - i]; x[i:] += (np.sin(2 * np.pi * hz(m) * r) + 0.35 * np.sin(4 * np.pi * hz(m) * r)) * np.exp(-r * 2.6) * np.minimum(1, r / 0.01)
fx("terminal-chime", x, 9)
# a plane far away behind glass: a low hum that rises a little, no hiss
q = S(2.6); ph = 2 * np.pi * np.cumsum(84 + 26 * q) / SR
fx("plane-far", (np.sin(ph) + 0.5 * np.sin(2.01 * ph) + 0.25 * np.sin(3.02 * ph) + 1.6 * lp(nz(2.6), 260, 2)) * np.sin(np.pi * q / 2.6) ** 1.4, 6)
# his answer: a warm low hit with a bright top
q = S(1.5); fx("answer-hit", np.sin(2 * np.pi * np.cumsum(40 + 70 * np.exp(-q * 22)) / SR) * np.exp(-q * 3.6) + 0.22 * sum(np.sin(2 * np.pi * hz(m) * q) for m in (60, 67, 72, 76)) * np.exp(-q * 3) * np.minimum(1, q / 0.004))
q = S(0.4); x = np.zeros(len(q))
for k, m in enumerate([84, 88, 91, 96]): i = int(k * 0.045 * SR); r = q[: len(q) - i]; x[i:] += np.sin(2 * np.pi * hz(m) * r) * np.exp(-r * 13)
fx("sparkle", x, 4)
print("bed", round(TOTAL, 2), "s")

# v2: the lens cracks in the hook, and the picture splits before the solution: thirty tiny glass pings, no noise
L = int(0.55 * SR); y = np.zeros(L); tt = np.arange(L) / SR
for i in range(34):
    a = 0.0 if i < 5 else float(rng.uniform(0, 0.24) ** 1.15); f = float(rng.uniform(2100, 7600)); d = float(rng.uniform(30, 95)); k = tt >= a
    y[k] += np.sin(2 * np.pi * f * (tt[k] - a)) * np.exp(-(tt[k] - a) * d) * rng.uniform(0.25, 1) * np.exp(-a * 5)
y[: int(0.012 * SR)] += np.sin(2 * np.pi * 900 * tt[: int(0.012 * SR)]) * 0.8
write(f"{pub}/sfx/startup/glass-crack.wav", y / np.abs(y).max() * 0.7, 0.4)
