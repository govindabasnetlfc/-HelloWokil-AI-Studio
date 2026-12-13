# Soft music bed for the Safe Nepal reel (synthesized, no samples), adapted from tools/er-music-bed.py:
# the problem, a warmer C–G–Am–F with a quiet pluck for the solution, a calm F→C close for the end.
# Ducked under the voice from words.json. Section frames below are for the current take (QUEST is
# "भयो भने", where the chords drop out for "जिम्मेवार को हो?").
# Usage: python3 er-music-bed.py src/reels/emergency-response/words.json public/reels/emergency-response/audio/bed.wav
import json, sys, wave
import numpy as np
words, out = sys.argv[1], sys.argv[2]
SR = 48000
W = json.load(open(words))["words"]
# the reel opens on the real protest chant: the narrator's shout is left out and the take starts 1.0 s later
W = [dict(x, s=x["s"] + 1.0, e=x["e"] + 1.0) for x in W if x["s"] >= 1.95]
FPS = 30
TURN, TODAY, QUEST, GOVT, ENDING, BACK, VEND, END, TOTAL = 1317, 1370, 2848, 3058, 3058, 3256, 3546, 3550, 3598
T = TOTAL / FPS
N = int(T * SR)
t = np.arange(N) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def pad(notes, a, b, gain=1.0, bright=0.25):
    """notes: midi list; a..b seconds; slow attack/release; detuned sines + a touch of 2nd harmonic"""
    y = np.zeros(N)
    i0, i1 = int(a * SR), min(N, int(b * SR))
    tt = t[i0:i1] - a
    L = b - a
    env = np.minimum(1, tt / 1.6) * np.minimum(1, (L - tt) / 1.8)
    env = np.clip(env, 0, 1) ** 1.5
    for k, m in enumerate(notes):
        f = hz(m)
        s = 0
        for d in (-0.12, 0.0, 0.13):
            ph = 2 * np.pi * f * (1 + d / 100) * tt + k
            s = s + np.sin(ph) + bright * 0.35 * np.sin(2 * ph) + bright * 0.12 * np.sin(3 * ph)
        y[i0:i1] += s / 3 * env * (0.9 if m < 52 else 0.55)
    return y * gain

def pluck(m, a, gain=1.0):
    y = np.zeros(N)
    i0 = int(a * SR); L = int(1.6 * SR); i1 = min(N, i0 + L)
    tt = t[i0:i1] - a
    f = hz(m)
    env = np.exp(-tt * 3.2) * np.minimum(1, tt / 0.004)
    y[i0:i1] = (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(4 * np.pi * f * tt) * np.exp(-tt * 6)) * env * gain
    return y

y = np.zeros(N)
s = lambda fr: fr / FPS
# problem: A minor, slow, low (A2 E3 A3 C4), a second chord F (F2 C3 A3) for movement
a, b = 0.0, s(TURN) + 1.0
seg = [(a + i * 8, min(b, a + i * 8 + 9.5), ([45, 52, 57, 60] if i % 2 == 0 else [41, 48, 57, 60])) for i in range(int((b - a) // 8) + 1)]
for x0, x1, ns in seg:
    if x1 - x0 > 2: y += pad(ns, x0, x1, 0.55, 0.15)
# solution: C – G – Am – F, 4 s each, with a quiet pluck in eighths (top voice)
CH = [[48, 55, 60, 64], [43, 50, 59, 62], [45, 52, 57, 60], [41, 48, 57, 60]]
ARP = [[72, 67, 64, 67], [71, 67, 62, 67], [69, 64, 60, 64], [69, 65, 60, 65]]
a, b = s(TODAY) - 1.0, s(QUEST) + 0.6
k = 0; x = a
while x < b - 1:
    ch = CH[k % 4]
    y += pad(ch, x, min(b, x + 4.6), 0.5, 0.3)
    for j in range(8):
        tj = x + 0.25 + j * 0.47
        if tj < b - 0.5 and s(TODAY) + 1 < tj: y += pluck(ARP[k % 4][j % 4], tj, 0.10)
    k += 1; x += 4.0
# "जिम्मेवार को हो?": the chords drop away; a low A drone swells under the question
y += pad([33, 40, 45], s(QUEST), s(GOVT) + 0.9, 0.7, 0.05)
# government: back to a quiet A minor until the ending
y += pad([45, 52, 57, 60], s(GOVT) - 0.2, s(ENDING) + 0.8, 0.42, 0.12)
# ending: calm F → C, then a soft resolution under the logo
y += pad([41, 48, 57, 60, 65], s(ENDING) - 0.5, s(BACK) + 1.5, 0.48, 0.12)
y += pad([48, 55, 60, 64, 67], s(BACK), T, 0.5, 0.2)
for j, m in enumerate([72, 76, 79, 84]):
    y += pluck(m, s(END) + 0.15 + j * 0.22, 0.09)

# ducking under the voice: −10 dB while words are spoken (smoothed)
duck = np.ones(N)
for w in W:
    i0, i1 = int((w["s"] - 0.08) * SR), int((w["e"] + 0.12) * SR)
    duck[max(0, i0):min(N, i1)] = 10 ** (-10 / 20)
k = int(0.25 * SR)
ker = np.ones(k) / k
duck = np.convolve(duck, ker, mode="same")
y *= duck
# gentle low-pass (one-pole) to keep it soft
alpha = np.exp(-2 * np.pi * 3200 / SR)
z = np.empty_like(y); acc = 0.0
for i in range(0, N, 48000):
    seg = y[i:i + 48000]
    out_seg = np.empty_like(seg)
    for j, v in enumerate(seg):
        acc = (1 - alpha) * v + alpha * acc
        out_seg[j] = acc
    z[i:i + 48000] = out_seg
y = z
y = y / (np.max(np.abs(y)) + 1e-9) * 0.5
st = np.stack([y, y * 0.98 + np.roll(y, 240) * 0.02], axis=1)
pcm = (st * 32767).astype(np.int16)
with wave.open(out, "wb") as wf:
    wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes(pcm.tobytes())
print("ok", out, round(T, 2), "s")
