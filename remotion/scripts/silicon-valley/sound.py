# Music bed and synthesized sound effects for the Silicon Valley vs Kathmandu Valley reel (no samples).
# Bed sections follow the reel's scenes (frames from words.json at 30 fps); the bed ducks under the voice.
# Usage: python3 scripts/silicon-valley/sound.py src/reels/silicon-valley/words.json public
import json, os, sys, wave
import numpy as np

words, pub = sys.argv[1], sys.argv[2]
SR = 48000
FPS = 30
W = json.load(open(words))["words"]
rng = np.random.default_rng(7)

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

VOICE_END = 92.53  # take D (v3); take B was 88.55, v1 89.7
TOTAL = (round(VOICE_END * FPS) + 30 + 105) / FPS
N = int(TOTAL * SR)
t = np.arange(N) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def write(path, y, stereo_w=0.0):
    y = np.asarray(y, dtype=np.float64)
    if stereo_w:
        st = np.stack([y, np.roll(y, int(stereo_w * SR / 1000))], axis=1)
    else:
        st = np.stack([y, y], axis=1)
    pcm = (np.clip(st, -1, 1) * 32767).astype(np.int16)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes(pcm.tobytes())

def lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    out = np.empty_like(x); acc = 0.0
    for i, v in enumerate(x):
        acc = (1 - a) * v + a * acc; out[i] = acc
    return out

def lp_fast(x, fc, passes=2):
    # cheap low-pass: repeated moving average (good enough for noise beds)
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
    if i0 >= N: return
    tt = t[i0:i1] - a; f = hz(m)
    env = np.exp(-tt * dec) * np.minimum(1, tt / 0.004)
    y[i0:i1] += (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(4 * np.pi * f * tt) * np.exp(-tt * 6)) * env * gain

def kick(y, a, gain=1.0):
    i0 = int(a * SR); i1 = min(N, i0 + int(0.35 * SR))
    tt = t[i0:i1] - a
    f = 50 + 70 * np.exp(-tt * 30)
    y[i0:i1] += np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 9) * gain

def hat(y, a, gain=1.0):
    i0 = int(a * SR); n = int(0.05 * SR); i1 = min(N, i0 + n)
    noise = rng.standard_normal(i1 - i0)
    noise = noise - lp_fast(noise, 3000, 1)
    y[i0:i1] += noise * np.exp(-np.arange(i1 - i0) / SR * 70) * gain

# ------------------------------------------------------------ bed
y = np.zeros(N)
S = {
    "news": at("नेपालमा अब"), "support": at("बिल्कुल"), "server": at("तर सरकार"), "khushi": at("हामी नेपाली जनतालाई"),
    "jhan": at("झन् खुसी!"), "law": at("संविधानको"), "future": at("सरकार, देशको"), "rocket": at("हामीले चन्द्रमामा"),
    "amb": at("एम्बुलेन्समा"), "naad": at("नअड्कियोस्"), "ending": at("देश कति"), "euta": at("एउटा सामान्य"), "janta": at("जनताको"),
}
CTA = (round(VOICE_END * FPS) + 30) / FPS
# hook: glassy shimmer (E major add9, high), then the warm world drops in on "जनताको"
pad(y, [64, 71, 76, 78, 83], 0.0, S["janta"] + 0.6, 0.45, 0.5, atk=0.3, rel=0.5)
pad(y, [40, 47, 52, 56], S["janta"] - 0.1, S["news"] + 0.5, 0.55, 0.15, atk=0.1, rel=0.8)
# news + support: hopeful tech pulse (D – Bm – G – A), soft eighth-note arpeggio
CH = [[50, 57, 62, 66], [47, 54, 59, 62], [43, 50, 59, 62], [45, 52, 57, 61]]
ARP = [[74, 69, 66, 69], [71, 66, 62, 66], [71, 67, 62, 67], [73, 69, 64, 69]]
x, k = S["news"] - 0.3, 0
while x < S["server"] - 0.5:
    pad(y, CH[k % 4], x, min(S["server"] + 0.4, x + 3.3), 0.42, 0.3, atk=0.6, rel=0.8)
    for j in range(12):
        tj = x + j * 0.25
        if tj < S["server"] - 0.3: pluck(y, ARP[k % 4][j % 4], tj, 0.07, dec=6)
    k += 1; x += 3.0
# server: the music drops to a low, uneasy drone (dim colour)
pad(y, [38, 45, 50, 53], S["server"] - 0.2, S["khushi"] + 0.4, 0.55, 0.08, atk=0.4, rel=0.6)
pad(y, [74, 77], S["server"] + 1.5, S["khushi"], 0.12, 0.5, atk=1.5, rel=0.5)
# khushi run: bouncy C – F – G – C at 112 bpm, kick on 1 and 3, offbeat plucks, layers build
BPM = 112; beat = 60 / BPM
CHK = [[48, 55, 60, 64], [41, 53, 57, 60], [43, 55, 59, 62], [48, 55, 60, 64]]
ARPK = [[72, 76, 79, 76], [69, 72, 77, 72], [71, 74, 79, 74], [72, 76, 79, 84]]
x, k = S["khushi"] - 0.1, 0
while x < S["jhan"] + 0.2:
    level = min(1.0, 0.55 + 0.1 * k / 2)
    pad(y, CHK[k % 4], x, min(S["law"] + 0.6, x + 4 * beat + 0.4), 0.34 * level, 0.35, atk=0.08, rel=0.4)
    for j in range(8):
        tj = x + j * beat / 2
        if tj > S["jhan"] + 0.3: break
        if j % 2 == 1: pluck(y, ARPK[k % 4][(j // 2) % 4], tj, 0.09 * level, dec=7)
        if j % 4 == 0: kick(y, tj, 0.32 * level)
        hat(y, tj + beat / 4, 0.05 * level)
    k += 1; x += 4 * beat
# "हामी झन् खुसी!": a bright resolve
pad(y, [48, 60, 64, 67, 72, 76], S["jhan"] - 0.05, S["law"] + 1.2, 0.5, 0.45, atk=0.05, rel=1.0)
for j, m in enumerate([72, 76, 79, 84, 88]): pluck(y, m, S["jhan"] + 0.05 + j * 0.07, 0.1, dec=3)
# law: warm, steady F – C (gold)
pad(y, [41, 48, 57, 60, 65], S["law"] + 0.3, S["future"] + 0.6, 0.42, 0.2)
# future: rising Am – F – C – G
for j, ch in enumerate([[45, 52, 57, 60], [41, 48, 57, 60], [48, 55, 60, 64], [43, 50, 59, 62]]):
    a = S["future"] + j * 1.4
    pad(y, ch, a, a + 2.0 if j < 3 else S["rocket"] + 0.5, 0.4, 0.25, atk=0.3, rel=0.6)
# rocket + ambulance: concerned A minor, low; lifts a little when the lane opens
pad(y, [33, 45, 52, 57, 60], S["rocket"] - 0.2, S["naad"] + 0.3, 0.5, 0.1, atk=0.4, rel=0.6)
pad(y, [41, 48, 57, 60, 64], S["naad"], S["ending"] + 0.5, 0.45, 0.2, atk=0.4)
# ending: slow, emotional C – G – Am – F with sparse piano-like plucks
CHE = [[48, 55, 60, 64], [43, 55, 59, 62], [45, 52, 57, 60], [41, 53, 57, 60]]
x, k = S["ending"] - 0.3, 0
while x < CTA:
    pad(y, CHE[k % 4], x, min(CTA + 0.6, x + 3.4), 0.42, 0.22, atk=0.8, rel=1.0)
    for j, m in enumerate([CHE[k % 4][-1] + 12, CHE[k % 4][-2] + 12]):
        if x + 0.2 + j * 1.5 < CTA: pluck(y, m, x + 0.2 + j * 1.5, 0.08, dec=2.2, length=2.5)
    k += 1; x += 3.0
# CTA: bright sting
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
write(os.path.join(pub, "reels/silicon-valley/audio/bed.wav"), y, stereo_w=5)
print("bed", round(TOTAL, 2), "s")

# ------------------------------------------------------------ sound effects
def sfx(name, y, gain=0.8):
    y = np.asarray(y)
    y = y / (np.max(np.abs(y)) + 1e-9) * gain
    fade = int(0.01 * SR)
    y[-fade:] *= np.linspace(1, 0, fade)
    write(os.path.join(pub, "sfx/silicon-valley", name + ".wav"), y, stereo_w=3)

def tt_(sec): return np.arange(int(sec * SR)) / SR

# data hum: low hum + filtered air + a high shimmer
T0 = tt_(6.0)
air = lp_fast(rng.standard_normal(len(T0)), 1200)
hum = 0.4 * np.sin(2 * np.pi * 60 * T0) + 0.25 * np.sin(2 * np.pi * 120 * T0)
shim = 0.08 * np.sin(2 * np.pi * 2637 * T0) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.7 * T0))
env = np.minimum(1, T0 / 0.4) * np.minimum(1, (6 - T0) / 0.8)
sfx("data-hum", (hum + air * 3 + shim) * env, 0.6)

# bike horn (two short honks, two tones)
def honk(sec, f1, f2):
    T = tt_(sec)
    s = np.sign(np.sin(2 * np.pi * f1 * T)) * 0.5 + np.sign(np.sin(2 * np.pi * f2 * T)) * 0.5
    s = lp_fast(s, 2500, 2)
    return s * np.minimum(1, T / 0.01) * np.minimum(1, (sec - T) / 0.03)
gap = np.zeros(int(0.08 * SR))
sfx("horn", np.concatenate([honk(0.16, 415, 520), gap, honk(0.32, 415, 520)]), 0.55)

# suspension thud (pothole): low knock + clank
T = tt_(0.6)
thud = np.sin(2 * np.pi * (55 + 60 * np.exp(-T * 25)) * T) * np.exp(-T * 9)
clank = lp_fast(rng.standard_normal(len(T)), 2500) * np.exp(-T * 30) * 3
sfx("thud", thud + clank, 0.9)

# splash (water in the pothole)
T = tt_(0.7)
n = rng.standard_normal(len(T))
sp = (n - lp_fast(n, 800)) * np.exp(-T * 7) * np.minimum(1, T / 0.01)
sfx("splash", sp, 0.6)

# error beep (old PC): two low square beeps
def beep(sec, f):
    T = tt_(sec); s = np.sign(np.sin(2 * np.pi * f * T)); return lp_fast(s, 3000, 1) * np.minimum(1, (sec - T) / 0.01)
sfx("error", np.concatenate([beep(0.18, 220), np.zeros(int(0.07 * SR)), beep(0.32, 180)]), 0.45)

# glitch: short digital bursts
parts = []
for i in range(7):
    L = int(SR * (0.02 + rng.random() * 0.05))
    f = 200 + rng.random() * 2000
    T = np.arange(L) / SR
    parts.append(np.sign(np.sin(2 * np.pi * f * T)) * (0.5 + rng.random() * 0.5))
    parts.append(np.zeros(int(SR * rng.random() * 0.03)))
sfx("glitch", lp_fast(np.concatenate(parts), 5000, 1), 0.4)

# "हामी खुसी" chime: bright three-note bell (G5 – C6 – E6) + sparkle; the big one adds G6 and an octave
def bell(f, sec, dec=4.0):
    T = tt_(sec)
    return (np.sin(2 * np.pi * f * T) + 0.4 * np.sin(2 * np.pi * f * 2.76 * T) * np.exp(-T * 8) + 0.2 * np.sin(2 * np.pi * f * 5.4 * T) * np.exp(-T * 14)) * np.exp(-T * dec) * np.minimum(1, T / 0.002)
def seqn(notes, step, sec):
    out = np.zeros(int((step * len(notes) + sec) * SR))
    for i, f in enumerate(notes):
        b = bell(f, sec); i0 = int(i * step * SR); out[i0:i0 + len(b)] += b
    return out
sfx("khushi", seqn([784, 1047, 1319], 0.075, 1.1), 0.5)
_kb = seqn([784, 1047, 1319, 1568, 2093], 0.07, 1.6)
_kc = seqn([523, 659, 784], 0.0, 1.8)
_kn = max(len(_kb), len(_kc))
sfx("khushi-big", np.pad(_kb, (0, _kn - len(_kb))) + 0.5 * np.pad(_kc, (0, _kn - len(_kc))), 0.6)

# printer: mechanical buzz pulses
T = tt_(1.4)
buzz = np.sign(np.sin(2 * np.pi * 90 * T)) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 9 * T)))
sfx("printer", lp_fast(buzz, 1800, 2) * np.minimum(1, T / 0.05) * np.minimum(1, (1.4 - T) / 0.1), 0.35)

# drip
T = tt_(0.35)
sfx("drip", np.sin(2 * np.pi * (1400 - 900 * np.minimum(1, T / 0.06)) * T) * np.exp(-T * 22), 0.5)

# water flow (tap open)
T = tt_(2.4)
n = rng.standard_normal(len(T))
flow = (lp_fast(n, 4000, 1) - lp_fast(n, 500, 1)) * (0.8 + 0.2 * np.sin(2 * np.pi * 6 * T))
sfx("water", flow * np.minimum(1, T / 0.15) * np.minimum(1, (2.4 - T) / 0.4), 0.45)

# siren (soft hi-lo)
T = tt_(4.0)
f = np.where((T * 1.6) % 1 < 0.5, 960, 770)
s = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(4 * np.pi * np.cumsum(f) / SR)
sfx("siren", lp_fast(s, 3000, 1) * np.minimum(1, T / 0.3) * np.minimum(1, (4 - T) / 0.6), 0.35)

# rocket rumble rising
T = tt_(3.0)
n = rng.standard_normal(len(T))
rum = lp_fast(n, 300, 2) * 6 + lp_fast(n, 1500, 1) * np.minimum(1, T / 2)
sfx("rocket", rum * np.minimum(1, T / 0.6) * np.minimum(1, (3 - T) / 0.5), 0.7)

# cut-out "freeze": a tape stop
T = tt_(0.6)
f = 600 * np.exp(-T * 5)
sfx("tapestop", np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-T * 3), 0.4)

# counter roll: fast ticks
out = np.zeros(int(1.2 * SR))
for i in range(28):
    i0 = int(i * 0.042 * SR); b = bell(2400 + (i % 3) * 200, 0.03, 60); out[i0:i0 + len(b)] += b
sfx("counter", out, 0.35)
print("sfx ok")
