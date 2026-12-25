"""Sound of the introduction video: the narration, a light rhythmic bed and small glass and interface sounds.
Everything except the voice is synthesized here, so there is nothing to license.
    python3 scripts/introduction/sound.py      (from remotion/)  ->  public/introduction/audio/mix.wav"""
import json, subprocess, sys, os
import numpy as np
SR = 48000; WARP = json.load(open("src/intro/warp.json")); DUR = WARP["duration"]; N = int(SR * DUR); V0 = 0; A = "public/introduction/audio/"
# cues are written with the time the scenes were drawn with (as in Intro.tsx); new() gives the moment in the finished video
_K = WARP["knots"]; _I = next(i for i in range(1, len(_K)) if _K[i][1] == _K[i - 1][1])
def new(t): return t if t < _K[_I][1] else float(np.interp(t, [k[1] for k in _K[_I:]], [k[0] for k in _K[_I:]]))
rng = np.random.default_rng(7); T = lambda d: np.arange(int(SR * d)) / SR
db = lambda x: 10 ** (x / 20)
import re
CLIP = {f.split("/")[-1][:-5]: json.load(open(f)) for f in __import__("glob").glob("src/intro/clips/*.json")}; FROM = {k: v["from"] for k, v in CLIP.items()}
PANEL = open("src/intro/v2/Panel.tsx").read(); PARTS = [float(x) for x in re.findall(r"from: ([\d.]+), to: [\d.]+,", PANEL.split("FEATURES: Feature[] = [")[1].split("];")[0])]; POINTS = [float(x) for x in re.findall(r'\[([\d.]+), "', PANEL.split("FEATURES: Feature[] = [")[1].split("];")[0])]

def lowpass(x, fc):
    X = np.fft.rfft(x, axis=0); f = np.fft.rfftfreq(len(x), 1 / SR); g = 1 / (1 + (f / fc) ** 4); return np.fft.irfft(X * (g if x.ndim == 1 else g[:, None]), len(x), axis=0)
def highpass(x, fc): return x - lowpass(x, fc)
def add(bus, x, t, g=1.0, pan=0.0, real=False):
    if bus is globals().get("fx") and not real: t = new(t)
    i = int(t * SR); x = x if x.ndim == 2 else np.stack([x * np.sqrt((1 - pan) / 2), x * np.sqrt((1 + pan) / 2)], 1) * np.sqrt(2) / np.sqrt(2)
    j = max(0, -i); n = min(len(x) - j, N - max(i, 0))
    if n > 0: bus[max(i, 0):max(i, 0) + n] += x[j:j + n] * g
def reverb(x, sec=2.6, bright=3800):
    n = int(SR * sec); t = np.arange(n) / SR; ir = rng.normal(size=(n, 2)) * np.exp(-t * 6.9 / sec)[:, None]; ir = highpass(lowpass(ir, bright), 180); ir[: int(.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum(0))
    m = 1
    while m < len(x) + n: m *= 2
    return np.fft.irfft(np.fft.rfft(x, m, axis=0) * np.fft.rfft(ir, m, axis=0), m, axis=0)[:len(x)]

# ---- bed: warm chords, a soft pulse and plucked glass; no wind, no waves, nothing that hides the voice
BPM = 96; BEAT = 60 / BPM; BAR = 4 * BEAT; HIT = 13.12; ZERO = HIT - 5 * BAR  # a bar starts when the name is said
CH = [[50, 57, 62, 66, 69], [49, 57, 61, 64, 69], [47, 54, 59, 62, 66], [43, 55, 59, 62, 67], [50, 57, 62, 66, 73], [45, 57, 61, 64, 69], [47, 54, 59, 62, 69], [43, 55, 59, 62, 66]]
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def pluck(m, v=1.0, d=1.3): t = T(d); f = hz(m); return lowpass((np.sin(2 * np.pi * f * t) + .34 * np.sin(4 * np.pi * f * t) * np.exp(-t * 7) + .16 * np.sin(2 * np.pi * 3.01 * f * t) * np.exp(-t * 14)) * np.exp(-t * 5.2) * np.minimum(1, t / .003) * np.minimum(1, (d - t) / .2), 4200) * v
def kick(): t = T(.34); return np.sin(2 * np.pi * np.cumsum(46 + 70 * np.exp(-t * 34)) / SR) * np.exp(-t * 11) * np.minimum(1, t / .002)
def shaker(): n = int(.06 * SR); return highpass(rng.normal(size=n), 6500) * np.exp(-np.arange(n) / SR * 70) * .5
def bass(m, d): t = T(d); f = hz(m); return (np.sin(2 * np.pi * f * t) + .22 * np.sin(4 * np.pi * f * t)) * np.minimum(1, t / .02) * np.minimum(1, (d - t) / .08) * np.exp(-t * 1.1)
music = np.zeros((N, 2)); pad = np.zeros((N, 2)); drums = np.zeros((N, 2)); PAT = [0, 2, 3, 4, 2, 3, 1, 3, 0, 2, 4, 3, 2, 4, 3, 1]
for b in range(int((DUR - ZERO) / BAR) + 1):
    t0 = ZERO + b * BAR; c = CH[b % 8]
    if t0 > new(112.6): break
    full = t0 >= HIT - .05; t = T(BAR + 1.6); env = np.minimum(1, t / .7) * np.minimum(1, (t[-1] - t) / 1.5)
    for m in (c[0] + 12, c[2], c[3], c[4]): add(pad, np.stack([np.sin(2 * np.pi * hz(m) * (1 + q) * t) + .25 * np.sin(4 * np.pi * hz(m) * (1 - q) * t) for q in (-.0016, .0016)], 1) * env[:, None], t0, .035 if full else .06)
    for k in range(16):
        if not full and k % 2: continue
        add(music, pluck(c[PAT[k]] + 12, (1 if k % 4 == 0 else .62) * rng.uniform(.8, 1)), t0 + k * BEAT / 4 + rng.uniform(0, .006), .15 if full else .27, (-.45, .4, -.2, .25)[k % 4])
    if full:
        for q in (0, 1.5, 2.5): add(music, bass(c[0] - (12 if c[0] > 48 else 0), BEAT * 1.1), t0 + q * BEAT, .3)
        for q in range(4): add(drums, kick(), t0 + q * BEAT, .5 if q % 2 == 0 else .26); add(drums, shaker(), t0 + (q + .5) * BEAT, .1, .25)
t = T(6.2)
for m in (38, 50, 57, 62, 66, 69, 74): add(pad, np.sin(2 * np.pi * hz(m) * t) * np.minimum(1, t / .25) * np.exp(-t * .55) * np.minimum(1, (t[-1] - t) / 1.2), new(113.95), .13)
for i, m in enumerate((62, 66, 69, 74, 78, 81, 86)): add(music, pluck(m, 1, 2.4), new(113.95) + i * .11, .42, (-.4, .4)[i % 2])
music = music + reverb(music) * .3 + pad + reverb(pad) * .3 + drums
fade = np.minimum(1, np.arange(N) / SR / .5) * np.clip((DUR - .08 - np.arange(N) / SR) / 1.6, 0, 1); music *= fade[:, None]

# ---- interface sounds
fx = np.zeros((N, 2))
def tick(f, d, g=1.0): t = T(d); return np.sin(2 * np.pi * f * t) * np.exp(-t * 6 / d) * np.minimum(1, t / .0008) * g
def click(): x = np.zeros(int(.07 * SR)); a = tick(1900, .016, .55) + 0; x[:len(a)] += a; b = tick(420, .035, .7); x[:len(b)] += b; c = tick(2300, .012, .3); i = int(.034 * SR); x[i:i + len(c)] += c; return x
def key(): f = rng.uniform(1500, 2300); n = int(.022 * SR); return lowpass(rng.normal(size=n) * np.exp(-np.arange(n) / SR * 260), 3600) * .5 + tick(f, .022, .12)
def pop(f=330, d=.32): t = T(d); ph = 2 * np.pi * np.cumsum(f * (1 + .35 * np.exp(-t * 40))) / SR; return np.sin(ph) * np.exp(-t * 15) * np.minimum(1, t / .004) + .25 * np.sin(2 * ph) * np.exp(-t * 26)
def glide(d=.5, a=240, b=420): t = T(d); e = np.sin(np.pi * t / d) ** 2; return np.sin(2 * np.pi * np.cumsum(np.linspace(a, b, len(t))) / SR) * e * .5
def paper(d=.34): n = int(d * SR); t = np.arange(n) / SR; return highpass(lowpass(rng.normal(size=n), 2600), 500) * (np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5) * .3
def marker(d): n = int(d * SR); t = np.arange(n) / SR; return highpass(lowpass(rng.normal(size=n), 3400), 1300) * np.sin(np.pi * t / d) ** .7 * .22 * (1 + .25 * np.sin(2 * np.pi * 11 * t))
def bell(notes, d=3.4):
    t = T(d); x = np.zeros_like(t)
    for i, m in enumerate(notes):
        f = 440 * 2 ** ((m - 69) / 12); s = int(i * .085 * SR); tt = t[:len(t) - s]; x[s:] += (np.sin(2 * np.pi * f * tt) + .28 * np.sin(2 * np.pi * 2.76 * f * tt) * np.exp(-tt * 5)) * np.exp(-tt * 1.7) * np.minimum(1, tt / .006)
    return x * np.minimum(1, (d - t) / .5) / len(notes)
def chime(root=74, d=1.5):  # a sheet of glass touched: a few high partials that do not belong together
    t = T(d); f = hz(root); x = sum(np.sin(2 * np.pi * f * r * t + p) * np.exp(-t * k) * g for r, p, k, g in ((1, 0, 5, 1), (2.76, 1, 8, .5), (5.4, 2, 12, .26), (8.93, .5, 17, .12))); return x * np.minimum(1, t / .002) * np.minimum(1, (d - t) / .3)
def thump(): t = T(.4); return np.sin(2 * np.pi * np.cumsum(52 + 60 * np.exp(-t * 26)) / SR) * np.exp(-t * 9) * np.minimum(1, t / .004)
def shards(n=12, d=.5):
    x = np.zeros((int((d + 1) * SR), 2))
    for _ in range(n): c = chime(rng.choice([86, 90, 93, 98]), .7) * rng.uniform(.2, .6); i = int(rng.uniform(0, d) * SR); q = rng.uniform(.2, .8); x[i:i + len(c), 0] += c * q; x[i:i + len(c), 1] += c * (1 - q)
    return x
at = lambda c, f: FROM[c] + f / 30
SHOWN = {"niti": (26.6, 38.2), "cases": (38.9, 50.9), "draftask": (51.4, 59.1), "draftedit": (62.4, 64.6), "company": (65, 71.5), "najir": (72.3, 86.9), "law": (87.5, 93.95), "notes": (94.6, 99.5), "tools": (100, 101.1), "toolfee": (101.1, 102.8), "tooldead": (103, 104.2), "closing": (107.2, 113.7)}
for c, (a, b) in SHOWN.items():
    for f in CLIP[c]["clicks"]:
        if a <= at(c, f) <= b: add(fx, click(), at(c, f), db(-16), .1)
M = lambda c, m: at(c, CLIP[c]["marks"][m])
for a, b in ((M("niti", "typing"), M("niti", "typed")), (M("draftask", "typing"), M("draftask", "typed")), (M("najir", "typing"), M("najir", "typed")), (M("law", "typing"), M("law", "suggest") - .15), (M("notes", "typing"), M("notes", "typed"))):
    t = a
    while t < b: add(fx, key(), t, db(-27) * rng.uniform(.6, 1), rng.uniform(-.2, .2)); t += rng.uniform(.07, .115)
add(fx, bell([74, 78, 81, 86]), .3, db(-15)); add(fx, shards(10, .45), .02, db(-27)); add(fx, bell([74, 78, 81, 86, 90], 4), 114.45, db(-14))
for i, t in enumerate((3.45, 4.52, 6.12, 8.15)): add(fx, thump(), t + .05, db(-17)); add(fx, chime((74, 76, 78, 81)[i]), t + .03, db(-23), (-.3, .3, -.3, .3)[i])
t = 9.85
while t < 12.8: add(fx, tick(1250 if int((t - 9.85) / .32) % 2 else 980, .03, 1), t, db(-22)); t += .32
for i in range(9): add(fx, pop(262 * 2 ** ([0, 2, 4, 5, 7, 9, 11, 12, 14][i] / 12), .22), 13.4 + i * .17, db(-22), -.5 + i / 8)
add(fx, thump(), 13.12, db(-14)); add(fx, chime(81), 15.86, db(-24)); add(fx, chime(74), 17.3, db(-26))
for i, t in enumerate(PARTS[1:] + [105.55]): add(fx, thump(), t + .3, db(-15)); add(fx, chime((74, 78, 81, 76, 83, 79, 74, 81, 86)[i]), t + .06, db(-21), (-.25, .25)[i % 2]); add(fx, glide(.4, 260, 390), t, db(-28))
for i in range(8): add(fx, tick(1500 + 90 * i, .03, .8), 26.08 + i * .09, db(-26), -.4 + i * .1)
add(fx, shards(18, .55), 71.75, db(-22)); add(fx, thump(), 71.85, db(-13))
for t in POINTS: add(fx, pop(rng.choice([330, 370, 392, 440]), .26), t, db(-21), .35)
for t in (33.75, 34.28, 60.9, 61.0, 68.0, 68.22, 69.1, 69.32): add(fx, paper(), t, db(-16), rng.uniform(-.3, .3))
for i in range(22): add(fx, pluck(74 + [0, 4, 7, 12][i % 4], .5, .3), 59.6 + i * .06, db(-26), rng.uniform(-.4, .4))
for i in range(12): add(fx, tick(1200 + i * 60, .022, .7), 79.2 + i * .045, db(-23))
add(fx, bell([81, 86], 1.4), 79.72, db(-19))
for i in range(9): add(fx, pop(330 + 22 * i, .16), 105.55 + i * .045, db(-23), -.5 + i / 8)
for t in (108.4, 109.9): add(fx, thump(), t, db(-18)); add(fx, chime(78), t, db(-24))
add(fx, bell([78, 81, 86], 1.6), 112.15, db(-18)); add(fx, click(), 113.05, db(-13)); add(fx, shards(10, .4), 113.85, db(-25)); add(fx, thump(), 114.05, db(-13))
# the bridge (seconds of the finished video): the tiles open into cards, each one lights up with what it is for, "आज" goes first, all fold into the menu
for i in range(9): add(fx, pop(262 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19][i] / 12), .2), 18.32 + i * .2, db(-23), (-.35, 0, .35)[i % 3], True)
add(fx, glide(.6, 230, 420), 17.52, db(-27), 0, True); add(fx, chime(76), 17.6, db(-25), 0, True); add(fx, chime(81), 20.28, db(-26), 0, True); add(fx, click(), 21.74, db(-17), -.3, True); add(fx, glide(.6, 420, 250), 22.2, db(-27), 0, True); add(fx, thump(), 22.95, db(-16), 0, True)
fx = fx + reverb(fx, 1.1, 5200) * .16

# ---- voice: gentle clean-up only, never faster or slower
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "scripts/introduction/voice.flac", "-af", "highpass=f=78,equalizer=f=260:t=q:w=1.1:g=-1.6,equalizer=f=3300:t=q:w=1.0:g=1.8,acompressor=threshold=-24dB:ratio=2.4:attack=12:release=160:makeup=1.5,deesser=i=0.25", "-ar", str(SR), "-ac", "1", "-f", "f32le", "/tmp/intro-voice.f32"], check=True)
v = np.fromfile("/tmp/intro-voice.f32", dtype=np.float32).astype(float); os.remove("/tmp/intro-voice.f32")
v *= db(-19.5) / np.sqrt(np.mean(v[np.abs(v) > db(-45)] ** 2)); voice = np.zeros((N, 2)); add(voice, np.stack([v, v], 1), V0)
hop = 480; e = np.array([np.sqrt(np.mean(voice[i:i + hop, 0] ** 2)) for i in range(0, N, hop)]); k = np.exp(-.5 * (np.arange(-60, 61) / 22) ** 2); e = np.convolve((e > db(-42)).astype(float), k / k.sum(), "same"); duck = np.interp(np.arange(N), np.arange(len(e)) * hop, 1 - .52 * np.clip(e * 1.6, 0, 1))
music *= db(-28.5) / np.sqrt(np.mean(music ** 2))
mix = voice + music * duck[:, None] + fx
stems = "--stems" in sys.argv
def write(x, name): subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", A + name], input=x.astype(np.float32).tobytes(), check=True)
write(mix, "premix.wav")
if stems: write(music * duck[:, None], "music.wav"); write(fx, "sfx.wav"); write(voice, "voice-clean.wav")
m = subprocess.run(["ffmpeg", "-hide_banner", "-i", A + "premix.wav", "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr; lufs = float(m.rsplit("I:", 1)[1].split("LUFS")[0])
g = -15.0 - lufs
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", A + "premix.wav", "-af", f"volume={g:.2f}dB,aresample=192000,alimiter=limit={db(-1.8):.4f}:attack=4:release=60:level=false,aresample=48000", "-c:a", "pcm_s24le", A + "mix.wav"], check=True); os.remove(A + "premix.wav")
print("premix", lufs, "gain", round(g, 2)); r = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9); print("rms dB voice/music/fx", *(round(r(x), 1) for x in (voice, music * duck[:, None], fx)))
