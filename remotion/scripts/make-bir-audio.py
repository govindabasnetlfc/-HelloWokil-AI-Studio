"""Sounds for the Bir Hospital pharmacy reel, made from scratch (no samples, no licences).

    python3 scripts/make-bir-audio.py <out_dir> <seconds>

bed.wav    low, sober instrumental: soft piano notes over a warm pad (D minor), for under the voice
amb.wav    light hospital ambience: room tone, a distant murmur of voices, far footsteps
swipe.wav  a sheet of paper sliding (for the headline turning into the prescription)
sting.wav  a short, sober news sting for the first frame: low hit, two-note chime (D minor), soft ticks
marker.wav a felt marker drawing one line (the yellow stroke under the headline)
step.wav   one footstep on a hard floor (placed on each step of the running husband)
flick.wav  a banknote flicked out of a wallet
beep.wav   a soft bedside-monitor beep
The reel sets all levels (voice first, music and ambience low).
"""
import sys
import wave

import numpy as np

SR = 48000
out_dir, length = sys.argv[1], float(sys.argv[2])
rng = np.random.default_rng(35)
N = int(length * SR)


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def band(x, lo, hi):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    g = np.ones_like(f)
    if lo:
        g *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4)
    if hi:
        g *= 1 / (1 + (f / hi) ** 4)
    return np.fft.irfft(X * g, len(x))


def save(name, x, peak=0.89, stereo=None):
    if stereo is None:
        s = np.stack([x, x], axis=1)
    else:
        s = stereo
    s = s / (np.max(np.abs(s)) + 1e-9) * peak
    with wave.open(f"{out_dir}/{name}.wav", "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((s * 32767).astype(np.int16).tobytes())


# ---------------------------------------------------------------- bed
def piano(midi, dur, vel=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f0 = hz(midi)
    x = np.zeros(n)
    for k, a in enumerate([1.0, 0.42, 0.2, 0.09, 0.05], start=1):
        x += a * np.sin(2 * np.pi * f0 * k * t * (1 + 0.0004 * k)) * np.exp(-t * (1.6 + 0.9 * k))
    att = np.clip(t / 0.006, 0, 1)
    rel = np.clip((dur - t) / 0.25, 0, 1)
    return x * att * rel * vel


def pad(midis, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for m in midis:
        for d in (-0.07, 0.0, 0.06):
            f = hz(m) * 2 ** (d / 12)
            ph = rng.uniform(0, 2 * np.pi)
            x += np.sin(2 * np.pi * f * t + ph) + 0.18 * np.sin(4 * np.pi * f * t + ph)
    swell = np.minimum(np.clip(t / 1.6, 0, 1), np.clip((dur - t) / 1.6, 0, 1))
    return x * swell / len(midis)


bed = np.zeros(N + SR * 4)
bar = 3.6  # seconds per chord, slow
chords = [  # D minor: Dm  Bb  F  C  Gm  Bb  A(sus)  Dm
    [50, 57, 62, 65], [46, 53, 58, 62], [41, 53, 57, 60], [48, 55, 60, 64],
    [43, 55, 58, 62], [46, 53, 58, 65], [45, 52, 57, 62], [50, 57, 62, 65],
]
melody = [  # sparse right-hand notes per chord (beats of 0.9 s)
    [74, None, 72, None], [70, None, None, 69], [72, None, 69, None], [67, None, None, None],
    [70, None, 67, None], [65, None, None, 69], [69, None, 64, None], [62, None, None, None],
]
t0 = 0.0
k = 0
while t0 < length + 1:
    c = chords[k % len(chords)]
    i = int(t0 * SR)
    p = pad([m + 12 for m in c[1:]], bar + 1.6) * 0.16
    bed[i : i + len(p)] += p[: max(0, len(bed) - i)]
    root = piano(c[0] - 12, bar + 0.4, 0.55)
    bed[i : i + len(root)] += root[: max(0, len(bed) - i)]
    for b, m in enumerate(melody[k % len(melody)]):
        if m is None:
            continue
        j = i + int(b * 0.9 * SR + rng.uniform(-0.012, 0.012) * SR)
        note = piano(m, 2.6, 0.32 + 0.06 * rng.random())
        bed[j : j + len(note)] += note[: max(0, len(bed) - j)]
    t0 += bar
    k += 1
bed = band(bed, 60, 5200)[:N]
# small room: a few early reflections
verb = bed.copy()
for d, g in ((0.031, 0.32), (0.053, 0.24), (0.087, 0.17), (0.13, 0.11)):
    s = int(d * SR)
    verb[s:] += g * bed[:-s]
# short fade-in: the music is heard from the first frame, under the news sting
fade = np.minimum(np.clip(np.arange(N) / (0.12 * SR), 0, 1), np.clip((N - np.arange(N)) / (2.0 * SR), 0, 1))
L = verb * fade
R = np.roll(verb, int(0.011 * SR)) * fade
save("bed", None, 0.85, np.stack([L, R], axis=1))

# ---------------------------------------------------------------- ambience
brown = np.cumsum(rng.normal(0, 1, N))
brown -= np.convolve(brown, np.ones(4801) / 4801, mode="same")
room = band(brown, 40, 380)
room /= np.max(np.abs(room)) + 1e-9
murmur = np.zeros(N)
for v in range(5):  # a few distant talkers: formant-ish bands with syllable-rate wobble
    src = rng.normal(0, 1, N)
    lo = rng.uniform(260, 420)
    voice = band(src, lo, lo * 3.2)
    rate = rng.uniform(2.5, 4.5)
    t = np.arange(N) / SR
    syl = np.clip(np.sin(2 * np.pi * rate * t + rng.uniform(0, 6)) + rng.normal(0, 0.15, N).cumsum() / 900, 0, None)
    phrase = np.clip(np.sin(2 * np.pi * rng.uniform(0.07, 0.16) * t + rng.uniform(0, 6)), 0, None) ** 0.7
    murmur += voice * syl * phrase
murmur = band(murmur, 200, 1600)
murmur /= np.max(np.abs(murmur)) + 1e-9
steps = np.zeros(N)
tt = 2.0
while tt < length - 1:  # far footsteps, a few at a time
    for s in range(int(rng.integers(3, 6))):
        j = int((tt + s * 0.55) * SR)
        if j + 3000 >= N:
            break
        click = rng.normal(0, 1, 3000) * np.exp(-np.arange(3000) / 260)
        steps[j : j + 3000] += click * rng.uniform(0.5, 1.0)
    tt += rng.uniform(5.5, 9.0)
steps = band(steps, 150, 1800)
steps /= np.max(np.abs(steps)) + 1e-9
amb = 0.55 * room + 0.32 * murmur + 0.12 * steps
amb *= np.minimum(np.clip(np.arange(N) / (1.0 * SR), 0, 1), np.clip((N - np.arange(N)) / (1.0 * SR), 0, 1))
save("amb", None, 0.8, np.stack([amb, np.roll(amb, int(0.017 * SR))], axis=1))

# ---------------------------------------------------------------- paper swipe
n = int(0.55 * SR)
t = np.arange(n) / SR
noise = rng.normal(0, 1, n)
sw = band(noise, 1200, 7000) * np.sin(np.pi * np.clip(t / 0.5, 0, 1)) ** 1.6
sw += 0.35 * band(noise, 300, 1200) * np.exp(-((t - 0.1) ** 2) / 0.004)
grain = 1 + 0.5 * np.sign(np.sin(2 * np.pi * 37 * t)) * rng.random(n)
save("swipe", sw * grain, 0.7)

# ---------------------------------------------------------------- news sting (first frame)
n = int(2.4 * SR)
t = np.arange(n) / SR
sub = np.sin(2 * np.pi * (38 * t + (70 - 38) / 9.0 * (1 - np.exp(-9.0 * t)))) * np.exp(-t / 0.55)
thump = band(rng.normal(0, 1, n), 60, 900) * np.exp(-t / 0.045)
air = band(rng.normal(0, 1, n), 2500, 9000) * np.exp(-t / 0.18) * 0.35


def bell(midi, at, amp):
    tt = np.clip(t - at, 0, None)
    on = (t >= at).astype(float)
    f0 = hz(midi)
    mod = 1.4 * np.exp(-tt / 0.25) * np.sin(2 * np.pi * f0 * 2.0 * tt)
    return on * amp * np.sin(2 * np.pi * f0 * tt + mod) * np.exp(-tt / 0.9) * np.clip(tt / 0.004, 0, 1)


chime = bell(74, 0.0, 0.5) + bell(69, 0.0, 0.32) + bell(81, 0.2, 0.42)
ticks = np.zeros(n)
for i in range(7):  # a quiet pulse under the headline, fading before the voice
    j = int((0.25 + i * 0.25) * SR)
    k = int(0.012 * SR)
    ticks[j : j + k] += rng.normal(0, 1, k) * np.exp(-np.arange(k) / (0.002 * SR)) * (1.0 if i % 2 == 0 else 0.6) * (1 - i / 8)
ticks = band(ticks, 2200, 7000) * 0.5
sting = 0.9 * sub + 0.5 * thump + air + 0.55 * chime + ticks
sting *= np.clip((2.4 - t) / 0.5, 0, 1)
save("sting", None, 0.85, np.stack([sting, np.roll(sting, int(0.006 * SR))], axis=1))

# ---------------------------------------------------------------- marker stroke (about 0.55 s)
n = int(0.62 * SR)
t = np.arange(n) / SR
felt = band(rng.normal(0, 1, n), 1800, 6500)
rough = 1 + 0.6 * band(rng.normal(0, 1, n), 25, 90) / 0.05
env = np.sin(np.pi * np.clip(t / 0.55, 0, 1)) ** 0.8
save("marker", felt * np.clip(rough, 0.2, 2.2) * env, 0.6)

# ---------------------------------------------------------------- footstep
n = int(0.16 * SR)
t = np.arange(n) / SR
step = np.sin(2 * np.pi * (85 * t + 40 * t * np.exp(-t / 0.02))) * np.exp(-t / 0.028)
step += 0.45 * band(rng.normal(0, 1, n), 250, 2200) * np.exp(-t / 0.014)
step += 0.12 * band(rng.normal(0, 1, n), 2500, 6500) * np.exp(-t / 0.035)
save("step", step * np.clip(t / 0.002, 0, 1), 0.8)

# ---------------------------------------------------------------- banknote flick
n = int(0.22 * SR)
t = np.arange(n) / SR
fl = band(rng.normal(0, 1, n), 2200, 9000)
env = np.clip(t / 0.004, 0, 1) * np.exp(-t / 0.05) + 0.45 * (t > 0.045) * np.exp(-np.clip(t - 0.045, 0, None) / 0.03)
save("flick", fl * env, 0.6)

# ---------------------------------------------------------------- monitor beep
n = int(0.16 * SR)
t = np.arange(n) / SR
bp = (np.sin(2 * np.pi * 1000 * t) + 0.12 * np.sin(2 * np.pi * 2000 * t)) * np.clip(t / 0.005, 0, 1) * np.clip((0.12 - t) / 0.04, 0, 1)
save("beep", bp, 0.5)
print("bed, amb, swipe, sting, marker, step, flick, beep ->", out_dir)
