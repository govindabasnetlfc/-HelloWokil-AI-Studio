#!/usr/bin/env python3
"""Sound for the snooker "STRESS LEVEL" reel (numpy only), v2.

v2 (feedback: music too loud, original clip audio audible, counting too loud):
* NO continuous clip audio. Every shot gets its own clean, tight sounds placed on the exact frame:
  cue tip, ball-to-ball clack, pocket entry and the drop into the net.
  - Where a shot's own cue tip or net drop is too quiet / noisy, the cleanest recording of the same kind
    from the other clips is used instead, pitch and level matched to the shot.
  - Clacks are processed exactly as in v1 (user feedback on v2: the clack sounded like glass): the shot's own
    recording with its natural room tail, attack lightly enhanced, simple level gate. No synthetic tick layer.
  - A tiny synthesized "thup" marks the pocket entry.
* Music: soft, warm and low (pad + felt-piano plucks), well under the snooker sounds.
* Meter / counting sounds: very quiet, just a soft tick on each pot.
Usage: python3 mix.py CLEAN_WAV_DIR OUT_WAV
"""
import json, os, re, subprocess, sys, wave
import numpy as np

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
TL = json.load(open(os.path.join(HERE, "..", "..", "src", "reels", "snooker-stress", "timeline.json")))
FPS = TL["fps"]
TOTAL = TL["totalFrames"] / FPS
rng = np.random.default_rng(11)
CLEAN_DIR, OUT = sys.argv[1], sys.argv[2]
N = int(TOTAL * SR)
sfx = np.zeros((N, 2))
mus = np.zeros((N, 2))
ui = np.zeros((N, 2))

# Real event times in each source clip (audio transients, checked against the picture).
SRC = {
    "IMG_9536": dict(cue=1.700, coll=2.176, drop=2.416),
    "IMG_9545": dict(cue=0.654, coll=1.534, drop=1.900),
    "IMG_9515": dict(cue=2.144, coll=2.646, drop=3.650),
    "IMG_9522": dict(cue=4.862, coll=4.898, drop=6.010),
    "IMG_9490": dict(cue=3.990, coll=4.524, drop=5.468),
    "IMG_9495": dict(cue=2.538, coll=2.872, drop=3.508),
    "IMG_9492": dict(cue=2.604, coll=3.576, drop=4.618),
    "IMG_9493": dict(cue=4.420, coll=5.022, drop=5.546),
}
# Which recording to use for each shot's cue tip and net drop (own when clean enough).
CUE_SRC = {"IMG_9536": "IMG_9536", "IMG_9545": "IMG_9545", "IMG_9515": "IMG_9515", "IMG_9522": "IMG_9522",
           "IMG_9490": ("IMG_9045", 3.815), "IMG_9495": "IMG_9495", "IMG_9492": "IMG_9492", "IMG_9493": ("IMG_9045", 3.815)}
DROP_SRC = {"IMG_9536": "IMG_9536", "IMG_9545": ("IMG_9536", 2.416), "IMG_9515": "IMG_9515", "IMG_9522": ("IMG_9492", 4.618),
            "IMG_9490": "IMG_9490", "IMG_9495": ("IMG_9490", 5.468), "IMG_9492": "IMG_9492", "IMG_9493": "IMG_9493"}

_cache = {}
CLEAN_LAG = 1200


def load(clip):
    if clip not in _cache:
        w = wave.open(os.path.join(CLEAN_DIR, clip + ".wav"))
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
        # the cleaned files (afftdn) run exactly 1200 samples (25 ms) late against the original clips:
        # measured by cross-correlation for every clip used, so trim it to put each hit on its frame
        _cache[clip] = x[CLEAN_LAG:]
    return _cache[clip]


def pan_gains(p):
    ang = (np.clip(p, -1, 1) + 1) * np.pi / 4
    return np.cos(ang) * 1.4142, np.sin(ang) * 1.4142


def place(buf, x, t, gain=1.0, pan=0.0):
    i = int(round(t * SR))
    if len(x) == 0 or i >= N:
        return
    if i < 0:
        x = x[-i:]; i = 0
    x = x[: N - i]
    if x.ndim == 1:
        l, r = pan_gains(pan)
        buf[i:i + len(x), 0] += x * gain * l
        buf[i:i + len(x), 1] += x * gain * r
    else:
        buf[i:i + len(x)] += x * gain


def fft_filter(x, lo=None, hi=None, order=4):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    m = np.ones_like(f)
    if lo:
        m *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1)) ** order)
    if hi:
        m *= 1 / np.sqrt(1 + (f / hi) ** order)
    return np.fft.irfft(X * m, len(x))


def spectral_gate(x, noise, strength=2.0):
    """STFT gate using a noise profile from just before the event (removes room tone and voices)."""
    n = 512; hop = 128
    win = np.hanning(n)
    def stft(s):
        s = np.pad(s, (n, n))
        frames = [np.fft.rfft(s[i:i + n] * win) for i in range(0, len(s) - n, hop)]
        return np.array(frames)
    prof = np.median(np.abs(stft(noise)), 0) + 1e-9
    S = stft(x)
    mag = np.abs(S)
    mask = np.clip(1 - strength * prof / (mag + 1e-9), 0.0, 1.0) ** 1.5
    # smooth mask over time to avoid musical noise
    k = np.array([0.25, 0.5, 0.25])
    mask = np.apply_along_axis(lambda m: np.convolve(m, k, mode="same"), 0, mask)
    Y = S * mask
    out = np.zeros(len(x) + 2 * n)
    norm = np.zeros(len(x) + 2 * n)
    for j, fr in enumerate(Y):
        i = j * hop
        out[i:i + n] += np.fft.irfft(fr, n) * win
        norm[i:i + n] += win ** 2
    out = out / np.maximum(norm, 1e-6)
    return out[n:n + len(x)]


def cut(clip, t, pre, post, fade_frac=0.55):
    a = load(clip)
    i0, i1 = int((t - pre) * SR), int((t + post) * SR)
    x = a[max(0, i0):i1].copy()
    noise = a[max(0, i0 - int(0.35 * SR)): max(0, i0 - int(0.03 * SR))]
    if len(noise) > 2048:
        x = spectral_gate(x, noise)
    n = len(x)
    e = np.ones(n)
    a_n = int(0.002 * SR)
    e[:a_n] = np.linspace(0, 1, a_n)
    f0 = int(n * (1 - fade_frac))
    e[f0:] = np.exp(-np.linspace(0, 5, n - f0))
    x = x * e
    return x / (np.abs(x).max() + 1e-9)


def repitch(x, ratio):
    idx = np.arange(0, len(x) - 1, ratio)
    return np.interp(idx, np.arange(len(x)), x)


def transient_boost(x, amount=1.6):
    """Emphasise the attack (crisper clack) without changing timing (as in v1)."""
    hp = fft_filter(x, lo=1800)
    e = np.abs(hp)
    k = int(0.004 * SR)
    e = np.convolve(e, np.ones(k) / k, mode="same")
    slow = np.convolve(e, np.ones(k * 8) / (k * 8), mode="same") + 1e-6
    g = np.clip(e / slow, 0, 4)
    return x + hp * (g - 1).clip(0) * (amount - 1) * 0.5


def level_gate(x, thr_db=-46, floor_db=-20):
    k = int(0.003 * SR)
    e = np.sqrt(np.convolve(x ** 2, np.ones(k) / k, mode="same")) + 1e-9
    db = 20 * np.log10(e)
    g = np.where(db > thr_db, 1.0, 10 ** (floor_db / 20))
    out = np.empty_like(g); st = g[0]
    for i in range(len(g)):
        st = g[i] if g[i] > st else st * 0.9995 + g[i] * 0.0005
        out[i] = st
    return x * out


def real_clack(clip, t, pre=0.012, post=0.26, fade_out=0.07):
    """v1 clack: the clip's own ball-to-ball hit with its natural body and room tail."""
    a = load(clip)
    a = a / (np.abs(a).max() + 1e-9) * 0.9
    x = a[int((t - pre) * SR): int((t + post) * SR)].copy()
    e = np.ones(len(x))
    na, nf = int(0.004 * SR), int(fade_out * SR)
    e[:na] = np.linspace(0, 1, na) ** 2
    e[-nf:] *= np.linspace(1, 0, nf) ** 2
    x = level_gate(transient_boost(x * e, 2.0))
    return x / (np.abs(x).max() + 1e-9)


def click(level=1.0, f=(3100, 4700, 6900), decay=(110, 160, 230)):
    """Synthesized phenolic-ball 'tick' used under the real clack for clarity."""
    n = int(0.05 * SR); t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * fi * t) * np.exp(-t * di) for fi, di in zip(f, decay))
    x[:24] += rng.standard_normal(24) * np.linspace(1, 0, 24)
    return x / np.abs(x).max() * level


def thup(level=1.0):
    """Ball entering the pocket leather: soft low-mid thud."""
    n = int(0.12 * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * (210 - 90 * t / 0.12) * t) * np.exp(-t * 38)
    x += fft_filter(rng.standard_normal(n), lo=300, hi=1800) * np.exp(-t * 60) * 0.25
    return x / np.abs(x).max() * level


def reverb(x, secs=1.4, mix=0.2, seed=3, bright=5000):
    r = np.random.default_rng(seed)
    n = int(secs * SR); t = np.arange(n) / SR
    irs = []
    for _ in range(2):
        ir = fft_filter(r.standard_normal(n), hi=bright) * np.exp(-t * 6.9 / secs)
        irs.append(ir / np.sqrt((ir ** 2).sum()))
    L = len(x) + n
    nfft = 1 << (L - 1).bit_length()
    out = np.zeros((L, 2))
    for ch in range(2):
        src = x[:, ch] if x.ndim == 2 else x
        out[:, ch] = np.fft.irfft(np.fft.rfft(src, nfft) * np.fft.rfft(irs[ch], nfft), nfft)[:L]
    dry = np.zeros_like(out)
    if x.ndim == 2:
        dry[: len(x)] = x
    else:
        dry[: len(x), 0] = x; dry[: len(x), 1] = x
    return dry * (1 - mix) + out * mix


# ---------------------------------------------------------------- snooker sounds, shot by shot
segs = TL["segments"]
seg = {s["id"]: s for s in segs}
pots = [s for s in segs if s["role"] == "pot"]
pot_times = []
for i, s in enumerate(pots):
    clip = s["clip"]
    ev = SRC[clip]
    power = s.get("power", 0.8)
    px = s["pocket"][0] * 2 - 1           # stereo position of the pocket
    t_cue, t_coll, t_pot = s["cue"], s["coll"], s["pot"]
    t_drop = s.get("drop") or (t_pot + 0.4)
    pot_times.append(t_pot)
    # cue tip (player is far, roughly centre)
    cs = CUE_SRC[clip]
    if isinstance(cs, tuple):
        x = repitch(cut(cs[0], cs[1], 0.004, 0.07), 1.0 + 0.03 * (i % 3 - 1))
    else:
        x = cut(cs, ev["cue"], 0.004, min(0.07, ev["coll"] - ev["cue"] - 0.006))
    place(sfx, x, t_cue - 0.004, 0.45 + 0.25 * power, 0.05)
    # ball-to-ball clack: this shot's own recording, natural, as in v1 (no synthetic layer)
    x = real_clack(clip, ev["coll"])
    place(sfx, x, t_coll - 0.012, 0.75 + 0.25 * power, 0.0)
    # pocket: leather thup on the visual entry, then the net drop
    place(sfx, thup(0.28), t_pot, 1.0, px * 0.8)
    ds = DROP_SRC[clip]
    if isinstance(ds, tuple):
        x = repitch(cut(ds[0], ds[1], 0.006, 0.26), 1.0 + 0.04 * ((i * 7) % 3 - 1))
    else:
        x = cut(clip, ev["drop"], 0.006, 0.26)
    drop = x * 0.62
    if s.get("slowFrom") is not None:
        drop = reverb(drop, 1.1, 0.22)  # a little air on the slow-motion pots
    place(sfx, drop, t_drop - 0.006, 1.0, px * 0.8)

# ---------------------------------------------------------------- synth helpers (soft)
def midi(m):
    return 440 * 2 ** ((m - 69) / 12)


def env_ar(n, a, d):
    e = np.ones(n)
    na, nd = int(a * SR), int(d * SR)
    if na:
        e[:na] = np.linspace(0, 1, na) ** 2
    if nd:
        e[-nd:] *= np.linspace(1, 0, nd) ** 2
    return e


def pad(freqs, d, level=0.1, attack=0.8, release=1.0, bright=1400):
    n = int(d * SR); t = np.arange(n) / SR
    L = np.zeros(n); R = np.zeros(n)
    for f in freqs:
        for k, dt in enumerate((-0.003, 0.003)):
            ph = rng.uniform(0, 6.28)
            w = sum(np.sin(2 * np.pi * f * (1 + dt) * h * t + ph * h) / (h ** 1.6) for h in range(1, 6))
            (L if k == 0 else R)[:] += w
    st = np.stack([fft_filter(L, hi=bright), fft_filter(R, hi=bright)], 1)
    st /= (np.abs(st).max() + 1e-9)
    return st * env_ar(n, attack, release)[:, None] * level


def keys(f, d=1.6, level=0.1):
    """Felt-piano-like pluck: soft attack, warm harmonics."""
    t = np.arange(int(d * SR)) / SR
    x = (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t) * np.exp(-t * 4) + 0.08 * np.sin(6 * np.pi * f * t) * np.exp(-t * 7))
    x *= np.exp(-t * 2.6) * env_ar(len(t), 0.006, 0.2)
    return lp_soft(x, 2200) * level


def lp_soft(x, fc):
    return fft_filter(x, hi=fc, order=2)


def heartbeat(level=1.0):
    def thump(f0, f1, d, lv):
        t = np.arange(int(d * SR)) / SR
        f = f1 + (f0 - f1) * np.exp(-t * 30)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) * lv
    a, b = thump(68, 40, 0.3, 1.0), thump(60, 36, 0.32, 0.7)
    out = np.zeros(int(0.6 * SR))
    out[: len(a)] += a
    o = int(0.2 * SR); out[o: o + len(b)] += b
    return lp_soft(out, 500) * level


def tick(level=0.1, f=2600):
    n = int(0.012 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 500) * level


def bell(f, d=1.2, level=0.1):
    t = np.arange(int(d * SR)) / SR
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 3) + 0.3 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 8)
    return x * env_ar(len(t), 0.003, 0.1) * level


def whoosh(d, f0, f1, level=0.1, rev=False):
    n = int(d * SR)
    x = rng.standard_normal(n); out = np.zeros(n); chunk = 2048
    for i in range(0, n, chunk):
        fc = f0 * (f1 / f0) ** (i / n)
        out[i:i + chunk] = fft_filter(x[i:i + chunk], lo=fc * 0.6, hi=fc * 1.7)[: len(out[i:i + chunk])]
    e = np.sin(np.pi * np.linspace(0, 1, n)) ** 2 if not rev else np.linspace(0, 1, n) ** 3
    return out / (np.abs(out).max() + 1e-9) * e * level


# ---------------------------------------------------------------- music: soft and low
T_FIRST = pots[0]["cue"]
T_DROPOUT = seg["pot8_face"]["from"] / FPS
T_FINAL_CUE = pots[-1]["cue"]
T_RESOLVE = pots[-1]["pot"]
BEAT = 60 / 90

# intro: soft heartbeat and a low drone; a gentle rising tone while the meter fills (no ticking)
t = 0.2; period = 0.9
while t < T_FIRST - 0.5:
    place(mus, heartbeat(0.55 + 0.25 * min(1, t / 2.5)), t, 1.0)
    t += period; period = max(0.7, period * 0.95)
place(mus, pad([midi(33), midi(40)], T_FIRST + 0.3, 0.35, attack=1.0, release=0.4, bright=400), 0.0)
fill_a, fill_b = 18 / FPS, 108 / FPS
n = int((fill_b - fill_a) * SR); tt = np.arange(n) / SR
rise = np.sin(2 * np.pi * np.cumsum(np.linspace(220, 440, n)) / SR) * np.linspace(0, 1, n) ** 2
place(ui, lp_soft(rise, 1200) * 0.10, fill_a, 1.0)
place(mus, whoosh(0.9, 200, 2500, 0.10, rev=True), T_FIRST - 0.9, 1.0)

# groove from the first strike: pad chords + sparse felt-piano motif + soft sub on each bar
prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55, 60], [55, 59, 62]]
motif = [76, 72, 69, 72, 74, 71, 67, 71]
bass = [33, 29, 36, 31]
groove = np.zeros_like(mus)
t = T_FIRST; bar = 0
while t < T_DROPOUT - 0.1:
    d = min(4 * BEAT, T_DROPOUT - t)
    place(groove, pad([midi(n_) for n_ in prog[bar % 4]], d + 1.0, 0.55, attack=0.5, release=1.0, bright=1500), t)
    tb = np.arange(int((d + 0.5) * SR)) / SR
    sub = np.sin(2 * np.pi * midi(bass[bar % 4]) * tb) * np.exp(-tb * 1.2) * env_ar(len(tb), 0.03, 0.4)
    place(groove, sub * 0.35, t)
    for b in range(2):
        tk = t + b * 2 * BEAT
        if tk < T_DROPOUT - 0.3 and bar >= 1:
            place(groove, keys(midi(motif[(bar * 2 + b) % 8]), 1.8, 0.30), tk, 1.0, -0.25 + 0.5 * b)
    t += 4 * BEAT; bar += 1
groove = reverb(groove, 2.2, 0.32, bright=3500)[: N]
mus[: len(groove)] += groove[: N]
# before the final shot the music drops out: only a low drone and the heartbeat
place(mus, pad([midi(45), midi(52)], T_FINAL_CUE - T_DROPOUT + 0.6, 0.3, attack=1.2, release=0.6, bright=450), T_DROPOUT)
t = T_DROPOUT + 0.5
while t < T_FINAL_CUE - 0.8:
    place(mus, heartbeat(0.5), t, 1.0); t += 0.85
# resolve on the final pocket: warm A major bloom
end_len = TOTAL - T_RESOLVE
res = pad([midi(45), midi(57), midi(61), midi(64), midi(69)], end_len, 0.8, attack=0.25, release=2.0, bright=2600)
place(mus, reverb(res, 2.6, 0.35)[: int(end_len * SR)], T_RESOLVE + 0.05)
for i, m in enumerate([76, 81, 85]):
    place(mus, reverb(keys(midi(m), 2.2, 0.35), 2.4, 0.4), T_RESOLVE + 0.35 + i * 0.32, 1.0, -0.3 + 0.3 * i)

# ---------------------------------------------------------------- UI and transitions: quiet
for i, tp in enumerate(pot_times):
    place(ui, tick(1.0, 2300 + 120 * i), tp + 0.02, 1.0, 0.1)
    place(ui, bell(midi(81 + [0, 2, 4, 5, 7, 9, 11, 12][i]), 0.7, 0.35), tp + 0.05, 1.0, 0.1)
for s in segs:
    out = s.get("out")
    te = (s["from"] + s["frames"]) / FPS
    if out in ("whipH", "whipV"):
        place(ui, whoosh(0.3, 900, 5000, 0.5), te - 0.15, 1.0, -0.4 if out == "whipH" else 0)
    elif out == "pocketBlack":
        place(ui, whoosh(0.45, 2500, 250, 0.45), te - 0.3, 1.0)
    elif out == "zoomThrough":
        place(ui, whoosh(0.4, 400, 4000, 0.45, rev=True), te - 0.35, 1.0)
    elif out == "flash":
        place(ui, reverb(bell(midi(88), 0.6, 0.4), 1.5, 0.5)[: int(1.2 * SR)], te - 0.02, 1.0, 0.2)
    elif out == "cueWipe":
        place(ui, whoosh(0.25, 1500, 6000, 0.4), te - 0.12, 1.0, 0.4)
satisfaction = TL.get("satStart")
if satisfaction:
    place(ui, reverb(whoosh(0.9, 600, 7000, 0.35), 1.6, 0.4)[: int(2.2 * SR)], satisfaction / FPS, 1.0)

# ---------------------------------------------------------------- balance + master
def rms_db(x):
    return 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-12)


def limiter(x, reduce_db, look=0.0015, release=0.05):
    peak = np.abs(x).max() + 1e-9
    c = peak * 10 ** (-reduce_db / 20)
    a = np.abs(x).max(1)
    g = np.minimum(1.0, c / (a + 1e-12))
    L = int(look * SR)
    from numpy.lib.stride_tricks import sliding_window_view
    gmin = sliding_window_view(np.concatenate([g, np.ones(L)]), L + 1).min(1)[: len(g)]
    out = np.empty_like(gmin); s = 1.0; r = np.exp(-1 / (release * SR))
    for i in range(len(gmin)):
        s = gmin[i] if gmin[i] < s else gmin[i] + (s - gmin[i]) * r
        out[i] = s
    out = np.minimum(np.convolve(out, np.ones(L) / L, mode="same"), gmin + 0.02)
    return x * out[:, None] / c


sfx = limiter(sfx, 12.0, look=0.002, release=0.025)  # trims only the first ms spikes, keeps the body
mus /= np.abs(mus).max() + 1e-9
ui /= np.abs(ui).max() + 1e-9
ev = []
for s in pots:
    i = int(s["coll"] * SR)
    ev.append(rms_db(sfx[i: i + int(0.15 * SR)]))
ev_level = float(np.mean(ev))
music_body = rms_db(mus[int((T_FIRST + 1) * SR): int((T_DROPOUT - 0.5) * SR)])
MUS = 10 ** ((ev_level - 21 - music_body) / 20)     # music sits ~21 dB under the clacks
ui_body = rms_db(ui[np.abs(ui).max(1) > 1e-4])
UI = 10 ** ((ev_level - 26 - ui_body) / 20)
# gentle ducking of the music around each shot
env = np.zeros(N)
for s in pots:
    for k in ("cue", "coll", "pot"):
        a = int((s[k] - 0.05) * SR); b = int((s[k] + 0.5) * SR)
        env[max(0, a):b] = 1
k = int(0.12 * SR)
env = np.convolve(env, np.ones(k) / k, mode="same")
mus *= (1 - 0.45 * env)[:, None]
print("event level", round(ev_level, 1), "music gain dB", round(20 * np.log10(MUS), 1), "ui gain dB", round(20 * np.log10(UI), 1))
mix = sfx + mus * MUS + ui * UI
fade = int(0.6 * SR)
mix[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 1.5
mix /= np.abs(mix).max() / 0.89


def write(path, x, bits=16):
    w = wave.open(path, "w"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()


write(OUT, mix)
for name, b in (("sfx", sfx), ("music", mus * MUS), ("ui", ui * UI)):
    write(OUT.replace(".wav", f"-{name}.wav"), b / (np.abs(mix).max() + 1e-9) * 0.89 if False else b / (np.abs(b).max() + 1e-9) * 0.89)


def measure(path):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r)[-1])


TARGET = -17.5
master = OUT.replace(".wav", "-master.wav")
gain = 6.0
for _ in range(6):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", OUT, "-af",
                    f"volume={gain:.2f}dB,alimiter=limit=0.86:attack=1:release=60:level=false,aresample=192000,"
                    "alimiter=limit=0.87:attack=0.5:release=30:level=false,aresample=48000",
                    "-c:a", "pcm_s24le", master], check=True)
    i, p = measure(master)
    print(f"gain {gain:.2f} -> {i} LUFS, TP {p}")
    if abs(i - TARGET) < 0.3:
        break
    gain += TARGET - i
print("first strike", T_FIRST, "dropout", T_DROPOUT, "final cue", T_FINAL_CUE, "resolve", T_RESOLVE)
print("pots", [round(x, 3) for x in pot_times])

# ---------------------------------------------------------------- optional: export the individual sounds used
ASSETS = os.environ.get("SNOOKER_ASSETS")
if ASSETS:
    import shutil
    shutil.rmtree(ASSETS, ignore_errors=True)
    os.makedirs(ASSETS)

    def save(name, x):
        x = np.asarray(x, dtype=np.float64)
        if x.ndim == 1:
            x = np.stack([x, x], 1)
        write(os.path.join(ASSETS, name + ".wav"), x / (np.abs(x).max() + 1e-9) * 0.89)

    for clip, ev in SRC.items():
        tag = clip.replace("IMG_", "")
        save(f"real-ball-clack-{tag}", real_clack(clip, ev["coll"]))
        cs, ds = CUE_SRC[clip], DROP_SRC[clip]
        if not isinstance(cs, tuple):
            save(f"real-cue-tip-{tag}", cut(clip, ev["cue"], 0.004, min(0.07, ev["coll"] - ev["cue"] - 0.006)))
        if not isinstance(ds, tuple):
            save(f"real-pocket-drop-{tag}", cut(clip, ev["drop"], 0.006, 0.26))
    save("real-cue-tip-9045", cut("IMG_9045", 3.815, 0.004, 0.07))
    save("synth-pocket-thup", thup(1.0))
    save("synth-heartbeat", heartbeat(1.0))
    save("synth-pot-tick", tick(1.0))
    save("synth-pot-bell", bell(midi(81), 0.7, 1.0))
    save("synth-whoosh", whoosh(0.3, 900, 5000, 1.0))
    print("assets written to", ASSETS)
