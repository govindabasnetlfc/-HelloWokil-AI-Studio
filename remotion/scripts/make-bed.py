"""Low instrumental bed made from scratch (no samples, no licences), ducked under the voice.

    python3 scripts/make-bed.py <voice.mp3> <voice_offset_sec> <total_sec> <out.wav>

Dm - Bb - F - C at 100 bpm (one chord per 2.4 s bar): a soft detuned pad, a sub bass and a
quiet pluck on the off-beats. The last bars resolve on F. Level: about 20 dB under the voice
while it speaks, about 6 dB louder in the gaps (and before the voice starts), smooth fades.
"""
import subprocess
import sys

import numpy as np

voice_path, offset, total, out = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4]
SR = 48000
N = int(total * SR)
t = np.arange(N) / SR
BAR = 2.4

def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)

# MIDI chords: Dm, Bb, F, C; final bars F major.
CHORDS = [[50, 53, 57, 62], [46, 50, 53, 58], [41, 45, 48, 53], [48, 52, 55, 60]]
n_bars = int(np.ceil(total / BAR))
prog = [CHORDS[i % 4] for i in range(n_bars)]
prog[-2:] = [[41, 45, 48, 53], [41, 45, 48, 57]]

def lowpass(x, cutoff):
    """One-pole low-pass (plain loop; about two seconds for a 40 s bed)."""
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc = (1 - a) * v + a * acc
        y[i] = acc
    return y

pad = np.zeros(N)
bass = np.zeros(N)
pluck = np.zeros(N)
rng = np.random.default_rng(7)
for b, chord in enumerate(prog):
    s0 = int(b * BAR * SR)
    s1 = min(N, int((b + 1) * BAR * SR) + int(0.4 * SR))
    tt = t[s0:s1] - b * BAR
    env = np.minimum(1, tt / 0.6) * np.minimum(1, np.maximum(0, (BAR + 0.4 - tt) / 0.5))
    for m in chord:
        f = hz(m + 12)
        for det in (-0.15, 0.15):
            ph = 2 * np.pi * f * (1 + det / 100) * tt + rng.uniform(0, 6.28)
            pad[s0:s1] += env * (np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.15 * np.sin(3 * ph)) / 8
    fb = hz(chord[0] - 12)
    bass[s0:s1] += env * np.sin(2 * np.pi * fb * tt) * 0.5
    # off-beat plucks (8ths 2, 4, 6, 8), notes from the chord
    for k, step in enumerate((1, 3, 5, 7)):
        p0 = s0 + int(step * BAR / 8 * SR)
        if p0 >= N:
            continue
        p1 = min(N, p0 + int(0.5 * SR))
        pt = t[p0:p1] - t[p0]
        f = hz(chord[(k + b) % 4] + 24)
        pluck[p0:p1] += np.sin(2 * np.pi * f * pt) * np.exp(-pt * 9) * 0.22 + np.sin(4 * np.pi * f * pt) * np.exp(-pt * 14) * 0.05

pad = lowpass(pad, 1800)
mix = 0.55 * pad + 0.5 * bass + 0.45 * pluck

# Voice envelope (50 ms RMS), shifted by the offset, for ducking.
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", voice_path, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
v = np.frombuffer(raw, dtype=np.float32)
win = int(0.05 * SR)
rms = np.sqrt(np.convolve(v.astype(np.float64) ** 2, np.ones(win) / win, mode="same"))
speaking = (rms > 0.02).astype(float)
gate = np.zeros(N)
o = int(offset * SR)
gate[o:o + len(speaking)] = speaking[: max(0, min(len(speaking), N - o))]
# hold 0.25 s and smooth (attack/release about 0.15 s)
hold = int(0.25 * SR)
gate = np.convolve(gate, np.ones(hold), mode="same") > 0
gain_db = np.where(gate, -6.0, 0.0)
k = int(0.15 * SR)
gain_db = np.convolve(gain_db, np.ones(k) / k, mode="same")
mix *= 10 ** (gain_db / 20)

# Fades and level: peak about -18 dBFS.
fade_in = np.minimum(1, t / 0.25)
fade_out = np.minimum(1, np.maximum(0, (total - t) / 1.6))
mix *= fade_in * fade_out
mix *= 10 ** (-18 / 20) / max(1e-9, np.max(np.abs(mix)))
stereo = np.stack([mix, np.roll(mix, int(0.012 * SR))], axis=1)
pcm = (np.clip(stereo, -1, 1) * 32767).astype("<i2").tobytes()
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-", out], input=pcm, check=True)
print(f"wrote {out}: {total:.2f}s")
