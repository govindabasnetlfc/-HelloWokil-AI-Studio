# Music bed and a few synthesized effects for the holiday reel (no samples, no memes, nothing over the festivals).
# Arc: happy and playful → hard stop on "तर एकछिन है!" → warm (rest, family) → bansuri and madal for the
# festivals → light and curious (numbers) → controlled (accountability) → quiet documentary (the villager) →
# optimistic (what to do) → playful (website, poll) → logo sting. It ducks under every spoken word.
# Usage (from remotion/): python3 scripts/holidays/sound.py src/reels/holidays/words.json public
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
OUTRO = (END + 24) / FPS
TOTAL = (END + 24 + 93) / FPS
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
    "wait": at("तर एकछिन"), "wk": at("हुन त हप्तामा"), "rest": at("Rest चाहिन्छ"), "fest": at("अनि हरेक"), "q": at("यहाँ प्रश्न"), "ours": at("हाम्रो बिदा"),
    "world": at("विश्वका"), "rank": at("तर World"), "first": at("पहिलो"), "bars": at("अमेरिकामा"), "np": at("नेपालमा चाहिँ"), "n35": at("३५ दिन"),
    "year": at("त्यसमाथि"), "n130": at("१३० दिन"), "kar": at("अझ गएको"), "n11": at("११ दिन खुलेछन्"), "vil": at("अब गाउँबाट"), "sig": at("Signature"), "mon": at("काम सोमबार"),
    "bill": at("उता कर्मचारीको"), "hot": at("यता सेवाग्राहीको"), "sch": at("School मा"), "bank": at("सरकारी Approval"), "intr": at("ब्याज"),
    "keep": at("त्यसैले सरकार"), "resp": at("सबै समुदायको"), "day": at("बिदाको दिनमा"), "home": at("घरबाटै"), "site": at("कर्मचारीलाई बिदा"), "nap": at("सँगै बिदा"), "poll": at("तपाईंलाई चाहिँ"), "a": at("अहिलेकै"),
}
y = np.zeros(N)
CHORDS = [[48, 55, 60, 64], [43, 55, 59, 62], [45, 52, 57, 60], [41, 53, 57, 60]]
def happy(level):
    def fn(y, bar, s, x):
        h = CHORDS[bar % 4]
        if s in (0, 3, 6, 10, 12): note(y, h[1] + 12, x, 0.15, dec=9, wood=0.3, length=0.5); note(y, h[2] + 12, x + 0.012, 0.13, dec=9, wood=0.3, length=0.5); note(y, h[3] + 12, x + 0.024, 0.13, dec=9, wood=0.3, length=0.5)
        if s % 8 == 0: kick(y, x, 0.3 * level)
        if s in (4, 12): snap(y, x, 0.13 * level)
        if s % 4 == 2: hat(y, x, 0.04 * level)
        if s in (0, 6, 8, 14): bass(y, h[0] - 12, x, 0.2, 0.26)
        mel = {0: 76, 3: 79, 6: 81, 8: 79, 11: 76, 14: 74}
        if level > 0.9 and s in mel: note(y, mel[s] + (0 if bar % 2 == 0 else -2), x, 0.12, dec=8, wood=0.6, length=0.5)
    return fn
# 1 — holidays! the beat starts on frame 0, and stops dead on "तर एकछिन है!"
loop(y, 0.0, c["wait"] - 0.06, 122, happy(1.0))
# 2 — two days off are good: the same idea, relaxed
def easy(y, bar, s, x):
    h = CHORDS[bar % 4]
    if s == 0: pad(y, h + [h[-1] + 12], x, x + 2.7, 0.3, 0.3, atk=0.25, rel=0.6)
    if s in (0, 4, 6, 10, 12): note(y, h[1 + (s // 2) % 3] + 12, x, 0.11, dec=6, wood=0.15, length=0.8)
    if s % 8 == 0: kick(y, x, 0.16)
loop(y, c["wk"], c["fest"] - 0.1, 96, easy)
# 3 — the festivals: an original pentatonic bansuri line over a drone and a soft madal
b = 60 / 92
f0 = c["fest"] - 0.12
pad(y, [45, 52, 57, 64], f0, c["ours"] + 0.2, 0.34, 0.3, atk=0.4, rel=0.6)
LINE = [(0, 1.0, 69), (1, 0.5, 71), (1.5, 0.5, 73), (2, 1.5, 76), (3.5, 0.5, 78), (4, 0.75, 76), (4.75, 0.25, 73), (5, 1.6, 71), (7, 0.5, 73), (7.5, 0.5, 76), (8, 1.6, 69), (9.8, 0.4, 71), (10.2, 0.4, 73), (10.6, 1.2, 69)]
for p, d, m in LINE:
    if f0 + p * b < c["ours"] + 0.3: flute(y, m, f0 + p * b, d * b * 0.98, 0.2, bend=0.6 if d > 0.9 else 0)
def mad(y, bar, s, x):
    if s in (0, 6, 10): madal(y, x, 0.26)
    if s in (4, 8, 12, 14): madal(y, x, 0.13, True)
loop(y, f0, c["ours"], 92, mad)
# … the question is ours: calm, no menace
pad(y, [45, 52, 57, 61, 64], c["ours"], c["world"] + 0.1, 0.36, 0.2, atk=0.15, rel=0.4)
for k, m in enumerate([69, 73, 76, 73]): note(y, m, c["ours"] + k * 0.52, 0.12, dec=5, length=1.0)
# 4 — the numbers: light, curious
def curious(level):
    CH = [[45, 57, 60, 64], [45, 57, 60, 65], [43, 55, 59, 64], [40, 56, 59, 64]]
    def fn(y, bar, s, x):
        h = CH[bar % 4]
        if s in (0, 3, 6, 8, 11, 14): note(y, h[1 + (s // 3) % 3], x, 0.15, dec=12, wood=0.4, length=0.4)
        if s in (0, 8): bass(y, h[0], x, 0.26, 0.24)
        if s % 4 == 2: hat(y, x, 0.026)
        if level > 1 and s in (4, 12): snap(y, x, 0.06)
        if level > 1 and s % 8 == 0: kick(y, x, 0.2)
    return fn
loop(y, c["world"], c["rank"] - 0.05, 108, curious(1))
loop(y, c["rank"], c["np"] - 0.05, 108, curious(2))
pad(y, [40, 52, 56, 59], c["np"], c["n35"], 0.36, 0.25, atk=0.5, rel=0.05)
pad(y, [33, 45, 52, 57, 60], c["n35"], c["year"], 0.42, 0.25, atk=0.02, rel=0.4)
# 5 — accountability: controlled, a steady pulse
def pulse(CH, gain):
    def fn(y, bar, s, x):
        h = CH[bar % len(CH)]
        if s == 0: pad(y, h, x, x + 2.5, gain, 0.15, atk=0.3, rel=0.5)
        if s % 2 == 0: note(y, h[0] + 12, x, 0.1, dec=14, length=0.3)
        if s in (0, 10): kick(y, x, 0.2)
        if s % 8 == 4: note(y, h[2] + 12, x, 0.09, dec=5, length=1.0)
    return fn
loop(y, c["year"], c["n130"] - 0.08, 100, pulse([[41, 53, 57, 60], [38, 53, 57, 62], [43, 55, 58, 62]], 0.24))
pad(y, [29, 41, 53, 57, 60], c["n130"], c["kar"] + 0.05, 0.46, 0.25, atk=0.01, rel=0.5)
loop(y, c["kar"], c["n11"] - 0.05, 100, pulse([[38, 50, 53, 57]], 0.24))
pad(y, [34, 46, 53, 58, 62], c["n11"], c["vil"], 0.42, 0.25, atk=0.01, rel=0.4)
# 6 — the villager: one felt piano and a held string
PH = [[38, 53, 57, 62], [34, 53, 58, 62], [41, 53, 57, 60], [36, 52, 55, 60]]
def felt(y, bar, s, x):
    h = PH[bar % 4]
    if s == 0: pad(y, h, x, x + 3.1, 0.22, 0.1, atk=0.7, rel=0.9); note(y, h[0] + 12, x, 0.16, dec=2.4, length=2.2)
    if s in (0, 4, 8, 12): note(y, h[1 + (s // 4) % 3] + 12, x, 0.13, dec=3.2, length=1.8)
    if s == 6: note(y, h[3] + 24, x, 0.06, dec=3, length=1.6)
loop(y, c["vil"] - 0.1, c["bill"] - 0.1, 78, felt)
loop(y, c["bill"], c["hot"] - 0.05, 122, happy(0.6))  # over there, a holiday …
loop(y, c["hot"], c["sch"] - 0.1, 78, felt)  # … and here, the bill
# 7 — school, bank: curious again, a little tighter
loop(y, c["sch"], c["intr"], 112, curious(2))
pad(y, [40, 52, 56, 59], c["intr"], c["keep"], 0.32, 0.2, atk=0.05, rel=0.3)
# 8 — what to do: optimistic, constructive
def hope(level):
    H = [[48, 55, 60, 64], [45, 52, 57, 60], [41, 53, 57, 60], [43, 55, 59, 62]]
    def fn(y, bar, s, x):
        h = H[bar % 4]
        if s == 0: pad(y, h + [h[-1] + 12], x, x + 2.3, 0.28, 0.35, atk=0.1, rel=0.4)
        if s % 2 == 0: note(y, h[1 + (s // 2) % 3] + 12, x, 0.11, dec=8, wood=0.15, length=0.5)
        if s % 8 == 0: kick(y, x, 0.24 * level)
        if s in (4, 12): snap(y, x, 0.07 * level)
        if s % 4 == 2: bass(y, h[0] - 12, x, 0.22, 0.24); hat(y, x, 0.028 * level)
    return fn
loop(y, c["keep"], c["resp"] - 0.05, 108, hope(1))
r0 = c["resp"]
pad(y, [45, 52, 57, 61, 64], r0, c["day"] + 0.1, 0.36, 0.3, atk=0.1, rel=0.4)
for p, d, m in [(0, 1.0, 76), (1, 0.5, 78), (1.5, 0.5, 76), (2, 1.0, 73), (3, 0.5, 71), (3.5, 1.0, 69)]: flute(y, m, r0 + p * b, d * b * 0.98, 0.16, bend=0.5 if d > 0.9 else 0)
loop(y, r0, c["day"], 92, mad)
loop(y, c["day"], c["home"] - 0.02, 108, hope(1))
loop(y, c["home"], c["site"] - 0.08, 108, hope(1.15))
# 9 — the website: tiptoe … then a small lullaby
def tip(y, bar, s, x):
    m = {0: 60, 3: 64, 6: 67, 8: 66, 11: 63, 14: 60}
    if s in m: note(y, m[s] + (0 if bar % 2 == 0 else 5), x, 0.18, dec=13, wood=0.45, length=0.4)
    if s % 8 == 4: hat(y, x, 0.03)
loop(y, c["site"], c["nap"] - 0.05, 112, tip)
for k, m in enumerate([79, 76, 72, 76, 74, 72]): note(y, m, c["nap"] + k * 0.23 + 0.012 * k * k, 0.15, dec=3.4, wood=0.3, length=1.4)
pad(y, [48, 55, 60], c["nap"], c["poll"] + 0.05, 0.22, 0.1, atk=0.2, rel=0.5)
# 10 — the poll: bright and even-handed
loop(y, c["poll"], c["a"] - 0.04, 116, happy(0.7))
loop(y, c["a"], OUTRO - 0.05, 116, happy(1.0))
# 11 — logo sting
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
# the stop on "तर एकछिन है!" is real silence in the music
i0, i1 = int((c["wait"] - 0.05) * SR), int(c["wk"] * SR)
y[i0:i1] *= np.maximum(0, 1 - np.arange(i1 - i0) / (0.05 * SR))

# duck: -9 dB under speech, back up fast in the gaps
duck = np.ones(N)
for w in W: duck[max(0, int((w["s"] - 0.07) * SR)):min(N, int((w["e"] + 0.1) * SR))] = 10 ** (-9 / 20)
k = int(0.2 * SR); duck = np.convolve(np.pad(duck, k, mode="edge"), np.ones(k) / k, mode="same")[k:-k]
y = lp(y * duck, 6500, 1)
y = np.tanh(y / (np.percentile(np.abs(y), 99.8) + 1e-9) * 0.9) * 0.5
y[-int(0.25 * SR):] *= np.linspace(1, 0, int(0.25 * SR))
write(os.path.join(pub, "reels/holidays/audio/bed.wav"), y, 6)

# ---------- effects ----------
S = lambda d: np.arange(int(d * SR)) / SR
nz = lambda d: rng.standard_normal(int(d * SR))
fx = lambda n, x, w=0.0: write(os.path.join(pub, f"sfx/holidays/{n}.wav"), x / (np.max(np.abs(x)) + 1e-9) * 0.7, w)
q = S(0.26); fx("stamp", np.sin(2 * np.pi * np.cumsum(70 + 120 * np.exp(-q * 60)) / SR) * np.exp(-q * 22) + 0.5 * (lp(nz(0.26), 2600, 1)) * np.exp(-q * 70))
q = S(0.32); n = nz(0.32); env = np.sin(np.pi * np.clip(q / 0.3, 0, 1)) ** 1.6
fx("page-flip", (n - lp(n, 1500, 1)) * env * (0.55 + 0.45 * np.sin(2 * np.pi * 19 * q)) + 0.8 * lp(n, 1800, 1) * np.exp(-((q - 0.24) / 0.018) ** 2), 3)
q = S(0.62); f = 520 * np.exp(-q * 4.6) + 26; fx("music-stop", np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-q * 3) * 0.7 + 0.25 * lp(nz(0.62), 1200, 1) * np.exp(-q * 6))
q = S(6.0); eng = sum(np.sin(2 * np.pi * h * 31 * q + 0.5 * np.sin(2 * np.pi * 2.3 * q) + h) / h for h in (1, 2, 3, 4, 6)); road = lp(nz(6.0), 420, 2)
bus = (eng * (0.75 + 0.12 * np.sin(2 * np.pi * 7.75 * q)) + 5 * road); m = int(0.4 * SR); bus[:m] = bus[:m] * np.linspace(0, 1, m) + bus[-m:] * np.linspace(1, 0, m); fx("bus-ride", bus[:-m], 5)
q = S(0.5); n = nz(0.5); fx("bus-door", (n - lp(n, 2200, 1)) * np.exp(-q * 9) * np.minimum(1, q / 0.02) + 0.7 * np.sin(2 * np.pi * 84 * q) * np.exp(-((q - 0.4) / 0.03) ** 2))
q = S(0.9); x = np.zeros(len(q))
for k in range(15):
    a = 0.01 + k * 0.058; i = int(a * SR); L = int(0.036 * SR); e = np.hanning(L); x[i:i + L] += (np.sin(2 * np.pi * (1150 + 60 * (k % 3)) * q[:L]) * 0.3 + rng.standard_normal(L) * 0.5) * e
fx("receipt-print", lp(x, 5200, 1), 1)
q = S(0.4); x = np.zeros(len(q))
for k, m in enumerate([84, 88, 91, 96]): i = int(k * 0.045 * SR); r = q[: len(q) - i]; x[i:] += np.sin(2 * np.pi * hz(m) * r) * np.exp(-r * 13)
fx("sparkle", x, 4)
for name, ms in (("choice-a", (72, 79)), ("choice-b", (74, 81)), ("choice-c", (76, 83))):
    q = S(0.34); x = sum(np.sin(2 * np.pi * hz(m) * q) * np.exp(-q * 15) * (1 if k == 0 else 0.6) for k, m in enumerate(ms)); x += 0.35 * lp(nz(0.34), 3000, 1) * np.exp(-q * 160); fx(name, x * np.minimum(1, q / 0.002), 1)
q = S(1.6); fx("snore", lp(nz(1.6), 700, 2) * (np.sin(np.pi * np.clip(q / 0.75, 0, 1)) ** 2 * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 27 * q))) + 0.5 * np.sin(np.pi * np.clip((q - 0.85) / 0.7, 0, 1)) ** 2))
q = S(0.14); fx("tick-soft", (np.sin(2 * np.pi * 1900 * q) * np.exp(-q * 160) + 0.4 * np.sin(2 * np.pi * 720 * q) * np.exp(-q * 70)))
q = S(0.5); fx("grow", np.sin(2 * np.pi * np.cumsum(210 + 520 * (q / 0.5) ** 1.6) / SR) * np.sin(np.pi * q / 0.5) ** 0.8 * 0.8)
q = S(0.5); fx("soft-impact", np.sin(2 * np.pi * np.cumsum(44 + 60 * np.exp(-q * 26)) / SR) * np.exp(-q * 8))
print("bed", round(TOTAL, 2), "s")
