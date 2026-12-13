#!/usr/bin/env python3
"""Turn spoken-form word timings into on-screen (display) words.

Usage: python3 display-words.py <alignment.json> <rules.json> <out words.json>
rules.json: [["spoken words", "display words"], ...]. Each rule replaces the first not-yet-used
occurrence of the spoken word sequence; the merged word spans the first start to the last end.
Use it for numerals ("उन्नाइस" -> "१९"), quotes, and spellings the TTS needed spelled out.
"""
import json, subprocess, sys, os
src, rules, out = sys.argv[1:4]
here = os.path.dirname(os.path.abspath(__file__))
tmp = out + ".tmp"
subprocess.run([sys.executable, os.path.join(here, "words-from-alignment.py"), src, tmp], check=True, capture_output=True)
W = json.load(open(tmp))["words"]; os.remove(tmp)
pos = 0
for spoken, disp in json.load(open(rules)):
    sp, dp = spoken.split(), disp.split()
    for i in range(pos if False else 0, len(W) - len(sp) + 1):
        if [w["w"] for w in W[i:i + len(sp)]] == sp and not W[i].get("_d"):
            s, e = W[i]["s"], W[i + len(sp) - 1]["e"]
            if len(dp) == len(sp):
                new = [{"w": d, "s": W[i + k]["s"], "e": W[i + k]["e"], "_d": 1} for k, d in enumerate(dp)]
            else:
                step = (e - s) / len(dp)
                new = [{"w": d, "s": round(s + k * step, 3), "e": round(s + (k + 1) * step, 3), "_d": 1} for k, d in enumerate(dp)]
            W[i:i + len(sp)] = new
            break
    else:
        sys.exit(f"rule not matched: {spoken}")
for w in W: w.pop("_d", None)
json.dump({"source": src, "words": W}, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print(len(W), "words, last ends", W[-1]["e"])
