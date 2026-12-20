#!/usr/bin/env python3
"""Sound design + music for the snooker "STRESS LEVEL" reel (numpy only).

* Snooker sounds are the REAL sounds from the clips (cue tip, ball clack, pocket drop),
  cut as short gated windows around each verified event, cleaned (high-pass + FFT denoise
  done beforehand with ffmpeg), lightly enhanced and panned to where the action is.
* Music, heartbeat, meter ticks and UI chimes are synthesized here (no third-party samples,
  no copyright).
Usage: python3 mix.py CLEAN_WAV_DIR OUT_WAV TOTAL_SECONDS
"""
import json, os, sys, wave
import numpy as np

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
TL = json.load(open(os.path.join(HERE, "..", "..", "src", "reels", "snooker-stress", "timeline.json")))
rng = np.random.default_rng(7)

CLEAN_DIR, OUT, TOTAL = sys.argv[1], sys.argv[2], float(sys.argv[3])
N = int(TOTAL * SR)
sfx = np.zeros((N, 2))
mus = np.zeros((N, 2))
ui = np.zeros((N, 2))

SRC_EVENTS = {
    "IMG_9490": dict(cue=3.990, coll=4.515, pot=5.183, drop=5.468, coll_pan=0.45),
    "IMG_9495": dict(cue=2.540, coll=2.872, pot=3.066, drop=3.508, coll_pan=-0.1),
    "IMG_9492": dict(cue=2.605, coll=3.576, pot=4.283, drop=4.618, coll_pan=-0.2),
    "IMG_9493": dict(cue=4.420, coll=5.022, pot=5.200, drop=5.546, coll_pan=-0.05),
}


def load(path):
    w = wave.open(path)
    a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
    return a


def pan_gains(p):
    ang = (p + 1) * np.pi / 4
    return np.cos(ang), np.sin(ang)


def place(buf, x, t, gain=1.0, pan=0.0):
    i = int(round(t * SR))
    if i >= N or len(x) == 0:
        return
    if i < 0:
        x = x[-i:]
        i = 0
    x = x[: N - i]
    l, r = pan_gains(pan)
    if x.ndim == 1:
        buf[i:i + len(x), 0] += x * gain * l * 1.4142
        buf[i:i + len(x), 1] += x * gain * r * 1.4142
    else:
        buf[i:i + len(x)] += x * gain


def env_ar(n, a, d):
    e = np.ones(n)
    na, nd = int(a * SR), int(d * SR)
    if na:
        e[:na] = np.linspace(0, 1, na)
    if nd:
        e[-nd:] *= np.linspace(1, 0, nd) ** 2
    return e


def lp(x, fc):
    """one-pole low-pass"""
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x)
    s = 0.0
    for i in range(len(x)):
        s = (1 - a) * x[i] + a * s
        y[i] = s
    return y


def fft_filter(x, lo=None, hi=None):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    m = np.ones_like(f)
    if lo:
        m *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1)) ** 4)
    if hi:
        m *= 1 / np.sqrt(1 + (f / hi) ** 4)
    return np.fft.irfft(X * m, len(x))


def reverb(x, secs=1.6, mix=0.25, seed=3, bright=6000):
    r = np.random.default_rng(seed)
    n = int(secs * SR)
    t = np.arange(n) / SR
    irL = r.standard_normal(n) * np.exp(-t * 6.9 / secs)
    irR = r.standard_normal(n) * np.exp(-t * 6.9 / secs)
    irL, irR = fft_filter(irL, hi=bright), fft_filter(irR, hi=bright)
    irL /= np.sqrt((irL ** 2).sum()); irR /= np.sqrt((irR ** 2).sum())
    out = np.zeros((len(x) + n, 2))
    L = len(x) + n
    nfft = 1 << (L - 1).bit_length()
    for ch, ir in ((0, irL), (1, irR)):
        src = x[:, ch] if x.ndim == 2 else x
        out[:, ch] = np.fft.irfft(np.fft.rfft(src, nfft) * np.fft.rfft(ir, nfft), nfft)[:L]
    dry = np.zeros_like(out)
    if x.ndim == 2:
        dry[: len(x)] = x
    else:
        dry[: len(x), 0] = x; dry[: len(x), 1] = x
    return dry * (1 - mix) + out * mix


# ---------------------------------------------------------------- timeline helpers
segs = {s["id"]: s for s in TL["segments"]}
FPS = TL["fps"]


def seg_start(sid):
    return segs[sid]["from"] / FPS


def seg_end(sid):
    return (segs[sid]["from"] + segs[sid]["frames"]) / FPS


def map_src(seg, t):
    acc = seg["from"] / FPS
    for a, b, sp in seg["pieces"]:
        if a <= t <= b:
            return acc + (t - a) / sp
        acc += (b - a) / sp
    return None


# ---------------------------------------------------------------- real snooker sounds
def transient_boost(x, amount=1.6):
    """Emphasise the attack (crisper clack) without changing timing."""
    hp = fft_filter(x, lo=1800)
    e = np.abs(hp)
    k = int(0.004 * SR)
    e = np.convolve(e, np.ones(k) / k, mode="same")
    slow = np.convolve(e, np.ones(k * 8) / (k * 8), mode="same") + 1e-6
    g = np.clip(e / slow, 0, 4)
    return x + hp * (g - 1).clip(0) * (amount - 1) * 0.5


def gate(x, thr_db=-46, floor_db=-20):
    k = int(0.003 * SR)
    e = np.sqrt(np.convolve(x ** 2, np.ones(k) / k, mode="same")) + 1e-9
    db = 20 * np.log10(e)
    g = np.where(db > thr_db, 1.0, 10 ** (floor_db / 20))
    # smooth gain: fast open, slow close
    out = np.empty_like(g); s = g[0]
    for i in range(len(g)):
        s = g[i] if g[i] > s else s * 0.9995 + g[i] * 0.0005
        out[i] = s
    return x * out


def window(clip_audio, a, b, fade_in=0.004, fade_out=0.08):
    x = clip_audio[int(a * SR): int(b * SR)].copy()
    return x * env_ar(len(x), fade_in, fade_out)


pot_out_times = []
for s in TL["segments"]:
    if "pot" not in s:
        continue
    ev = SRC_EVENTS[s["clip"]]
    au = load(os.path.join(CLEAN_DIR, s["clip"] + ".wav"))
    au = au / (np.abs(au).max() + 1e-9) * 0.9
    t_cue, t_coll, t_pot = map_src(s, ev["cue"]), map_src(s, ev["coll"]), map_src(s, ev["pot"])
    pot_out_times.append(t_pot)
    pocket_pan = s["pocketPan"]
    # 1) cue tip: short window, centre (player is centre frame)
    x = gate(transient_boost(window(au, ev["cue"] - 0.012, ev["cue"] + 0.20, fade_out=0.06), 1.8))
    place(sfx, x, t_cue - 0.012, 1.25, 0.0)
    # 2) ball-to-ball clack
    end2 = min(ev["coll"] + 0.30, ev["pot"] - 0.03)
    x = gate(transient_boost(window(au, ev["coll"] - 0.012, end2, fade_out=0.06), 2.0))
    place(sfx, x, t_coll - 0.012, 1.35, ev["coll_pan"])
    # 3) pocket: jaws + drop into the net, real-time after the visual entry
    x = gate(transient_boost(window(au, ev["pot"] - 0.03, ev["drop"] + 0.55, fade_out=0.25), 1.5))
    place(sfx, x, t_pot - 0.03, 1.3, pocket_pan)
    # Low "thock" body under the drop (synthesized), tiny, so the pocket feels weighty
    n = int(0.25 * SR); tt = np.arange(n) / SR
    body = np.sin(2 * np.pi * (120 - 40 * tt / 0.25) * tt) * np.exp(-tt * 22)
    place(sfx, body * 0.22, t_pot + (ev["drop"] - ev["pot"]), 1.0, pocket_pan * 0.6)

# ---------------------------------------------------------------- synth building blocks
def sine(f, d, ph=0):
    t = np.arange(int(d * SR)) / SR
    return np.sin(2 * np.pi * f * t + ph)


def kick(d=0.45, f0=110, f1=42, level=1.0):
    t = np.arange(int(d * SR)) / SR
    f = f1 + (f0 - f1) * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * np.exp(-t * 7.5)
    x[:96] += rng.standard_normal(96) * np.linspace(0.25, 0, 96)
    return x * level


def heartbeat(level=1.0):
    a = kick(0.32, 70, 38, 1.0)
    b = kick(0.36, 62, 34, 0.75)
    out = np.zeros(int(0.65 * SR))
    out[: len(a)] += a
    o = int(0.21 * SR)
    out[o: o + len(b)] += b
    return lp(out, 900) * level


def hat(d=0.06, level=0.2):
    n = int(d * SR)
    x = fft_filter(rng.standard_normal(n), lo=7000) * np.exp(-np.arange(n) / SR * 70)
    return x * level


def tick(level=0.3, f=3200):
    n = int(0.018 * SR); t = np.arange(n) / SR
    x = (np.sin(2 * np.pi * f * t) + 0.5 * rng.standard_normal(n)) * np.exp(-t * 400)
    return fft_filter(x, lo=1500) * level


def pluck(f, d=0.5, level=0.2, bright=1.0):
    t = np.arange(int(d * SR)) / SR
    x = (np.sin(2 * np.pi * f * t) + 0.35 * bright * np.sin(4 * np.pi * f * t) + 0.12 * bright * np.sin(6 * np.pi * f * t))
    return x * np.exp(-t * 7) * env_ar(len(t), 0.002, 0.05) * level


def pad(freqs, d, level=0.1, attack=0.6, release=0.8, detune=0.004, bright=1800):
    n = int(d * SR); t = np.arange(n) / SR
    L = np.zeros(n); R = np.zeros(n)
    for f in freqs:
        for k, dt in enumerate((-detune, 0, detune)):
            ph = rng.uniform(0, 6.28)
            saw = 0
            for h in range(1, 7):
                saw = saw + np.sin(2 * np.pi * f * (1 + dt) * h * t + ph * h) / h
            if k == 0:
                L += saw
            elif k == 2:
                R += saw
            else:
                L += saw * 0.7; R += saw * 0.7
    st = np.stack([fft_filter(L, hi=bright), fft_filter(R, hi=bright)], 1)
    st /= (np.abs(st).max() + 1e-9)
    return st * env_ar(n, attack, release)[:, None] * level


def bell(f, d=1.2, level=0.2):
    t = np.arange(int(d * SR)) / SR
    x = (np.sin(2 * np.pi * f * t) * np.exp(-t * 3.2) + 0.45 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 7)
         + 0.25 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 12))
    return x * env_ar(len(t), 0.002, 0.1) * level


def whoosh(d, f0, f1, level=0.25, rev=False):
    n = int(d * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n)
    # sweep band-pass by chunks
    out = np.zeros(n); chunk = 1024
    for i in range(0, n, chunk):
        fc = f0 * (f1 / f0) ** (i / n)
        seg = x[max(0, i - chunk): i + chunk]
        y = fft_filter(seg, lo=fc * 0.6, hi=fc * 1.6)
        out[i: i + chunk] = y[(i - max(0, i - chunk)):(i - max(0, i - chunk)) + len(out[i: i + chunk])]
    e = np.sin(np.pi * np.linspace(0, 1, n)) ** 2
    if rev:
        e = np.linspace(0, 1, n) ** 3
    return out / (np.abs(out).max() + 1e-9) * e * level


def subdrop(d=1.6, level=0.9):
    t = np.arange(int(d * SR)) / SR
    f = 30 + 45 * np.exp(-t * 3)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.2) * level


def midi(m):
    return 440 * 2 ** ((m - 69) / 12)


# ---------------------------------------------------------------- music + intro
T_BOOM = segs["pot1"]["from"] / FPS + 0  # first strike, exact cue frame:
T_BOOM = map_src(segs["pot1"], SRC_EVENTS["IMG_9490"]["cue"])
T_DROPOUT = seg_start("pot4_face")
T_FINAL_CUE = map_src(segs["pot4"], SRC_EVENTS["IMG_9493"]["cue"])
T_RESOLVE = pot_out_times[-1]
BEAT = 60 / 96

# Intro: heartbeat (slowing in, desaturated), meter fill ratchet, rising tension, silence, BOOM.
hb_t = 0.15
period = 0.86
while hb_t < T_BOOM - 0.55:
    lvl = 0.55 + 0.45 * min(1, hb_t / 3)
    place(mus, heartbeat(lvl), hb_t, 0.85, 0)
    hb_t += period
    period = max(0.62, period * 0.95)
# meter fill 0 -> 100 (UI matches this: frames 18..108)
fill_a, fill_b = 18 / FPS, 108 / FPS
k = 0
for i in range(26):
    tt = fill_a + (fill_b - fill_a) * (i / 25) ** 0.85
    place(ui, tick(0.16 + 0.1 * i / 25, 2400 + 60 * i), tt, 1.0, -0.15 + 0.3 * (i % 2))
place(ui, kick(0.18, 300, 120, 0.35) + 0, fill_b + 0.02, 1.0, 0)  # clunk at 100%
place(ui, bell(midi(81), 0.6, 0.05), fill_b + 0.02, 1.0, 0)
# low drone under intro
dr = pad([midi(33), midi(45)], T_BOOM - 0.25, 0.10, attack=1.2, release=0.3, bright=500)
place(mus, dr, 0.0)
# riser into the strike, then cut to silence
rs = whoosh(1.15, 300, 5000, 0.10, rev=True)
place(mus, rs, T_BOOM - 0.25 - 1.15, 1.0, 0)
# BOOM on the first strike
place(mus, subdrop(1.8, 0.5), T_BOOM, 1.0, 0)
place(mus, kick(0.6, 160, 40, 0.6), T_BOOM, 1.0, 0)
imp = fft_filter(rng.standard_normal(int(0.9 * SR)), hi=2500) * np.exp(-np.arange(int(0.9 * SR)) / SR * 6) * 0.25
place(mus, reverb(imp, 2.2, 0.6), T_BOOM, 1.0)

# Groove: A minor  Am - F - C - G, one chord per bar (4 beats).
prog = [[57, 60, 64], [53, 57, 60], [48, 55, 60, 64], [55, 59, 62]]
bass_notes = [33, 29, 36, 31]
arp_pat = [0, 2, 1, 2, 0, 2, 1, 2]
t = T_BOOM
bar = 0
groove = np.zeros_like(mus)
while t < T_DROPOUT - 0.05:
    ch = prog[bar % 4]
    bar_d = min(4 * BEAT, T_DROPOUT - t)
    place(groove, pad([midi(n) for n in ch], bar_d + 0.4, 0.075, attack=0.25, release=0.4, bright=2400), t, 1.0)
    for b in range(4):
        tb = t + b * BEAT
        if tb >= T_DROPOUT - 0.05:
            break
        if bar > 0 or b > 0:
            place(groove, kick(0.4, 105, 44, 0.42), tb, 1.0, 0)
        place(groove, hat(0.05, 0.05), tb + BEAT / 2, 1.0, 0.35)
        if b % 2 == 1:
            place(groove, hat(0.12, 0.045), tb, 1.0, -0.35)
        # bass 8ths
        for e in range(2):
            te = tb + e * BEAT / 2
            if te < T_DROPOUT - 0.05:
                bn = pluck(midi(bass_notes[bar % 4]), BEAT / 2, 0.20, 0.3)
                place(groove, lp(bn, 700), te, 1.0, 0)
        # arp 8ths
        for e in range(2):
            te = tb + e * BEAT / 2
            if te < T_DROPOUT - 0.05 and bar >= 1:
                n = ch[arp_pat[(b * 2 + e) % 8] % len(ch)] + 12
                place(groove, pluck(midi(n), 0.4, 0.045, 1.0), te, 1.0, 0.4 if e else -0.4)
    t += 4 * BEAT
    bar += 1
groove = reverb(groove, 1.4, 0.18)[: N]
mus[: len(groove)] += groove[: N]

# Drop-out before the final shot: tail swell + heartbeat returns, low tension drone, silence before the strike.
place(mus, whoosh(0.7, 4000, 300, 0.09), T_DROPOUT - 0.35, 1.0, 0)
tension = pad([midi(45), midi(52)], T_FINAL_CUE - T_DROPOUT + 0.2, 0.07, attack=0.8, release=0.5, bright=600)
place(mus, tension, T_DROPOUT)
hb_t = T_DROPOUT + 0.3
while hb_t < T_FINAL_CUE - 0.7:
    place(mus, heartbeat(0.55), hb_t, 0.8, 0)
    hb_t += 0.80
place(mus, whoosh(0.9, 250, 3500, 0.07, rev=True), T_FINAL_CUE - 0.95, 1.0, 0)

# Resolve on the final pocket: A major bloom, shimmer, soft pulse into the ending.
end_len = TOTAL - T_RESOLVE
res = pad([midi(45), midi(57), midi(61), midi(64), midi(69), midi(73)], end_len, 0.16, attack=0.08, release=1.6, bright=3500)
place(mus, reverb(res, 2.5, 0.35)[: int(end_len * SR)], T_RESOLVE)
place(mus, subdrop(1.4, 0.3), T_RESOLVE, 1.0, 0)
for i, m in enumerate([81, 85, 88, 93]):
    place(ui, reverb(bell(midi(m), 1.4, 0.055), 1.8, 0.4), T_RESOLVE + 0.06 + i * 0.07, 1.0, -0.4 + 0.27 * i)
# gentle pulse under the ending (warm, slower)
t = T_RESOLVE + 2 * BEAT
while t < TOTAL - 1.2:
    place(mus, kick(0.4, 90, 42, 0.22), t, 1.0, 0)
    place(mus, hat(0.05, 0.025), t + BEAT / 2, 1.0, 0.3)
    t += BEAT

# ---------------------------------------------------------------- UI: per-pot confirmation, transitions, ending
for i, tp in enumerate(pot_out_times):
    base = 76 + [0, 2, 4, 7][i]
    place(ui, reverb(bell(midi(base), 0.9, 0.06), 1.2, 0.3), tp + 0.03, 1.0, 0.15)
    place(ui, reverb(bell(midi(base + 7), 0.9, 0.045), 1.2, 0.3), tp + 0.11, 1.0, 0.25)
    place(ui, tick(0.12, 5200), tp, 1.0, 0.2)

# whip pan pot1 -> pot2_face
place(ui, whoosh(0.32, 700, 6000, 0.16), seg_start("pot2_face") - 0.16, 1.0, -0.5)
# pocket zoom to black pot2 -> pot3
place(ui, whoosh(0.45, 3000, 200, 0.12), seg_start("pot3") - 0.30, 1.0, 0.0)
place(ui, kick(0.35, 90, 40, 0.25), seg_start("pot3") - 0.02, 1.0, 0.0)
# intro cuts (soft breathy swishes)
for sid in ("intro_eyes", "intro_hand", "intro_wide"):
    place(ui, whoosh(0.22, 1200, 4000, 0.045), seg_start(sid) - 0.1, 1.0, 0)
# satisfaction sweep + final title
T_SAT = T_RESOLVE + 0.75
place(ui, reverb(whoosh(0.9, 500, 9000, 0.07), 1.5, 0.4)[: int(2.4 * SR)], T_SAT, 1.0, 0)
for i in range(16):
    place(ui, tick(0.05 + 0.04 * i / 15, 3000 + 120 * i), T_SAT + 0.05 + i * 0.055, 1.0, -0.3 + 0.04 * i)
T_TITLE = (TL.get("titleFrame") or 1232) / FPS
if T_TITLE:
    place(ui, reverb(bell(midi(69), 1.6, 0.05), 2.0, 0.4), T_TITLE, 1.0, 0)

# ---------------------------------------------------------------- mix: duck music under snooker sounds
env = np.abs(sfx).max(1)
k = int(0.01 * SR)
env = np.convolve(env, np.ones(k) / k, mode="same")
# hold + release
duck = np.zeros(N); s = 0.0
rel = np.exp(-1 / (0.35 * SR))
for i in range(N):
    s = env[i] if env[i] > s else s * rel
    duck[i] = s
duck_gain = 1 / (1 + 6 * np.clip(duck / 0.15, 0, 1))  # up to about -17 dB
mus *= duck_gain[:, None] ** 0.5

def limiter(x, reduce_db=10.0, look=0.0015, release=0.06):
    """Look-ahead peak limiter: keeps the attack shape, lowers the crest so the clacks can sit loud."""
    peak = np.abs(x).max() + 1e-9
    c = peak * 10 ** (-reduce_db / 20)
    a = np.abs(x).max(1)
    g = np.minimum(1.0, c / (a + 1e-12))
    L = int(look * SR)
    gp = np.concatenate([g, np.ones(L)])
    from numpy.lib.stride_tricks import sliding_window_view
    gmin = sliding_window_view(gp, L + 1).min(1)[: len(g)]
    out = np.empty_like(gmin); s = 1.0
    r = np.exp(-1 / (release * SR))
    for i in range(len(gmin)):
        s = gmin[i] if gmin[i] < s else gmin[i] + (s - gmin[i]) * r
        out[i] = s
    # smooth the attack ramp over the look-ahead window
    k = max(1, L)
    out = np.convolve(out, np.ones(k) / k, mode="same")
    out = np.minimum(out, gmin + 0.02)
    return x * out[:, None] / c


def rms_db(x):
    return 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-12)


sfx = limiter(sfx, 11.0)
mus = mus / (np.abs(mus).max() + 1e-9)
ui = ui / (np.abs(ui).max() + 1e-9)
# loudness of the snooker events (400 ms around each strike/clack/pocket)
ev_rms = []
for s in TL["segments"]:
    if "pot" in s:
        for key in ("cue", "coll", "pot"):
            i = int(s[key] * SR)
            ev_rms.append(rms_db(sfx[i: i + int(0.3 * SR)]))
ev_level = float(np.mean(ev_rms))
groove_rms = rms_db(mus[int((T_BOOM + 0.5) * SR): int((T_DROPOUT - 0.3) * SR)])
MUS_LVL = 10 ** ((ev_level - 11 - groove_rms) / 20)  # music sits ~11 dB under the snooker sounds
ui_rms = rms_db(ui[ui.any(1)]) if ui.any() else -60
UI_LVL = 10 ** ((ev_level - 13 - ui_rms) / 20)
print("event level", round(ev_level, 1), "music gain", round(20 * np.log10(MUS_LVL), 1), "ui gain", round(20 * np.log10(UI_LVL), 1))
SFX_LVL = 1.0
mix = mus * MUS_LVL + sfx * SFX_LVL + ui * UI_LVL
# loop-friendly ending: fade the last 0.5 s
fade = int(0.5 * SR)
mix[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 1.5
mix /= (np.abs(mix).max() + 1e-9) / 0.89
out = (mix * 32767).astype(np.int16)
w = wave.open(OUT, "w"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes(out.tobytes()); w.close()
# stems for review / reuse
for name, b in (("sfx", sfx), ("music", mus), ("ui", ui)):
    bb = b / (np.abs(b).max() + 1e-9) * 0.89
    w = wave.open(OUT.replace(".wav", f"-{name}.wav"), "w"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((bb * 32767).astype(np.int16).tobytes()); w.close()
print("boom", T_BOOM, "dropout", T_DROPOUT, "final cue", T_FINAL_CUE, "resolve", T_RESOLVE, "pots", pot_out_times)

# ---------------------------------------------------------------- master: about -14.5 LUFS, true peak under -1 dBTP
import re, subprocess


def measure(path):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    i = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1])
    p = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r)[-1])
    return i, p


master = OUT.replace(".wav", "-master.wav")
gain = 10.0
for _ in range(5):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", OUT, "-af",
                    f"volume={gain:.2f}dB,alimiter=limit=0.85:attack=1:release=50:level=false,aresample=192000,alimiter=limit=0.87:attack=0.5:release=30:level=false,aresample=48000",
                    "-c:a", "pcm_s24le", master], check=True)
    i, p = measure(master)
    print(f"gain {gain:.2f} -> {i} LUFS, TP {p}")
    if abs(i + 15.0) < 0.3:
        break
    gain += (-15.0 - i)

# ---------------------------------------------------------------- optional: export the individual sound assets
ASSETS = os.environ.get("SNOOKER_ASSETS")
if ASSETS:
    os.makedirs(ASSETS, exist_ok=True)

    def save(name, x):
        x = np.asarray(x, dtype=np.float64)
        if x.ndim == 1:
            x = np.stack([x, x], 1)
        x = x / (np.abs(x).max() + 1e-9) * 0.89
        w = wave.open(os.path.join(ASSETS, name + ".wav"), "w"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes()); w.close()

    for clip, ev in SRC_EVENTS.items():
        au = load(os.path.join(CLEAN_DIR, clip + ".wav"))
        tag = clip.replace("IMG_", "")
        save(f"real-cue-tip-{tag}", gate(window(au, ev["cue"] - 0.012, ev["cue"] + 0.20, fade_out=0.06)))
        save(f"real-ball-clack-{tag}", gate(window(au, ev["coll"] - 0.012, min(ev["coll"] + 0.30, ev["pot"] - 0.03), fade_out=0.06)))
        save(f"real-pocket-drop-{tag}", gate(window(au, ev["pot"] - 0.03, ev["drop"] + 0.55, fade_out=0.25)))
    save("synth-heartbeat", heartbeat(1.0))
    save("synth-meter-tick", tick(0.3))
    save("synth-impact-boom", subdrop(1.8, 0.8)[: int(1.8 * SR)] + np.pad(kick(0.6, 160, 40, 0.6), (0, int(1.2 * SR)))[: int(1.8 * SR)])
    save("synth-pot-chime", reverb(bell(midi(76), 0.9, 0.5), 1.2, 0.3))
    save("synth-whoosh-whip", whoosh(0.32, 700, 6000, 0.5))
    save("synth-whoosh-pocket-zoom", whoosh(0.45, 3000, 200, 0.5))
    save("synth-completion-arp", sum(np.pad(bell(midi(m), 1.4, 0.3), (int(i * 0.07 * SR), int((3 - i) * 0.07 * SR))) for i, m in enumerate([81, 85, 88, 93])))
    print("assets written to", ASSETS)
