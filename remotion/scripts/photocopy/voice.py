#!/usr/bin/env python3
"""Photocopy reel voice edit. take-b = one full Viraj take (eleven_v4, natural speed). Nothing is sped up or cut:
only a little silence is added before the punchlines, and only where the take is already silent.
take-c-day2 = the changed line "भोलिपल्ट सबै लिएर फेरि गयो, Server Down भन्छन्।" (same voice and settings, calm), put in at the pauses around it.
take-d-loop = the changed citizenship paragraph ("…Photocopy को थुप्रो बोकेर जानुपर्छ…"), one take, put in the same way.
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
# the changed line: out with the old one, from the middle of the pause before it to the middle of the pause after it
def idx(k): T = k.split(); return next(i for i in range(len(W)) if [v["w"] for v in W[i:i + len(T)]] == T)
c = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", P + "take-c-day2/audio.mp3", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).copy()
cw = json.load(open(P + "take-c-day2/words-raw.json")); cw = cw["words"] if isinstance(cw, dict) else cw
cw = [{"w": w.get("text", w.get("w")).strip(), "s": w.get("start", w.get("s")), "e": w.get("end", w.get("e"))} for w in cw]
qc = 10 * np.log10((c[: len(c) // h * h].reshape(-1, h) ** 2).mean(1) + 1e-12); loud = np.flatnonzero(qc > -45); c0, c1 = loud[0] * h / SR, (loud[-1] + 1) * h / SR
k = next(i for i, w in enumerate(cw) if w["w"] == "Server"); mid = np.flatnonzero(qc[int(1.6 * SR / h): int(3.0 * SR / h)] < -45) + int(1.6 * SR / h)
cw[0]["s"], cw[k - 1]["e"], cw[k]["s"], cw[-1]["e"] = c0, mid[0] * h / SR, (mid[-1] + 1) * h / SR, c1
i0, i1 = idx("भोलिपल्ट सबै"), idx("अनि हामीले"); g0, g1 = W[i0]["gap"], W[i1]["gap"]; LEAD, TAIL = 0.40, 0.55 # the pauses around the line
spk = lambda y, a, b: 10 * np.log10(np.mean([v for v in (y[int(a * SR): int(b * SR)][: int((b - a) * SR) // h * h].reshape(-1, h) ** 2).mean(1) if v > 1e-4]))
gain = 10 ** ((spk(x, W[idx("Office बाट")]["s"], g0[0]) - spk(c, c0, c1)) / 20); print("line gain", round(20 * np.log10(gain), 2), "dB")
n = int(0.02 * SR); seg = c[max(0, int((c0 - 0.03) * SR)): int((c1 + 0.06) * SR)] * gain; seg = seg.copy(); seg[:n] *= np.linspace(0, 1, n); seg[-n:] *= np.linspace(1, 0, n); off = min(c0, 0.03)
fr = lambda v: round(v * 30) / 30 # changes are whole frames long, so the scenes around them only move
u0, u1 = g0[0] + 0.06, g1[1] - 0.05; assert u0 < g0[1] and u1 > g1[0]
L0 = LEAD - 0.06 - off + len(seg) / SR - (u1 - u0) - 0.2; TAIL = fr(L0 + TAIL - 0.11) - L0 + 0.11 # 0.2: the pause v1 had inside the old line
new = np.concatenate([np.zeros(int((LEAD - 0.06 - off) * SR), np.float32), seg, np.zeros(round((TAIL - 0.11) * SR), np.float32)]).astype(np.float32); d = len(new) / SR - (u1 - u0); base = u0 + LEAD - 0.06 - c0
mv = lambda w: {**w, "s": w["s"] + d, "e": w["e"] + d, **({"gap": (w["gap"][0] + d, w["gap"][1] + d)} if w.get("gap") else {})}
W = W[:i0] + [{"w": w["w"], "s": w["s"] + base, "e": w["e"] + base, "tag": False} for w in cw] + [mv(w) for w in W[i1:]]
x = np.concatenate([x[: int(u0 * SR)], new, x[int(u1 * SR):]]); q = 10 * np.log10((x[: len(x) // h * h].reshape(-1, h) ** 2).mean(1) + 1e-12)
print("day-two line", round(c1 - c0, 2), "s; film is", round(d, 2), "s longer")
# the changed citizenship paragraph: both sentences from one take, so it keeps one flow
c = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", P + "take-d-loop/audio.mp3", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).copy()
cw = [{"w": w["text"], "s": w["start"], "e": w["end"]} for w in json.load(open(P + "take-d-loop/words-raw.json"))["words"]]; c0, c1 = cw[0]["s"], cw[-1]["e"]
i0, i1 = idx("नागरिकता सरकारले"), idx("अझ Online"); g0, g1 = W[i0]["gap"], W[i1]["gap"]; LEAD, TAIL = 0.435, 0.45
gain = 10 ** ((spk(x, W[i0]["s"], g1[0]) - spk(c, c0, c1)) / 20); print("paragraph gain", round(20 * np.log10(gain), 2), "dB")
off = min(c0, 0.03); seg = (c[int((c0 - off) * SR): int((c1 + 0.05) * SR)] * gain).copy(); seg[:n] *= np.linspace(0, 1, n); seg[-n:] *= np.linspace(1, 0, n)
u0, u1 = g0[0] + 0.06, g1[1] - 0.05; assert u0 < g0[1] and u1 > g1[0]
L0 = LEAD - 0.06 - off + len(seg) / SR - (u1 - u0); TAIL = fr(L0 + TAIL - 0.10) - L0 + 0.10
new = np.concatenate([np.zeros(int((LEAD - 0.06 - off) * SR), np.float32), seg, np.zeros(round((TAIL - 0.10) * SR), np.float32)]).astype(np.float32); d = len(new) / SR - (u1 - u0); base = u0 + LEAD - 0.06 - c0
W = W[:i0] + [{"w": w["w"], "s": w["s"] + base, "e": w["e"] + base, "tag": False} for w in cw] + [mv(w) for w in W[i1:]]
x = np.concatenate([x[: int(u0 * SR)], new, x[int(u1 * SR):]]); q = 10 * np.log10((x[: len(x) // h * h].reshape(-1, h) ** 2).mean(1) + 1e-12)
print("citizenship paragraph", round(c1 - c0, 2), "s; film is", round(d * 30, 2), "frames longer")
# extra silence (s) before the punchlines, and room to breathe in the parcel and file part
ADD = [("सरकारी कार्यालयबाहिरको", 0.12), ("अर्को दिन फेरि लाइन लाग्छ!", 0.32), ("दुई सय", 0.3), ("सरकारी कार्यालयमा बुझाएको", 1 / 3), ("Digital Nepal बनेको", 0.5), ("“Photocopy किन", 0.12)]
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
W = [{"w": w["w"], "s": round(w["s"] + 2e-4, 4), "e": round(w["e"] + 2e-4, 4), "p": w["p"]} for w in W]
for f in [OUT + "/words.json", "src/reels/photocopy/words.json"]:
    json.dump({"source": "take-b, take-c-day2, take-d-loop", "words": W}, open(f, "w", encoding="utf8"), ensure_ascii=False, indent=0)
print("start trimmed", round(a0, 2), "final", round(len(y) / SR, 2), "s,", len(W), "words, last ends", W[-1]["e"])
