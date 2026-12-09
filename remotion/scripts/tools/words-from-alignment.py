#!/usr/bin/env python3
"""Word timings from an ElevenLabs alignment.json (character timestamps).

Usage: python3 words-from-alignment.py <alignment.json> <out.json> [offsetSec]
Text inside [audio tags] is skipped. Each word keeps its punctuation; times are seconds.
"""
import json, sys

src, out = sys.argv[1], sys.argv[2]
offset = float(sys.argv[3]) if len(sys.argv) > 3 else 0.0
a = json.load(open(src, encoding="utf-8"))
ch, st, en = a["characters"], a["character_start_times_seconds"], a["character_end_times_seconds"]
words, cur, s0, e0, intag = [], "", None, None, False
for c, s, e in zip(ch, st, en):
    if c == "[":
        intag = True
    if intag:
        if c == "]":
            intag = False
        continue
    if c.isspace():
        if cur:
            words.append({"w": cur, "s": round(s0 + offset, 3), "e": round(e0 + offset, 3)})
        cur, s0 = "", None
        continue
    if s0 is None:
        s0 = s
    cur += c
    e0 = e
if cur:
    words.append({"w": cur, "s": round(s0 + offset, 3), "e": round(e0 + offset, 3)})
json.dump({"source": src, "words": words}, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print(len(words), "words, last ends", words[-1]["e"])
