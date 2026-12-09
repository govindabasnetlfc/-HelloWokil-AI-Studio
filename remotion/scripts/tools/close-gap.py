# Close one silent gap inside a narration take (e.g. "हेलो … वकिल" -> "हेलोवकिल", owner's request 9 Dec
# 2026). Only silence is removed: the voice itself is not sped up or cut. Writes audio.mp3 and shifts
# every later timestamp in alignment.json by the removed length; meta.json gets the new duration.
#   python3 scripts/tools/close-gap.py public/narration/<slug> <cutStartSec> <cutEndSec>
# Check the cut sits in silence first (both ends below about -70 dB).
import json, subprocess, sys, tempfile, wave
import numpy as np

D, A, B = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
SR = 44100
T = tempfile.mkdtemp()
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{D}/audio.mp3", "-ac", "1", "-ar", str(SR), "-c:a", "pcm_s16le", f"{T}/a.wav"], check=True)
w = wave.open(f"{T}/a.wav")
x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32)
a, b = int(A * SR), int(B * SR)
for name, seg in (("start", x[max(0, a - 441):a + 441]), ("end", x[b - 441:b + 441])):
    db = 20 * np.log10(np.sqrt(np.mean(seg**2)) / 32768 + 1e-9)
    assert db < -60, f"cut {name} is not silent ({db:.1f} dB)"
fade = 220
head, tail = x[:a].copy(), x[b:].copy()
head[-fade:] *= np.linspace(1, 0, fade)
tail[:fade] *= np.linspace(0, 1, fade)
y = np.concatenate([head, tail])
o = wave.open(f"{T}/o.wav", "wb"); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR)
o.writeframes(np.clip(y, -32768, 32767).astype(np.int16).tobytes()); o.close()
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{T}/o.wav", "-c:a", "libmp3lame", "-b:a", "128k", f"{D}/audio.mp3"], check=True)
cut = B - A
al = json.load(open(f"{D}/alignment.json"))
def shift(t):
    return t if t <= A else (A if t < B else t - cut)
for key in ("alignment", "normalized_alignment"):
    if key in al:
        for k in ("character_start_times_seconds", "character_end_times_seconds"):
            al[key][k] = [round(shift(t), 4) for t in al[key][k]]
json.dump(al, open(f"{D}/alignment.json", "w"), ensure_ascii=False)
m = json.load(open(f"{D}/meta.json"))
m["durationSec"] = round(len(y) / SR, 6)
m.setdefault("edits", []).append(f"closed the silent gap {A:.2f}-{B:.2f}s ({cut:.2f}s) on the owner's request")
json.dump(m, open(f"{D}/meta.json", "w"), ensure_ascii=False, indent=2)
print(f"removed {cut:.3f}s of silence at {A:.2f}s; new length {len(y)/SR:.2f}s")
