#!/usr/bin/env python3
"""Opening film sound sample: places one take's nine lines on the film's beats, puts each line in its
place (room, stairs, open air) and adds the action sounds. python3 opening.py <voice dir> <out.wav>
The voice is never sped up; only the gaps between lines follow the film."""
import json, subprocess, sys
import numpy as np, wave
SR = 48000
N = "public/narration/internet-4g/v2/"
SFX = "public/sfx/"

def load(p, sr=SR):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).copy()

def lines(d):
    """[(start, end)] of the nine paragraphs, without the [tags]"""
    a = json.load(open(d + "/alignment.json")); t = "".join(a["characters"])
    st, en = a["character_start_times_seconds"], a["character_end_times_seconds"]
    out, i = [], 0
    for para in t.split("\n\n"):
        j = t.index(para, i); keep, tag = [], False
        for k in range(j, j + len(para)):
            if t[k] == "[": tag = True
            if not tag and not t[k].isspace(): keep.append(k)
            if t[k] == "]": tag = False
        out.append((st[keep[0]], en[keep[-1]])); i = j + len(para)
    return out

def norm(x, tgt=-19.0):
    h = 240; n = len(x) // h; r = np.sqrt((x[: n * h].reshape(n, h) ** 2).mean(1) + 1e-12); r = r[20 * np.log10(r) > -42]
    return x * 10 ** ((tgt - 20 * np.log10(np.sqrt((r ** 2).mean()))) / 20)

def space(x, rt, wet, seed=3):
    """a small natural room: early reflections and a short dark tail"""
    if wet == 0: return x
    rng = np.random.default_rng(seed); n = int(rt * SR); t = np.arange(n) / SR
    ir = rng.standard_normal(n) * 10 ** (-3 * t / rt)
    ir = np.convolve(ir, np.ones(9) / 9, "same"); ir[: int(0.004 * SR)] = 0
    ir /= np.sqrt((ir ** 2).sum())
    m = len(x) + n; k = 1 << (m - 1).bit_length()
    w = np.fft.irfft(np.fft.rfft(x, k) * np.fft.rfft(ir, k), k)[:m]
    w[: len(x)] = x + wet * w[: len(x)]; w[len(x):] *= wet
    return w

# line starts are "gap after the previous line" in seconds, so every voice keeps its own pace
# (the waits before lines 4, 6 and 8 are Loading, the walk to the balcony, and the stairs)
GAPS = [0.2, 0.75, 0.65, 1.75, 0.4, 2.5 - 23 / 30, 0.4, 1.75, 0.6, 0.55]
SPACE = [(0.28, 0.16)] * 5 + [(0.1, 0.0), (0.7, 0.30), (0.1, 0.0), (0.1, 0.0)]

def build(d):
    x = norm(load(d + "/audio.mp3")); L = lines(d); T, t, seg = [], 0.0, []
    for i, (a, b) in enumerate(L):
        a0 = max(0, a - 0.04); lim = L[i + 1][0] - 0.03 if i + 1 < len(L) else len(x) / SR
        b0 = min(b + 0.12, lim); s = x[int(a0 * SR): int(b0 * SR)].copy(); f = int(0.01 * SR)
        s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f)
        t += GAPS[i]; T.append((t, t + b0 - a0)); t += b0 - a0; seg.append(space(s, *SPACE[i]))
    return T, seg

if __name__ == "__main__":
    d, out = sys.argv[1], sys.argv[2]
    T, seg = build(d)
    ask = norm(load(N + "ask/audio.mp3")); A = lines(N + "ask")[0]
    ask = ask[int(max(0, A[0] - 0.04) * SR): int((A[1] + 0.2) * SR)]
    t_ask = T[-1][1] + GAPS[9]; total = t_ask + len(ask) / SR + 0.6
    y = np.zeros(int(total * SR) + SR)
    def put(s, t, g=1.0):
        k = int(max(0, t) * SR); s = s[: max(0, len(y) - k)]; y[k: k + len(s)] += g * s
    for (a, _), s in zip(T, seg): put(s, a)
    put(ask, t_ask)
    def fx(n, t, g, ln=None, fade=0.05, skip=0.0, inn=0.0):
        s = load(SFX + n + ".wav")[int(skip * SR):]
        if ln:
            while len(s) < ln * SR: s = np.concatenate([s, s])
            s = s[: int(ln * SR)]
        k = int(min(fade, len(s) / SR / 2) * SR); s[-k:] *= np.linspace(1, 0, k)
        if inn: j = int(inn * SR); s[:j] *= np.linspace(0, 1, j)
        put(s, t, g)
    off = T[0][1] - 0.02; door = T[4][1] + 0.55; bal = door + 0.5; st = T[6][0] - 0.1; roof = T[7][0] - 1.0
    fx("internet-4g/office-ambience-murmur-keys", 0, 0.28, off, 0.01)
    fx("internet-4g/light-switch-off-click", off, 0.5); fx("loadshedding/switch-off", off, 0.34); fx("internet-4g/motor-wind-down-power-off", off + 0.03, 0.2, 2.0, 0.6)
    fx("internet-4g/room-tone-low", off, 0.06, door - off, 0.3)
    fx("internet-4g/phone-tap-select", T[2][0] + 0.9, 0.10)
    fx("internet-4g/phone-tap-soft-tone", T[2][1] + 0.4, 0.10); fx("internet-4g/phone-tap-soft-tone", T[2][1] + 1.3, 0.10)
    fx("internet-4g/chair-wood-squeak", T[4][0] + 0.3, 0.10)
    fx("internet-4g/footsteps-hard-floor-echo", T[4][1] - 0.2, 0.55, 1.1, 0.2)
    fx("internet-4g/sliding-door-light-open", door, 0.15)
    fx("internet-4g/city-traffic-distant-ambience", bal, 0.13, st - bal + 0.6, 0.5, inn=0.4)
    fx("internet-4g/footsteps-hard-floor-echo", st + 0.5, 0.95, roof - st - 0.4, 0.25)
    fx("internet-4g/rooftop-wind-ambience", roof, 0.11, t_ask - roof + 0.3, 0.6, inn=0.4)
    fx("internet-4g/city-traffic-distant-ambience", roof, 0.09, t_ask - roof + 0.3, 0.6, inn=0.4)
    y = y[: int(total * SR)]; y *= 10 ** (3 / 20); y = np.tanh(y * 1.05) / 1.05; y *= min(1, 0.89 / np.abs(y).max())
    with wave.open(out, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype("<i2").tobytes())
    print(d.split("/")[-1], "%.1f s |" % total, " ".join("%.1f" % a for a, _ in T), "| ask %.1f" % t_ask)
