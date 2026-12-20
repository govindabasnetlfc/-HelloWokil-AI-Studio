# Music bed and synthesized sound effects for the loadshedding reel (no samples, no memes).
# The bed follows the emotional arc: curious → investigative pulse → calm suggestion → soft flood →
# tension (speech/stunt) → warm ending → CTA sting. It ducks under every spoken word.
# Usage: python3 scripts/loadshedding/sound.py src/reels/loadshedding/words.json public
import json, os, sys, wave
import numpy as np

words, pub = sys.argv[1], sys.argv[2]
SR = 48000
FPS = 30
W = json.load(open(words))["words"]
rng = np.random.default_rng(11)

def norm(s):
    for ch in "।?!,.…“”\"": s = s.replace(ch, "")
    return s.strip()

def at(phrase, nth=1):
    toks = [norm(x) for x in phrase.split()]
    seen = 0
    for i in range(len(W) - len(toks) + 1):
        if all(norm(W[i + k]["w"]) == toks[k] for k in range(len(toks))):
            seen += 1
            if seen == nth: return W[i]["s"]
    raise SystemExit("missing " + phrase)

VOICE_END = 102.62
CTA = (round(VOICE_END * FPS) + 45) / FPS
TOTAL = (round(VOICE_END * FPS) + 45 + 105) / FPS
N = int(TOTAL * SR)
t = np.arange(N) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def write(path, y, stereo_w=0.0):
    y = np.asarray(y, dtype=np.float64)
    st = np.stack([y, np.roll(y, int(stereo_w * SR / 1000))], axis=1) if stereo_w else np.stack([y, y], axis=1)
    pcm = (np.clip(st, -1, 1) * 32767).astype(np.int16)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes(pcm.tobytes())

def lp_fast(x, fc, passes=2):
    k = max(1, int(SR / fc / 2))
    for _ in range(passes):
        x = np.convolve(x, np.ones(k) / k, mode="same")
    return x

def pad(y, notes, a, b, gain=1.0, bright=0.25, atk=1.4, rel=1.6):
    i0, i1 = int(a * SR), min(N, int(b * SR))
    if i1 <= i0: return
    tt = t[i0:i1] - a
    L = b - a
    env = np.clip(np.minimum(tt / atk, (L - tt) / rel), 0, 1) ** 1.5
    for k, m in enumerate(notes):
        f = hz(m); s = 0
        for d in (-0.12, 0.0, 0.13):
            ph = 2 * np.pi * f * (1 + d / 100) * tt + k
            s = s + np.sin(ph) + bright * 0.35 * np.sin(2 * ph) + bright * 0.12 * np.sin(3 * ph)
        y[i0:i1] += s / 3 * env * (0.9 if m < 52 else 0.55) * gain

def pluck(y, m, a, gain=1.0, dec=3.2, length=1.4):
    i0 = int(a * SR); i1 = min(N, i0 + int(length * SR))
    if i0 >= N or i0 < 0: return
    tt = t[i0:i1] - a; f = hz(m)
    env = np.exp(-tt * dec) * np.minimum(1, tt / 0.004)
    y[i0:i1] += (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(4 * np.pi * f * tt) * np.exp(-tt * 6)) * env * gain

def kick(y, a, gain=1.0):
    i0 = int(a * SR); i1 = min(N, i0 + int(0.35 * SR))
    tt = t[i0:i1] - a
    f = 50 + 70 * np.exp(-tt * 30)
    y[i0:i1] += np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 9) * gain

def tick(y, a, gain=1.0):
    i0 = int(a * SR); n = int(0.03 * SR); i1 = min(N, i0 + n)
    noise = rng.standard_normal(i1 - i0)
    noise = noise - lp_fast(noise, 2500, 1)
    y[i0:i1] += noise * np.exp(-np.arange(i1 - i0) / SR * 90) * gain

S = {
    "homes": at("अचेल"), "jhyapp": at("झ्याप्प"), "week": at("हाम्रोतिर"), "demand": at("अनि एउटा कारण"), "split": at("जाडोमा बिजुलीको"),
    "notice": at("हुन त दिउँसो"), "tara": at("तर बेलुका"), "bill": at("बिजुलीको बिल"), "zero": at("हुन त ऊर्जामन्त्रीज्यूको"),
    "dhanna": at("धन्न"), "dc": at("यता आफ्नै"), "pm": at("प्रधानमन्त्रीज्यू,"), "dreams": at("अहिले नै"), "parda": at("बनाइहाल्नुपर्दैन।"),
    "sms": at("पहिला बेलुका"), "flood": at("यो जाडोमा"), "people": at("कहिलेकाहीँ"), "stunt": at("ठूला कुरा"), "vote": at("तपाईंहरूलाई"),
    "end": at("देश विकसित हुँदै"), "ab": at("अब यही"),
}

y = np.zeros(N)
# S01–S02 curious: high glassy Dm(add9) with a slow pulse; it cuts out on "झ्याप्प" (blackout), then a low hold
pad(y, [62, 69, 74, 76], 0.0, S["jhyapp"] + 0.05, 0.4, 0.45, atk=0.4, rel=0.05)
pad(y, [38, 45], 0.0, S["jhyapp"] + 0.05, 0.5, 0.05, atk=0.8, rel=0.05)
for j in range(int(S["jhyapp"] / 0.5)):
    pluck(y, [74, 69, 72, 69][j % 4], 0.3 + j * 0.5, 0.05, dec=5)
pad(y, [38, 50], S["jhyapp"] + 0.6, S["week"] + 0.6, 0.4, 0.05, atk=0.5, rel=0.5)
# S03–S09 investigative: D minor pulse at 96 bpm (Dm – Bb – Gm – A), ticks, kicks on 1
BPM = 96; beat = 60 / BPM
CH = [[50, 57, 62, 65], [46, 53, 58, 62], [43, 50, 58, 62], [45, 52, 57, 61]]
ARP = [[74, 69, 65, 69], [70, 65, 62, 65], [70, 67, 62, 67], [73, 69, 64, 69]]
x, k = S["week"] - 0.2, 0
while x < S["pm"] - 0.6:
    dark = S["tara"] - 0.2 < x < S["bill"]  # evening blackout: thinner
    pad(y, CH[k % 4], x, min(S["pm"] - 0.2, x + 4 * beat + 0.3), 0.34, 0.18, atk=0.25, rel=0.4)
    for j in range(8):
        tj = x + j * beat / 2
        if tj > S["pm"] - 0.6: break
        if j % 2 == 0 and not dark: pluck(y, ARP[k % 4][(j // 2) % 4], tj, 0.06, dec=6)
        if j % 4 == 0: kick(y, tj, 0.22)
        tick(y, tj + beat / 4, 0.04)
    k += 1; x += 4 * beat
# the zero falls: a descending line under "धन्न"
for j, m in enumerate([74, 72, 69, 65, 62, 57, 50]):
    pluck(y, m, S["dhanna"] + j * 0.12, 0.07, dec=5)
# S10–S12 calm suggestion: open F – C – Dm – Bb, soft plucks; brighter when the lights return
CHC = [[41, 53, 57, 60], [48, 55, 60, 64], [50, 57, 62, 65], [46, 53, 58, 62]]
x, k = S["pm"] - 0.3, 0
while x < S["flood"] - 0.4:
    pad(y, CHC[k % 4], x, min(S["flood"] + 0.3, x + 3.2), 0.36, 0.2, atk=0.7, rel=0.9)
    for j, m in enumerate([CHC[k % 4][-1] + 12, CHC[k % 4][-2] + 12, CHC[k % 4][-1] + 7]):
        pluck(y, m, x + 0.2 + j * 0.9, 0.06, dec=2.6, length=2.0)
    k += 1; x += 3.0
# S13 flood: tender A minor, very soft, no pulse
pad(y, [45, 52, 57, 60, 64], S["flood"] - 0.2, S["people"] + 0.4, 0.4, 0.08, atk=0.6, rel=0.8)
for j, m in enumerate([76, 72, 69, 72]):
    pluck(y, m, S["flood"] + 0.4 + j * 1.0, 0.05, dec=1.8, length=2.4)
# S14 people: warm rising Am – F – C – G
for j, ch in enumerate([[45, 52, 57, 60], [41, 48, 57, 60], [48, 55, 60, 64], [43, 50, 59, 62]]):
    a = S["people"] + j * 1.6
    pad(y, ch, a, a + 2.2 if j < 3 else S["stunt"] + 0.3, 0.36, 0.22, atk=0.4, rel=0.6)
# S15 speech/stunt: tense low Bb with staccato hits, then hope on the vote
pad(y, [34, 46, 53, 58], S["stunt"] - 0.1, S["vote"] + 0.3, 0.45, 0.12, atk=0.2, rel=0.5)
for j in range(int((S["vote"] - S["stunt"]) / (beat))):
    kick(y, S["stunt"] + j * beat, 0.16)
pad(y, [41, 53, 57, 60, 65], S["vote"] - 0.1, S["end"] + 0.4, 0.38, 0.2, atk=0.8)
# S16 ending: slow C – G – Am – F; it opens up from "अब" (lights back)
CHE = [[48, 55, 60, 64], [43, 55, 59, 62], [45, 52, 57, 60], [41, 53, 57, 60]]
x, k = S["end"] - 0.3, 0
while x < CTA:
    lift = 1.0 if x >= S["ab"] - 0.3 else 0.7
    pad(y, CHE[k % 4], x, min(CTA + 0.6, x + 3.4), 0.42 * lift, 0.22, atk=0.8, rel=1.0)
    for j, m in enumerate([CHE[k % 4][-1] + 12, CHE[k % 4][-2] + 12, CHE[k % 4][-1] + 19]):
        if x + 0.2 + j * 1.0 < CTA and (lift > 0.8 or j == 0): pluck(y, m, x + 0.2 + j * 1.0, 0.07, dec=2.2, length=2.5)
    k += 1; x += 3.0
# CTA sting
pad(y, [48, 55, 60, 64, 67, 72], CTA, TOTAL, 0.5, 0.4, atk=0.05, rel=0.8)
for j, m in enumerate([72, 76, 79, 84]): pluck(y, m, CTA + 0.1 + j * 0.12, 0.1, dec=3)

duck = np.ones(N)
for w in W:
    i0, i1 = int((w["s"] - 0.08) * SR), int((w["e"] + 0.12) * SR)
    duck[max(0, i0):min(N, i1)] = 10 ** (-10 / 20)
kk = int(0.25 * SR)
duck = np.convolve(duck, np.ones(kk) / kk, mode="same")
y *= duck
y = lp_fast(y, 5000, 1)
y = y / (np.max(np.abs(y)) + 1e-9) * 0.5
write(os.path.join(pub, "reels/loadshedding/audio/bed.wav"), y, stereo_w=5)
print("bed", round(TOTAL, 2), "s")

# ------------------------------------------------------------ sound effects
def sfx(name, y, gain=0.8):
    y = np.asarray(y, dtype=np.float64)
    y = y / (np.max(np.abs(y)) + 1e-9) * gain
    fade = int(0.01 * SR)
    y[-fade:] *= np.linspace(1, 0, fade)
    write(os.path.join(pub, "sfx/loadshedding", name + ".wav"), y, stereo_w=3)

def tt_(sec): return np.arange(int(sec * SR)) / SR

# switch-off: relay clunk + a short arc crackle + the mains hum dropping away
T = tt_(0.9)
clunk = np.sin(2 * np.pi * (90 + 80 * np.exp(-T * 40)) * T) * np.exp(-T * 18)
n = rng.standard_normal(len(T))
crack = (n - lp_fast(n, 1500, 1)) * np.exp(-T * 25) * (rng.random(len(T)) > 0.6)
hum = (np.sin(2 * np.pi * 100 * T) + 0.5 * np.sin(2 * np.pi * 150 * T)) * np.exp(-T * 6) * 0.35
sfx("switch-off", clunk * 1.2 + crack * 0.8 + hum, 0.85)

# power-up: soft click + a rising hum + light shimmer
T = tt_(1.3)
f = 60 + 40 * np.minimum(1, T / 0.6)
rise = (np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.4 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * np.minimum(1, T / 0.5) * np.exp(-np.maximum(0, T - 0.7) * 3)
click = np.sin(2 * np.pi * 1800 * T) * np.exp(-T * 120)
shim = np.sin(2 * np.pi * 2093 * T) * np.minimum(1, T / 0.3) * np.exp(-T * 2.5) * 0.25
sfx("power-up", rise * 0.6 + click + shim, 0.6)

# transformer buzz (50 Hz mains, loopable 2 s)
T = tt_(2.0)
bz = np.sign(np.sin(2 * np.pi * 100 * T)) * 0.4 + np.sin(2 * np.pi * 100 * T) * 0.6 + 0.2 * np.sin(2 * np.pi * 300 * T)
sfx("buzz", lp_fast(bz, 2500, 1), 0.5)

# electric spark crackle
T = tt_(0.5)
n = rng.standard_normal(len(T)) * (rng.random(len(T)) > 0.75)
sfx("spark", (n - lp_fast(n, 2000, 1)) * np.exp(-T * 9), 0.6)

# heater click + coil ticking
T = tt_(1.2)
y2 = np.sin(2 * np.pi * 1300 * T) * np.exp(-T * 160)
for j in range(5):
    i0 = int((0.25 + j * 0.17) * SR); L = int(0.02 * SR)
    y2[i0:i0 + L] += np.sin(2 * np.pi * 2600 * np.arange(L) / SR) * np.exp(-np.arange(L) / SR * 200) * 0.3
sfx("heater-click", y2, 0.45)

# winter wind (loopable 4 s)
T = tt_(4.0)
n = rng.standard_normal(len(T))
wind = lp_fast(n, 700, 2) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.35 * T)) + (lp_fast(n, 2500, 1) - lp_fast(n, 900, 1)) * 0.3 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.21 * T + 1))
env = np.minimum(1, T / 0.5) * np.minimum(1, (4 - T) / 0.5)
sfx("wind", wind * env, 0.5)

# gears (billing machine), loopable 1.5 s
T = tt_(1.5)
g = np.zeros(len(T))
for j in range(int(1.5 / 0.09)):
    i0 = int(j * 0.09 * SR); L = int(0.015 * SR)
    g[i0:i0 + L] += np.sin(2 * np.pi * (900 + 200 * (j % 3)) * np.arange(L) / SR) * np.exp(-np.arange(L) / SR * 300)
g += lp_fast(rng.standard_normal(len(T)), 400, 2) * 0.6
sfx("gears", g, 0.35)

# falling whistle (the zero drops)
T = tt_(1.1)
f = 1500 * np.exp(-T * 1.6)
sfx("fall", np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, T / 0.05) * (1 - T / 1.1), 0.35)

# camera shutters (press flashes)
out = np.zeros(int(1.6 * SR))
for j, a in enumerate([0.0, 0.18, 0.31, 0.62, 0.75, 1.1, 1.24]):
    L = int(0.06 * SR); i0 = int(a * SR)
    n = rng.standard_normal(L)
    out[i0:i0 + L] += (n - lp_fast(n, 1500, 1)) * np.exp(-np.arange(L) / SR * 80) * (0.6 + 0.4 * (j % 2))
sfx("shutters", out, 0.45)

# ballot drop: paper slide + soft wooden thump
T = tt_(0.8)
n = rng.standard_normal(len(T))
slide = (lp_fast(n, 4000, 1) - lp_fast(n, 1200, 1)) * np.exp(-((T - 0.2) / 0.12) ** 2)
thump = np.sin(2 * np.pi * (110 + 60 * np.exp(-np.maximum(0, T - 0.45) * 30)) * T) * np.exp(-np.maximum(0, T - 0.45) * 14) * (T > 0.45)
sfx("ballot", slide * 0.8 + thump, 0.6)

# phone vibrate (SMS)
T = tt_(0.7)
vib = np.sin(2 * np.pi * 160 * T) * (np.sin(2 * np.pi * 6 * T) > -0.2) * np.minimum(1, (0.7 - T) / 0.05)
sfx("vibrate", lp_fast(vib, 1200, 1), 0.45)
print("sfx ok")
