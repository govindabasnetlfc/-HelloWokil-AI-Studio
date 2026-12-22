# Music bed and a few synthesized effects for the 4G reel (no samples, no memes).
# Arc: playful office pluck → cut on "झ्याप्प" → sneaky investigative pizzicato → light tension →
# tech beat (network jam) → cinematic tension (income, Ncell decision) → clean minimal (law, proof) →
# sarcastic resolution (offers, SMS) → warm lift when the power returns → logo sting.
# It ducks under every spoken word. Usage (from remotion/):
#   python3 scripts/internet-4g/sound.py src/reels/internet-4g/words.json public
import json, os, sys, wave
import numpy as np

words, pub = sys.argv[1], sys.argv[2]
SR, FPS = 48000, 30
W = json.load(open(words))["words"]
rng = np.random.default_rng(4)
strip = lambda s: "".join(ch for ch in s if ch not in "।?!,.…“”\"").strip()

def at(phrase, nth=1):
    toks, seen = [strip(x) for x in phrase.split()], 0
    for i in range(len(W) - len(toks) + 1):
        if all(strip(W[i + k]["w"]) == toks[k] for k in range(len(toks))):
            seen += 1
            if seen == nth: return W[i]["s"]
    raise SystemExit("missing " + phrase)

END = round(W[-1]["e"] * FPS)
OUTRO = (END + 6) / FPS
TOTAL = (END + 6 + 84) / FPS
N = int(TOTAL * SR)
t = np.arange(N) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def write(path, y, w_ms=0.0):
    y = np.asarray(y, dtype=np.float64)
    st = np.stack([y, np.roll(y, int(w_ms * SR / 1000))], axis=1)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR)
        wf.writeframes((np.clip(st, -1, 1) * 32767).astype(np.int16).tobytes())

def lp(x, fc, passes=2):
    k = max(1, int(SR / fc / 2))
    for _ in range(passes): x = np.convolve(x, np.ones(k) / k, mode="same")
    return x

def pad(y, notes, a, b, gain=1.0, bright=0.2, atk=0.6, rel=0.8):
    i0, i1 = max(0, int(a * SR)), min(N, int(b * SR))
    if i1 <= i0: return
    tt = t[i0:i1] - a; L = b - a
    env = np.clip(np.minimum(tt / atk, (L - tt) / rel), 0, 1) ** 1.5
    for k, m in enumerate(notes):
        f = hz(m); s = 0
        for d in (-0.12, 0.0, 0.13):
            ph = 2 * np.pi * f * (1 + d / 100) * tt + k
            s = s + np.sin(ph) + bright * 0.35 * np.sin(2 * ph) + bright * 0.12 * np.sin(3 * ph)
        y[i0:i1] += s / 3 * env * (0.9 if m < 52 else 0.55) * gain

def note(y, m, a, gain=1.0, dec=7.0, length=0.8, wood=0.0):
    """pizzicato / marimba-like pluck"""
    i0 = int(a * SR); i1 = min(N, i0 + int(length * SR))
    if i0 < 0 or i1 <= i0: return
    tt = t[i0:i1] - a; f = hz(m)
    env = np.exp(-tt * dec) * np.minimum(1, tt / 0.003)
    y[i0:i1] += (np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(4 * np.pi * f * tt) * np.exp(-tt * 9) + wood * np.sin(2 * np.pi * f * 3.93 * tt) * np.exp(-tt * 26)) * env * gain

def bass(y, m, a, d, gain=0.3):
    i0 = int(a * SR); i1 = min(N, i0 + int(d * SR))
    if i1 <= i0: return
    tt = t[i0:i1] - a; f = hz(m)
    env = np.minimum(1, tt / 0.006) * np.exp(-tt * 2.2) * np.minimum(1, (d - tt) / 0.03)
    y[i0:i1] += (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(4 * np.pi * f * tt)) * env * gain

def kick(y, a, gain=0.3):
    i0 = int(a * SR); i1 = min(N, i0 + int(0.3 * SR))
    if i0 < 0 or i1 <= i0: return
    tt = t[i0:i1] - a
    y[i0:i1] += np.sin(2 * np.pi * np.cumsum(48 + 80 * np.exp(-tt * 32)) / SR) * np.exp(-tt * 10) * gain

def hat(y, a, gain=0.05, dec=90):
    i0 = int(a * SR); i1 = min(N, i0 + int(0.06 * SR))
    if i0 < 0 or i1 <= i0: return
    n = rng.standard_normal(i1 - i0); n = n - lp(n, 3000, 1)
    y[i0:i1] += n * np.exp(-np.arange(i1 - i0) / SR * dec) * gain

def snap(y, a, gain=0.12):
    i0 = int(a * SR); i1 = min(N, i0 + int(0.14 * SR))
    if i0 < 0 or i1 <= i0: return
    n = rng.standard_normal(i1 - i0); n = lp(n, 7000, 1) - lp(n, 900, 1)
    y[i0:i1] += n * np.exp(-np.arange(i1 - i0) / SR * 34) * gain

def loop(y, a, b, bpm, fn):
    """fn(y, bar, step16, time) for every 16th note between a and b"""
    d, k = 60 / bpm / 4, 0
    while a + k * d < b - 0.02:
        fn(y, k // 16, k % 16, a + k * d); k += 1

c = {
    "off": at("Hello?") - 0.9, "phone": at("टेन्सन"), "shit": at("Shit"), "balcony": at("ह्या, यहाँ") - 2.2, "stairs": at("कौसीमा त") + 0.9, "roof": at("यहाँ पनि… उही") - 0.9, "punch": at("कि क्या हो?"), "ask": at("तपाईंलाई नि") - 0.3, "bought": at("बत्ती जाँदा Wi-Fi") - 0.2, "ques": at("केका लागि"),
    "val": at("अचम्म त"), "but": at("तर Data Pack को Validity"), "why": at("आखिर किन"), "batti": at("गयो, टोलभरिको"),
    "swoop": at("अनि सुरु"), "traffic": at("Traffic Jam!"), "battery": at("त्यसमाथि Tower"), "dead": at("कुरै सकियो"), "claim": at("तर नेपाल टेलिकम"), "split": at("त्यसो भए"), "ta": at("त? अनि यिनको"),
    "income": at("अनि यिनको"), "slam": at("५३ अर्बभन्दा"), "infra": at("Data बेच्नुअघि"), "law": at("अब कानुनले"), "rule": at("दूरसञ्चार सेवाको"), "give": at("दिनुपर्छ"),
    "fine": at("पत्यार लागेन"), "clock": at("तीन घण्टा ४५"), "fifty": at("५० हजार"), "grahak": at("ग्राहकको त्यति"), "slow": at("तर Data Slow"), "proof": at("त्यसैले अर्कोपटक"),
    "suggest": at("अनि NTC र Ncell"), "naya": at("नयाँ नयाँ"), "tyati": at("त्यति नै Network"), "sms": at("हरेक दिन SMS"), "some": at("कहिलेकाहीँ"), "paid": at("हामीले पैसा"), "no": at("होइन!", 3),
    "cta": at("तपाईंको Area"), "power": at("बत्ती आउने"), "area": at("Area सहित"), "hw": at("अनि HelloWokil"),
}
y = np.zeros(N)

OFF = c["off"]
# 1 — the meeting: soft office pluck from frame 0, dropped dead with the power
def office(y, bar, s, x):
    line = {0: 64, 3: 67, 6: 71, 8: 76, 11: 71, 14: 67} if bar % 2 == 0 else {0: 60, 3: 64, 6: 67, 8: 72, 11: 67, 14: 64}
    if s in line and x < OFF - 0.05: note(y, line[s], x, 0.12, dec=8, length=min(0.6, OFF - x))
loop(y, 0, OFF, 100, office)
pad(y, [52, 59, 64, 67], 0, OFF, 0.4, 0.3, atk=0.02, rel=0.02)
# 2 — sneaky tiptoe pizzicato (E minor, 112 bpm): the search for a signal, one step higher per place
def tiptoe(root, dens=1.0, g=0.17):
    def fn(y, bar, s, x):
        line = {0: 0, 3: 3, 6: 7, 8: 6, 11: 3, 14: 2} if bar % 2 == 0 else {0: 0, 3: 3, 6: 7, 8: 10, 10: 7, 12: 6, 14: 3}
        if s in line and (dens >= 1 or s % 8 in (0, 6)): note(y, root + 12 + line[s], x, g, dec=11, length=0.35, wood=0.25)
        if s in (0, 8): bass(y, root - 12 + (0 if s == 0 else 7), x, 0.22, 0.3)
        if s % 4 == 2: hat(y, x, 0.03)
        if s in (4, 12) and dens >= 1: snap(y, x, 0.045)
    return fn
# silence after the cut (the room is really quiet), a small hopeful step with the phone, then the walk
loop(y, c["phone"], c["phone"] + 2.0, 112, tiptoe(52, 0.5, 0.13))
loop(y, c["balcony"], c["stairs"], 112, tiptoe(52, 0.5, 0.13))
loop(y, c["stairs"], c["roof"], 112, tiptoe(54, 1, 0.15))
pad(y, [45, 52, 57, 60], c["roof"], c["punch"] - 0.1, 0.18, 0.15, atk=0.6)
for k, m in enumerate([71, 70, 69, 64]): note(y, m, c["punch"] + 0.95 + k * 0.13, 0.12, dec=8, wood=0.3)
for m in (40, 47, 52, 59): pad(y, [m], c["ask"], c["bought"] + 0.4, 0.3, 0.2, atk=0.3, rel=0.6)
# 3 — "for what?": light tension, half-time
def tense(ch, k16=(0, 10), g=0.12):
    def fn(y, bar, s, x):
        h = ch[bar % len(ch)]
        if s == 0: pad(y, h, x, x + 2.3, 0.24, 0.12, atk=0.15, rel=0.4)
        if s in k16: kick(y, x, 0.24)
        if s % 2 == 0: note(y, h[-1] + (12 if s % 8 < 4 else 0), x, g * (1 if s % 4 == 0 else 0.55), dec=14, length=0.2, wood=0.3)
        if s % 4 == 2: hat(y, x, 0.03)
    return fn
A = [[40, 52, 55, 59], [36, 52, 55, 60], [45, 52, 57, 60], [47, 54, 57, 63]]
loop(y, c["bought"], c["ques"] - 0.1, 104, tense(A))
# 5 — network down / validity counting: a clock that never stops
loop(y, c["val"], c["but"] - 0.1, 104, tense([[40, 47, 52, 58]], (0,), 0.06))
def ticker(y, bar, s, x):
    if s % 2 == 0: note(y, 88 if s % 4 == 0 else 83, x, 0.09, dec=26, length=0.12, wood=0.5)
    if s % 8 == 0: bass(y, 40 if s == 0 else 41, x, 0.4, 0.28)
loop(y, c["but"], c["why"] - 0.15, 120, ticker)
# 6 — why? the valley: wide hush, then the tech beat builds into the jam (124 bpm)
pad(y, [40, 47, 55, 59, 66], c["why"], c["batti"] + 0.1, 0.36, 0.35, atk=0.3, rel=0.12)
def tech(level):
    prog = [[40, 52, 55, 59], [36, 52, 55, 60], [43, 50, 55, 59], [38, 50, 57, 62]]
    def fn(y, bar, s, x):
        h = prog[bar % 4]
        if s % 4 == 0: kick(y, x, 0.32 if level > 1 else 0.2)
        if s % 4 == 2: bass(y, h[0], x, 0.2, 0.32)
        if s in (4, 12) and level > 1: snap(y, x, 0.1)
        if s % 2 == 0 or level > 2: note(y, h[1 + (s // 2) % 3] + 12 * (1 + (s % 8 == 6)), x, 0.085, dec=13, length=0.25)
        if s % 2 == 1 and level > 1: hat(y, x, 0.028)
        if s == 0: pad(y, h[1:], x, x + 2.0, 0.16, 0.35, atk=0.1, rel=0.3)
    return fn
loop(y, c["batti"] + 0.15, c["swoop"] - 0.05, 124, tech(1))
loop(y, c["swoop"], c["battery"] - 0.05, 124, tech(3))
# 7 — battery drains: the beat slows down and dies on "सकियो"
x, d, k = c["battery"], 0.24, 0
while x < c["dead"]:
    kick(y, x, 0.26 * (1 - k * 0.04)); note(y, 64 - k // 2, x + d / 2, 0.08, dec=10); x += d; d *= 1.09; k += 1
pad(y, [40, 47, 52], c["battery"], c["dead"] + 0.1, 0.3, 0.1, atk=0.2, rel=0.08)
pad(y, [28, 40], c["dead"], c["claim"] + 0.3, 0.5, 0.05, atk=0.02, rel=0.5)
# 8 — claim vs five minutes: investigative pulse
loop(y, c["claim"], c["ta"] - 0.05, 104, tense(A, (0, 6, 10)))
# 9 — income: a cheeky slot-machine groove, one huge hit on ५३, then heavier
def slot(y, bar, s, x):
    h = [[48, 55, 60, 64], [45, 52, 57, 60], [41, 53, 57, 60], [43, 53, 59, 62]][bar % 4]
    if s % 4 == 0: bass(y, h[0] - (0 if s % 8 == 0 else 5), x, 0.24, 0.32)
    if s % 8 == 4: snap(y, x, 0.07)
    if s in (0, 3, 6, 8, 11, 14): note(y, h[1 + (s // 3) % 3] + 12, x, 0.13, dec=10, wood=0.35, length=0.35)
    if s % 4 == 2: hat(y, x, 0.03)
loop(y, c["income"], c["slam"] - 0.12, 116, slot)
kick(y, c["slam"], 1.0)
pad(y, [29, 41, 48, 53, 60, 65], c["slam"], c["infra"] + 0.2, 0.5, 0.5, atk=0.01, rel=0.5)
loop(y, c["infra"], c["law"] - 0.1, 100, tense([[41, 53, 56, 60], [43, 53, 58, 62]], (0, 8), 0.1))
# 10 — the law: clean, calm, major, very little under the reading
CL = [[48, 55, 60, 64], [45, 55, 60, 64], [41, 53, 57, 60], [43, 55, 59, 62]]
def clean(level):
    def fn(y, bar, s, x):
        h = CL[bar % 4]
        if s == 0: pad(y, h, x, x + 3.0, 0.3, 0.12, atk=0.4, rel=0.7)
        if s in ((0, 6, 12) if level == 1 else (0, 4, 6, 10, 12)): note(y, h[1 + (s // 4) % 3] + 12, x, 0.09, dec=5, length=1.0)
        if level > 1 and s % 8 == 0: kick(y, x, 0.16)
        if level > 1 and s % 4 == 2: hat(y, x, 0.022)
    return fn
loop(y, c["law"], c["rule"] - 0.05, 92, clean(2))
loop(y, c["rule"], c["give"], 92, clean(1))
pad(y, [48, 55, 60, 64, 72], c["give"], c["fine"], 0.42, 0.3, atk=0.05, rel=0.35)
# 11 — the Ncell decision: cinematic, ticking, stamp on ५० हजार, resolves for the customer
loop(y, c["clock"] - 1.9, c["fifty"] - 0.1, 96, tense([[38, 50, 53, 57], [34, 50, 53, 58]], (0, 8), 0.1))
pad(y, [26, 38, 45, 50, 53], c["fifty"] + 0.25, c["grahak"] + 0.2, 0.5, 0.35, atk=0.01, rel=0.4)
loop(y, c["grahak"], c["slow"] - 0.15, 96, clean(2))
# 12 — careful: slow is not down; then a useful checklist groove
loop(y, c["slow"], c["proof"] - 0.1, 100, tense([[45, 52, 57, 60], [44, 52, 56, 59]], (0,), 0.08))
loop(y, c["proof"], c["suggest"] - 0.1, 104, clean(2))
# 13 — the sarcastic suggestion: the slot groove returns, small and polite, falls flat on "Network"
loop(y, c["suggest"], c["tyati"] - 0.1, 116, slot)
loop(y, c["tyati"], c["sms"] - 0.1, 104, clean(2))
loop(y, c["sms"], c["some"] - 0.1, 116, slot)
loop(y, c["some"], c["paid"] - 0.1, 104, clean(1))
# 14 — "not to look at the word 4G": swell and one hard stop
pad(y, [40, 47, 52, 55], c["paid"], c["no"] - 0.04, 0.42, 0.25, atk=2.6, rel=0.03)
for k in range(int((c["no"] - c["paid"]) / 0.29)): kick(y, c["paid"] + k * 0.29, 0.1 + 0.02 * k)
kick(y, c["no"], 1.0)
pad(y, [28, 40, 47, 52], c["no"], c["cta"] + 0.1, 0.5, 0.2, atk=0.01, rel=0.4)
# 15 — rooftop: tiptoe question, then the lights return and it opens up
loop(y, c["cta"], c["power"] - 0.05, 112, tiptoe(57, 1, 0.16))
def warm(y, bar, s, x):
    h = [[48, 55, 60, 64], [43, 55, 59, 62], [45, 52, 57, 60], [41, 53, 57, 60]][bar % 4]
    if s == 0: pad(y, h + [h[-1] + 12], x, x + 2.4, 0.34, 0.35, atk=0.08, rel=0.4)
    if s % 4 == 0: kick(y, x, 0.26)
    if s in (4, 12): snap(y, x, 0.07)
    if s % 2 == 0: note(y, h[1 + (s // 2) % 3] + 12, x, 0.1, dec=8, wood=0.15, length=0.5)
    if s % 4 == 2: bass(y, h[0] - 12, x, 0.22, 0.26); hat(y, x, 0.03)
loop(y, c["power"], OUTRO - 0.05, 112, warm)
# 16 — logo sting
pad(y, [36, 48, 55, 60, 64, 67, 72], OUTRO, TOTAL, 0.55, 0.45, atk=0.02, rel=1.1)
kick(y, OUTRO, 0.7)
for k, m in enumerate([72, 76, 79, 84, 88]): note(y, m, OUTRO + 0.08 + k * 0.11, 0.17, dec=2.6, length=2.0)

# even out the sections (plucks are much quieter than pads), keeping some of the arc
def level(y, target=0.16, amount=0.65, win=2.4):
    k = int(win * SR); hop = SR // 20
    e = np.cumsum(np.concatenate([[0.0], y ** 2])); i = np.arange(0, N, hop)
    a, b = np.clip(i - k // 2, 0, N), np.clip(i + k // 2, 0, N)
    r = np.sqrt((e[b] - e[a]) / np.maximum(1, b - a))
    return y * np.interp(np.arange(N), i, np.clip((target / (r + 1e-4)) ** amount, 0.4, 3.2))
y = level(y)

# duck: −9 dB under speech, back up fast in the gaps
duck = np.ones(N)
for w in W: duck[max(0, int((w["s"] - 0.07) * SR)):min(N, int((w["e"] + 0.1) * SR))] = 10 ** (-9 / 20)
k = int(0.2 * SR); duck = np.convolve(np.pad(duck, k, mode="edge"), np.ones(k) / k, mode="same")[k:-k]
y = lp(y * duck, 6500, 1)
y = np.tanh(y / (np.percentile(np.abs(y), 99.8) + 1e-9) * 0.9) * 0.5
y[-int(0.25 * SR):] *= np.linspace(1, 0, int(0.25 * SR))
write(os.path.join(pub, "reels/internet-4g/audio/bed.wav"), y, 6)
print("bed", round(TOTAL, 2), "s")
