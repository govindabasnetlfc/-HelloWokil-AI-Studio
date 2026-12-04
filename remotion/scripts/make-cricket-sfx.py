"""Sounds for the cricket fan reel, made from scratch with numpy (no samples, no licences).

    python3 scripts/make-cricket-sfx.py <out_dir> <crowd_seconds>

bat-soft.wav  a soft push into the gap (wood on leather, short)
bat-hard.wav  a full swing (brighter crack, longer ring)
key.wav       one phone keyboard tap
crowd.wav     a stadium crowd bed: murmur of many voices, a little hiss, two soft swells.
              The reel sets its level and fades it (it disappears on "भन्न छाड्छन्").
"""
import sys
import wave

import numpy as np

out, crowd_sec = sys.argv[1], float(sys.argv[2])
SR = 48000
rng = np.random.default_rng(20261204)


def save(name, x, stereo_spread=0.0):
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.5  # peaks at -6 dBFS
    if stereo_spread:
        d = int(stereo_spread * SR)
        l, r = x, np.concatenate([np.zeros(d), x[:-d]]) if d else x
        st = np.stack([l, r], axis=1)
    else:
        st = np.stack([x, x], axis=1)
    pcm = (st * 32767).astype("<i2")
    with wave.open(f"{out}/{name}", "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def band(x, lo, hi):
    """Band-pass by FFT mask with soft edges."""
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    m = 1 / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4)
    return np.fft.irfft(X * m, len(x))


def env(n, attack, decay):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(attack, 1e-4)) * np.exp(-t / decay)


def bat(hard):
    n = int(SR * (0.5 if hard else 0.32))
    t = np.arange(n) / SR
    x = np.zeros(n)
    # wooden body modes
    for f0, a, d in ([(980, 1.0, 0.05), (1630, 0.7, 0.035), (2480, 0.45, 0.025), (3900, 0.25, 0.012)] if hard
                     else [(860, 1.0, 0.035), (1420, 0.55, 0.025), (2200, 0.3, 0.015)]):
        x += a * np.sin(2 * np.pi * f0 * t + rng.uniform(0, 6)) * np.exp(-t / d)
    # leather thump and the contact click
    x += (1.1 if hard else 0.8) * np.sin(2 * np.pi * 170 * t) * np.exp(-t / 0.03)
    click = band(rng.standard_normal(n), 1500, 9000) * env(n, 0.0002, 0.003 if hard else 0.002)
    x += (1.4 if hard else 0.7) * click
    if hard:  # a little air after the crack
        x += 0.12 * band(rng.standard_normal(n), 800, 5000) * env(n, 0.005, 0.12)
    return x * np.minimum(1, t / 0.0005)


def key():
    n = int(SR * 0.06)
    t = np.arange(n) / SR
    x = 0.6 * band(rng.standard_normal(n), 2500, 9000) * env(n, 0.0002, 0.004)
    x += 0.5 * np.sin(2 * np.pi * 320 * t) * np.exp(-t / 0.012)
    x += 0.2 * np.sin(2 * np.pi * 2900 * t) * np.exp(-t / 0.008)
    return x


def crowd(sec):
    n = int(SR * sec)
    t = np.arange(n) / SR
    x = np.zeros(n)
    # many distant voices: noise through a vowel-like band, opened and closed at syllable rate
    for _ in range(60):
        c = rng.uniform(350, 1400)
        v = band(rng.standard_normal(n), c * 0.7, c * 1.4)
        rate = rng.uniform(2.5, 6.0)
        syl = np.clip(np.sin(2 * np.pi * rate * t + rng.uniform(0, 6)) + rng.uniform(-0.2, 0.6), 0, None)
        talk = np.clip(np.sin(2 * np.pi * rng.uniform(0.05, 0.2) * t + rng.uniform(0, 6)) + 0.3, 0, 1)
        x += v * syl * talk * rng.uniform(0.4, 1.0)
    x /= np.std(x) + 1e-9
    hiss = band(rng.standard_normal(n), 200, 5000)
    x += 0.35 * hiss / (np.std(hiss) + 1e-9)
    # two soft swells (a cheer somewhere in the ground)
    for at in (sec * 0.28, sec * 0.74):
        sw = band(rng.standard_normal(n), 500, 3500)
        x += 0.9 * sw / (np.std(sw) + 1e-9) * np.exp(-((t - at) / 0.9) ** 2)
    fade = np.minimum(1, np.minimum(t / 0.5, (sec - t) / 0.5))
    return x * fade


save("bat-soft.wav", bat(False))
save("bat-hard.wav", bat(True))
save("key.wav", key())
save("crowd.wav", crowd(crowd_sec), stereo_spread=0.011)
print("wrote bat-soft.wav, bat-hard.wav, key.wav, crowd.wav to", out)
