"""Sound of the introduction video: the narration, a very quiet piano bed and small interface sounds.
Everything except the voice is synthesized here, so there is nothing to license.
    python3 scripts/introduction/sound.py      (from remotion/)  ->  public/introduction/audio/mix.wav"""
import json, subprocess, sys, os
import numpy as np
SR = 48000; DUR = 119.5; N = int(SR * DUR); V0 = 0.45; A = "public/introduction/audio/"
rng = np.random.default_rng(7); T = lambda d: np.arange(int(SR * d)) / SR
db = lambda x: 10 ** (x / 20)
src = open("src/intro/clips.ts").read(); FROM = {k.strip(): float(v) for k, v in (x.split(":") for x in src.split("ClipName, number> = {")[1].split("}")[0].split(","))}
CLIP = {k: json.load(open(f"src/intro/clips/{k}.json")) for k in FROM}

def lowpass(x, fc):
    X = np.fft.rfft(x, axis=0); f = np.fft.rfftfreq(len(x), 1 / SR); g = 1 / (1 + (f / fc) ** 4); return np.fft.irfft(X * (g if x.ndim == 1 else g[:, None]), len(x), axis=0)
def highpass(x, fc): return x - lowpass(x, fc)
def add(bus, x, t, g=1.0, pan=0.0):
    i = int(t * SR); x = x if x.ndim == 2 else np.stack([x * np.sqrt((1 - pan) / 2), x * np.sqrt((1 + pan) / 2)], 1) * np.sqrt(2) / np.sqrt(2)
    j = max(0, -i); n = min(len(x) - j, N - max(i, 0))
    if n > 0: bus[max(i, 0):max(i, 0) + n] += x[j:j + n] * g
def reverb(x, sec=2.6, bright=3800):
    n = int(SR * sec); t = np.arange(n) / SR; ir = rng.normal(size=(n, 2)) * np.exp(-t * 6.9 / sec)[:, None]; ir = highpass(lowpass(ir, bright), 180); ir[: int(.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum(0))
    m = 1
    while m < len(x) + n: m *= 2
    return np.fft.irfft(np.fft.rfft(x, m, axis=0) * np.fft.rfft(ir, m, axis=0), m, axis=0)[:len(x)]

# ---- piano bed: slow broken chords, nothing with a beat
def note(midi, dur=5.0, vel=1.0):
    f = 440 * 2 ** ((midi - 69) / 12); t = T(dur); x = np.zeros_like(t)
    for k in range(1, 9):
        fk = f * k * np.sqrt(1 + 0.00035 * k * k)
        if fk > 9000: break
        x += np.sin(2 * np.pi * fk * t + rng.uniform(0, .3)) * (0.62 ** (k - 1)) * np.exp(-t * (0.75 + 0.42 * k) * (f / 330) ** 0.35)
    x *= np.minimum(1, t / 0.006) * np.minimum(1, (dur - t) / 0.4); return lowpass(x * vel, 2600)
CH = [[50, 57, 62, 66, 69], [49, 57, 61, 64, 69], [47, 54, 59, 62, 66], [43, 55, 59, 62, 69], [50, 57, 62, 66, 73], [45, 57, 61, 64, 71], [47, 54, 62, 66, 69], [43, 55, 59, 64, 66]]
BAR = 3.6; music = np.zeros((N, 2)); pad = np.zeros((N, 2))
for b in range(int(DUR / BAR) + 1):
    c = CH[b % 8]; t0 = 0.2 + b * BAR; end = t0 > 113
    if t0 > DUR - 2.5: break
    for k, (st, n) in enumerate(((0, 0), (0.0, 2), (0.9, 1), (1.35, 3), (1.8, 4), (2.7, 2))):
        if end and k > 3: continue
        add(music, note(c[n], 5.5, (0.9 if k == 0 else 0.55) * rng.uniform(.85, 1)), t0 + st * 1.0 + rng.uniform(0, .015), .2, (-.35, .1, -.15, .3, .4, 0)[k])
    t = T(BAR + 2.4); env = np.minimum(1, t / 1.6) * np.minimum(1, (t[-1] - t) / 2.2)
    for n, m in enumerate((c[0] + 12, c[2], c[3])):
        f = 440 * 2 ** ((m - 69) / 12); add(pad, np.stack([np.sin(2 * np.pi * f * (1 + d) * t) for d in (-.0012, .0012)], 1) * env[:, None], t0, .03)
music = music + reverb(music) * .55 + pad + reverb(pad) * .4
fade = np.minimum(1, np.arange(N) / SR / 1.2) * np.clip((DUR - .1 - np.arange(N) / SR) / 2.2, 0, 1); music *= fade[:, None]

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
at = lambda c, f: FROM[c] + f / 30
SHOWN = {"today": (23.3, 31.1), "niti": (31.1, 37.8), "nitians": (37.8, 41.6), "cases": (41.6, 51.1), "draftask": (51.1, 58.25), "draftedit": (60.45, 63.35), "company": (63.35, 67.7), "najir": (69.45, 81.5), "law": (81.5, 87.4), "notes": (87.4, 92.3), "toolfee": (94.3, 97), "tooldead": (94.6, 97), "closing": (108, 115)}
for c, (a, b) in SHOWN.items():
    for f in CLIP[c]["clicks"]:
        if a <= at(c, f) <= b: add(fx, click(), at(c, f), db(-17), .1)
for c, a, b in (("niti", 64, 130), ("draftask", 74, 116), ("draftedit", 66, 90), ("najir", 51, 101), ("law", 36, 66), ("notes", 82, 110), ("toolfee", 14, 38)):
    t = at(c, a)
    while t < at(c, b): add(fx, key(), t, db(-27) * rng.uniform(.6, 1), rng.uniform(-.2, .2)); t += rng.uniform(.075, .125)
add(fx, bell([74, 78, 81, 86]), .35, db(-15)); add(fx, bell([74, 78, 81, 86, 90], 4), 115.3, db(-14))
for i, t in enumerate((3.75, 4.95, 6.55, 8.55)): add(fx, pop((294, 330, 370, 440)[i]), t, db(-17), (-.3, .3, 0, .3)[i])
add(fx, glide(.8, 220, 440), 13.5, db(-24)); add(fx, pop(294, .4), 14.3, db(-19)); add(fx, pop(440), 18.7, db(-20)); add(fx, pop(494), 21.1, db(-20))
for t in (23.3, 31.1, 41.6, 51.1, 58.25, 63.35, 69.45, 81.5, 87.4, 92.3, 97.85, 108.05): add(fx, glide(.38, 300, 380), t - .2, db(-27)); add(fx, pop(262, .22), t + .05, db(-24))
for t in (75.65,): add(fx, bell([81, 86], 1.6), t, db(-19))
for t in (67.8, 68.0): add(fx, paper(), t, db(-15), (-.2, .2)[t > 67.9])
for t in (94.35, 94.6, 94.85, 102.75, 102.89, 103.03): add(fx, pop(rng.choice([330, 370, 392])), t, db(-21))
for t, d in ((38.45, .8), (62.3, .78), (at("najir", 311) + .5, 1.26), (at("law", 112) + .75, .8)): add(fx, marker(d), t, db(-17))
for t in (109.75, 111.25): add(fx, pop(392), t, db(-21))
fx = fx + reverb(fx, 1.3, 5000) * .22

# ---- voice: gentle clean-up only, never faster or slower
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "scripts/introduction/voice.flac", "-af", "highpass=f=78,equalizer=f=260:t=q:w=1.1:g=-1.6,equalizer=f=3300:t=q:w=1.0:g=1.8,acompressor=threshold=-24dB:ratio=2.4:attack=12:release=160:makeup=1.5,deesser=i=0.25", "-ar", str(SR), "-ac", "1", "-f", "f32le", "/tmp/intro-voice.f32"], check=True)
v = np.fromfile("/tmp/intro-voice.f32", dtype=np.float32).astype(float); os.remove("/tmp/intro-voice.f32")
v *= db(-19.5) / np.sqrt(np.mean(v[np.abs(v) > db(-45)] ** 2)); voice = np.zeros((N, 2)); add(voice, np.stack([v, v], 1), V0)
hop = 480; e = np.array([np.sqrt(np.mean(voice[i:i + hop, 0] ** 2)) for i in range(0, N, hop)]); k = np.exp(-.5 * (np.arange(-60, 61) / 22) ** 2); e = np.convolve((e > db(-42)).astype(float), k / k.sum(), "same"); duck = np.interp(np.arange(N), np.arange(len(e)) * hop, 1 - .5 * np.clip(e * 1.6, 0, 1))
music *= db(-31.5) / np.sqrt(np.mean(music ** 2))
mix = voice + music * duck[:, None] + fx
stems = "--stems" in sys.argv
def write(x, name): subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", A + name], input=x.astype(np.float32).tobytes(), check=True)
write(mix, "premix.wav")
if stems: write(music * duck[:, None], "music.wav"); write(fx, "sfx.wav"); write(voice, "voice-clean.wav")
m = subprocess.run(["ffmpeg", "-hide_banner", "-i", A + "premix.wav", "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr; lufs = float(m.rsplit("I:", 1)[1].split("LUFS")[0])
g = -15.0 - lufs
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", A + "premix.wav", "-af", f"volume={g:.2f}dB,aresample=192000,alimiter=limit={db(-1.8):.4f}:attack=4:release=60:level=false,aresample=48000", "-c:a", "pcm_s24le", A + "mix.wav"], check=True); os.remove(A + "premix.wav")
print("premix", lufs, "gain", round(g, 2)); r = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9); print("rms dB voice/music/fx", *(round(r(x), 1) for x in (voice, music * duck[:, None], fx)))
