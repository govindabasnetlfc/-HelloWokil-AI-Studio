"""Sounds for the "५१ जना" wedding reel, made from scratch (no samples, no licences).

    python3 scripts/make-wedding-audio.py <out_dir> <bed_seconds>

baja.wav   2.6 s panche baja style flourish: a nasal sahanai line over damaha, tyamko and jhyali
bed.wav    a light, low wedding groove for under the voice (madal-like drum, soft plucks, pad)
paper.wav  a notepad page turning
brand.wav  short logo sound: a soft rise and two bell notes
The reel sets all levels (voice first, music low).
"""
import sys
import wave

import numpy as np

SR = 48000
out_dir, bed_len = sys.argv[1], float(sys.argv[2])
rng = np.random.default_rng(51)


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def band(x, lo, hi):
    """Brick-ish band-pass with soft edges via FFT."""
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    g = np.ones_like(f)
    if lo:
        g *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4)
    if hi:
        g *= 1 / (1 + (f / hi) ** 4)
    return np.fft.irfft(X * g, len(x))


def env_adsr(n, a=0.005, d=0.08, s=0.6, r=0.08):
    t = np.arange(n) / SR
    dur = n / SR
    e = np.where(t < a, t / a, np.where(t < a + d, 1 - (1 - s) * (t - a) / d, s))
    rel = np.clip((dur - t) / r, 0, 1)
    return e * rel


def save(name, x, peak=0.89):
    x = x / (np.max(np.abs(x)) + 1e-9) * peak
    x = np.stack([x, x], axis=1)
    with wave.open(f"{out_dir}/{name}.wav", "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


# ---------------------------------------------------------------- instruments
def sahanai(midi, dur, bend=0.0):
    """Nasal double-reed: odd-heavy harmonics, vibrato, a small scoop into each note."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    f0 = hz(midi)
    scoop = 1 - 0.03 * np.exp(-t / 0.03) + bend * np.minimum(1, t / dur)
    vib = 1 + 0.006 * np.sin(2 * np.pi * 6.2 * t) * np.minimum(1, t / 0.12)
    ph = 2 * np.pi * np.cumsum(f0 * scoop * vib) / SR
    x = np.zeros(n)
    for k, a in [(1, 1.0), (2, 0.55), (3, 0.8), (4, 0.35), (5, 0.55), (6, 0.2), (7, 0.32), (9, 0.18)]:
        x += a * np.sin(k * ph)
    x = band(x, 450, 4200)
    return x * env_adsr(n, 0.012, 0.06, 0.85, 0.05)


def drum(f_hi, f_lo, dur, noise=0.25, decay=0.18):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = f_lo + (f_hi - f_lo) * np.exp(-t / 0.03)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / decay)
    x += noise * band(rng.standard_normal(n), 200, 3000) * np.exp(-t / 0.02)
    return x


def cymbal(dur=0.35, level=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for fr in (3150, 4270, 5510, 6890, 8120):
        x += np.sin(2 * np.pi * fr * t + rng.uniform(0, 6))
    x = 0.5 * x + band(rng.standard_normal(n), 5000, 12000)
    return level * x * np.exp(-t / 0.09)


def pluck(midi, dur=0.6):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f0 = hz(midi)
    x = sum(a * np.sin(2 * np.pi * f0 * k * t) * np.exp(-t * (3 + 2.5 * k)) for k, a in [(1, 1), (2, 0.5), (3, 0.25), (4, 0.12)])
    return x * np.minimum(1, t / 0.003)


def place(buf, x, at):
    i = int(at * SR)
    j = min(len(buf), i + len(x))
    if i < len(buf):
        buf[i:j] += x[: j - i]


# ---------------------------------------------------------------- baja: 2.6 s flourish
BPM = 132
beat = 60 / BPM
baja = np.zeros(int(2.6 * SR))
# D major pentatonic-ish wedding phrase (D=62): a run up, a held top note with a bend down
phrase = [(74, 0.5), (76, 0.5), (78, 0.5), (81, 0.5), (78, 0.25), (76, 0.25), (78, 1.0), (74, 1.5)]
t0 = 0.0
for midi, b in phrase:
    d = b * beat
    place(baja, 0.55 * sahanai(midi, d * 1.02, bend=-0.02 if b >= 1.0 else 0.0), t0)
    t0 += d
for k in range(int(2.6 / beat)):
    place(baja, 0.9 * drum(110, 58, 0.4, 0.2, 0.2), k * beat)  # damaha on every beat
    place(baja, 0.35 * drum(320, 190, 0.15, 0.4, 0.06), k * beat + beat / 2)  # tyamko on the off-beat
    place(baja, 0.22 * cymbal(0.3), k * beat + beat / 2)  # jhyali
fade = np.ones(len(baja))
fade[-int(0.5 * SR):] = np.linspace(1, 0, int(0.5 * SR))
save("baja", baja * fade)

# ---------------------------------------------------------------- bed: light groove
N = int(bed_len * SR)
bed = np.zeros(N)
BPM2 = 100
b2 = 60 / BPM2
CH = [[62, 66, 69], [59, 62, 66], [55, 59, 62], [57, 61, 64]]  # D, Bm, G, A
n_bars = int(np.ceil(bed_len / (4 * b2)))
for bar in range(n_bars):
    chord = CH[bar % 4]
    t_bar = bar * 4 * b2
    # soft pad
    n = int(4 * b2 * SR) + int(0.3 * SR)
    t = np.arange(n) / SR
    e = np.minimum(1, t / 0.5) * np.minimum(1, np.maximum(0, (4 * b2 + 0.3 - t) / 0.4))
    pad = np.zeros(n)
    for mm in chord:
        for det in (-0.12, 0.12):
            pad += np.sin(2 * np.pi * hz(mm) * (1 + det / 100) * t + rng.uniform(0, 6))
    place(bed, 0.05 * band(pad * e, 0, 1800), t_bar)
    # bass on 1 and 3
    for k in (0, 2):
        place(bed, 0.22 * pluck(chord[0] - 24, 1.2), t_bar + k * b2)
    # plucks: a little pentatonic figure on the 8ths
    fig = [chord[0] + 12, chord[1] + 12, chord[2] + 12, chord[1] + 12, chord[0] + 12, chord[2], chord[1] + 12, chord[2] + 12]
    for k, mm in enumerate(fig):
        if k in (1, 3, 5, 6):
            place(bed, 0.07 * pluck(mm, 0.45), t_bar + k * b2 / 2)
    # madal-like drum: low "dhin" on 1 and the "and" of 2, high "ta" on 2 and 4
    for at in (0, 1.5, 2.5):
        place(bed, 0.28 * drum(150, 85, 0.3, 0.12, 0.13), t_bar + at * b2)
    for at in (1, 3):
        place(bed, 0.16 * drum(520, 330, 0.12, 0.5, 0.04), t_bar + at * b2)
    for at in (0.5, 2, 3.5):
        place(bed, 0.06 * cymbal(0.18), t_bar + at * b2)
fade = np.ones(N)
fade[: int(0.6 * SR)] = np.linspace(0, 1, int(0.6 * SR))
fade[-int(1.5 * SR):] = np.linspace(1, 0, int(1.5 * SR))
save("bed", bed * fade, peak=0.7)

# ---------------------------------------------------------------- paper: page turn
n = int(0.55 * SR)
t = np.arange(n) / SR
noise = rng.standard_normal(n)
flutter = 0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 22 * t * (1 - t)))
shape = np.exp(-((t - 0.18) / 0.12) ** 2) + 0.5 * np.exp(-((t - 0.4) / 0.05) ** 2)
paper = band(noise, 900, 7000) * flutter * shape
save("paper", paper, peak=0.8)

# ---------------------------------------------------------------- brand: rise + two bells
n = int(1.4 * SR)
t = np.arange(n) / SR
rise = band(rng.standard_normal(n), 600, 5000) * np.clip(t / 0.25, 0, 1) * np.exp(-np.maximum(0, t - 0.25) / 0.06) * 0.5
brand = rise.copy()
for midi, at, lv in [(86, 0.24, 0.6), (93, 0.36, 0.5)]:
    m = np.zeros(n)
    k = np.arange(n - int(at * SR)) / SR
    f0 = hz(midi)
    bell = np.sin(2 * np.pi * f0 * k + 1.6 * np.sin(2 * np.pi * f0 * 2.4 * k) * np.exp(-k / 0.25)) * np.exp(-k / 0.5)
    m[int(at * SR):] = bell
    brand += lv * m
save("brand", brand, peak=0.85)
print("baja, bed, paper, brand ->", out_dir)
