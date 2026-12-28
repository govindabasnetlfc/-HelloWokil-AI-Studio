#!/usr/bin/env python3
"""Photocopy reel voice edit. take-b = one full Viraj take (eleven_v4, natural speed). Nothing is sped up or cut:
only a little silence is added before the punchlines, and only where the take is already silent.
python3 scripts/photocopy/voice.py -> take-final/audio.wav + words.json + src/reels/photocopy/words.json"""
import json, subprocess, os, re
import numpy as np
SR = 48000; P = "public/narration/photocopy/"; OUT = P + "take-final"
x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", P + "take-b/audio.mp3", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).copy()
raw = json.load(open(P + "take-b/words-raw.json")); raw = raw["words"] if isinstance(raw, dict) else raw
W, tag, after = [], False, False
for w in raw:
    t = w["text"].strip()
    if not t: continue
    if t.startswith("["): tag = True
    if tag:
        if t.endswith("]"): tag = False; after = True
        continue
    W.append({"w": t, "s": w["start"], "e": w["end"], "tag": after and len(W) > 0}); after = False
h = 240; q = 10 * np.log10((x[: len(x) // h * h].reshape(-1, h) ** 2).mean(1) + 1e-12)
def sil(thr=-40, mind=0.05):
    d = np.flatnonzero(np.diff(np.r_[0, (q < thr).astype(int), 0])); return [(a * h / SR, b * h / SR) for a, b in zip(d[::2], d[1::2]) if (b - a) * h / SR >= mind]
S = sil()
# the transcript's word starts after a tag or a full stop are up to 0.3 s late: snap them to the real end of the pause
for i in range(1, len(W)):
    if not (W[i]["tag"] or W[i - 1]["w"][-1] in "।?!,”"): continue
    c = [(s, e) for s, e in S if W[i - 1]["s"] + 0.05 < s and W[i - 1]["e"] - 0.45 < e <= W[i]["s"] + 0.16]
    if c: s, e = max(c, key=lambda k: k[1] - k[0]); W[i]["s"] = e - 0.01; W[i - 1]["e"] = min(W[i - 1]["e"], s + 0.03); W[i]["gap"] = (s, e)
# extra silence (s) before the punchlines
ADD = [("सरकारी कार्यालयबाहिरको", 0.12), ("Server Down!", 0.2), ("अर्को दिन फेरि लाइन लाग्छ!", 0.32), ("“Photocopy किन", 0.12)]
cuts = []
for k, sec in ADD:
    T = k.split(); i = next(i for i in range(len(W)) if [v["w"] for v in W[i:i + len(T)]] == T)
    g = W[i].get("gap"); assert g, ("no silence before", k)
    u = (g[0] + g[1]) / 2; lv = q[int(u * SR / h)]
    if lv > -50: raise SystemExit(f"cut before {k} is not silent ({lv:.0f} dB)")
    cuts.append((u, sec)); print("pause before", k, round(g[1] - g[0], 2), "->", round(g[1] - g[0] + sec, 2))
parts, pos = [], 0.0; a0 = max(0.0, W[0]["s"] - 0.03)
lead = [e for s, e in sil(-45, 0.03) if s < 0.02]; a0 = max(0.0, (lead[0] if lead else 0) - 0.02); pos = a0
for u, sec in cuts: parts += [x[int(pos * SR): int(u * SR)], np.zeros(int(sec * SR), np.float32)]; pos = u
parts.append(x[int(pos * SR):]); y = np.concatenate(parts)
m = lambda t: t - a0 + sum(s for u, s in cuts if u <= t)
W = [{"w": w["w"], "s": m(w["s"]), "e": m(w["e"])} for w in W]
# locked spelling
for a, b in [("पच्चीस", "२५"), ("चौध", "१४"), ("अनुसार,", "अनुसार"), ("भएमा,", "भएमा"), ("सय बुँदे", "१०० बुँदे"), ("उनन्तीसमा", "२९ मा"), ("साठी", "६०")]:
    A, D = a.split(), b.split(); i = next(i for i in range(len(W)) if [v["w"] for v in W[i:i + len(A)]] == A)
    s, e = W[i]["s"], W[i + len(A) - 1]["e"]; st = (e - s) / len(D)
    W[i:i + len(A)] = [{"w": d, "s": s + k * st, "e": s + (k + 1) * st} for k, d in enumerate(D)]
lock = [p.split() for p in re.split(r"\n\s*\n", open(P + "script-locked.txt", encoding="utf8").read().strip())]
flat = [(w, j == 0) for p in lock for j, w in enumerate(p)]
bad = [(a["w"], b[0]) for a, b in zip(W, flat) if a["w"] != b[0]]; assert not bad and len(W) == len(flat), (bad[:5], len(W), len(flat))
for a, b in zip(W, flat): a["p"] = b[1]
os.makedirs(OUT, exist_ok=True); tmp = OUT + "/raw.f32"; y.astype(np.float32).tofile(tmp)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", tmp, "-af",
    "highpass=f=70,equalizer=f=220:t=q:w=1:g=-1.5,equalizer=f=3400:t=q:w=1.2:g=1.8,acompressor=threshold=-20dB:ratio=1.7:attack=12:release=160:makeup=1.5,loudnorm=I=-16:TP=-2:LRA=11:linear=true,aresample=48000",
    "-c:a", "pcm_s16le", OUT + "/audio.wav"], check=True); os.remove(tmp)
W = [{"w": w["w"], "s": round(w["s"], 3), "e": round(w["e"], 3), "p": w["p"]} for w in W]
for f in [OUT + "/words.json", "src/reels/photocopy/words.json"]:
    json.dump({"source": "take-b", "words": W}, open(f, "w", encoding="utf8"), ensure_ascii=False, indent=0)
print("start trimmed", round(a0, 2), "final", round(len(y) / SR, 2), "s,", len(W), "words, last ends", W[-1]["e"])
