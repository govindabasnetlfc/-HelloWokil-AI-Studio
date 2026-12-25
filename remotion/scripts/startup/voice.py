#!/usr/bin/env python3
"""Startup reel voice: take-a (Viraj, one take) kept whole, no cuts and no speed change; light mastering only.
python3 scripts/startup/voice.py -> take-final/audio.wav + src/reels/startup/words.json"""
import json, subprocess
P = "public/narration/startup/"
al = json.load(open(P + "take-a/alignment.json")); W, cur, s0, e0, tag, nl = [], "", 0, 0, False, True
for c, s, e in zip(al["characters"] + ["\n"], al["character_start_times_seconds"] + [0], al["character_end_times_seconds"] + [0]):
    if c == "[": tag = True
    if tag:
        if c == "]": tag = False
        continue
    if c.isspace():
        if cur: W.append({"w": cur, "s": round(s0, 3), "e": round(e0, 3), "p": nl}); nl = False
        cur = ""
        if c == "\n": nl = True
        continue
    if not cur: s0 = s
    cur += c; e0 = e
json.dump({"source": "take-a", "words": W}, open("src/reels/startup/words.json", "w", encoding="utf8"), ensure_ascii=False, indent=0)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", P + "take-a/audio.mp3", "-af",
  "highpass=f=70,equalizer=f=220:t=q:w=1:g=-1.5,equalizer=f=3400:t=q:w=1.2:g=1.8,acompressor=threshold=-24dB:ratio=2.4:attack=8:release=120:makeup=2,loudnorm=I=-16:TP=-2:LRA=7:linear=true,aresample=48000",
  "-ac", "1", "-c:a", "pcm_s16le", P + "take-final/audio.wav"], check=True)
locked = open(P + "script-locked.txt", encoding="utf8").read().split()
print(len(W), "words; same as the approved script:", [w["w"] for w in W] == locked, "; ends", W[-1]["e"])
