# Puts the owner's v6 voice takes into the tutorial videos.
#
#   1. Save the takes as remotion/public/narration/tutorial6/take-1.mp3 … take-5.mp3
#      (the text of each is exports/tutorial-v6-tts/take-N.txt).
#   2. Word times from ElevenLabs Scribe (the proxy adds the key):
#        for n in 1 2 3 4 5; do node remotion/scripts/tools/stt-words.mjs \
#          remotion/public/narration/tutorial6/take-$n.mp3 remotion/public/narration/tutorial6/take-$n.stt.json; done
#   3. python3 remotion/scripts/tutorial/apply-voice-v6.py
#      (TAKES=takes-feature.json voices only the nine feature videos; pieces it leaves out keep
#      their estimated timing and no audio)
#
# Each take holds several pieces (exports/tutorial-v6-tts/takes.json). The script words (display
# forms, as in display.json) are lined up with Scribe's words, so every piece gets its own slice
# of its take and its words their real times. script.json is rewritten with estimated=false; the
# videos then follow the voice, and scenes keyed to phrases move with it.
import difflib, json, pathlib, re, sys

root = pathlib.Path(__file__).resolve().parents[3]
tts = root / "exports/tutorial-v6-tts"
disp = json.loads((tts / "display.json").read_text())
import os
takes = json.loads((tts / os.environ.get("TAKES", "takes.json")).read_text())
ndir = pathlib.Path(os.environ.get("NDIR", root / "remotion/public/narration/tutorial6"))

SAID = {"app.hellowokil.com": "एप डट हेलो वकिल डट कम", "HelloWokil": "हेलो वकिल", "ने.का.प.": "नेपाल कानून पत्रिका", "२००": "दुई सय", "२०": "बीस",
        "वि.सं.": "विक्रम संवत", "ई.सं.": "इस्वी संवत", "५": "पाँच", "/": "", "+": "प्लस", "रोपनी-आना": "रोपनी आना",
        "बिघा-कट्ठा": "बिघा कट्ठा", "दुई-तीन": "दुई तीन", "धेरै-धेरै": "धेरै धेरै", "के-के": "के के"}
norm = lambda s: re.sub(r"[।?!,.:;\"“”‘’()\-–—]", "", s).strip().lower()
# loose letters for alignment: no spaces or marks, common spelling variants folded together
FOLD = str.maketrans({"ं": "ँ", "ी": "ि", "ू": "ु", "ई": "इ", "ऊ": "उ", "ष": "स", "श": "स", "ण": "न", "व": "ब", "ॅ": None, "़": None, "्": None})
def loose(t):
    t = re.sub(r"[\s।?!,.:;\"“”‘’()\-–—/+]", "", t.lower()).translate(FOLD)
    return list(t)

# English words Scribe writes in Devanagari, back to the Latin the display text uses (only
# spellings that never appear in display.json, so forced-aligned takes are not touched)
HEARD_EN = {k: v for k, v in {"ट्युटोरियल": "tutorial", "भिडियो": "video", "स्क्रिन": "screen", "स्टेप": "step",
            "बाइ": "by", "पॉज": "pause", "पेज": "page", "फीचर": "feature", "फिचर": "feature", "मेसेज": "message",
            "क्लिक": "click", "ट्र्याक": "track"}.items() if all(k not in t for t in disp.values())}
import subprocess
def silences(path):
    log = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-af", "silencedetect=noise=-38dB:d=0.1", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", log)]
    en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
    return list(zip(st, en))
def duration(path):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)], capture_output=True, text=True).stdout)

def display_words(text):
    # same reading of quotes as make-v6-timing.py: words inside "…" are button names (ui)
    out, ui = [], False
    for para in (p for p in text.split("\n\n") if p.strip()):
        for t in para.split():
            opens = bool(t.count('"')) and t.startswith('"')
            core = t.replace('"', "")
            is_ui = ui or opens
            if t.count('"') % 2 == 1:
                ui = not ui
            if not core:
                continue
            item = {"w": core}
            if is_ui and core != "/":
                item["ui"] = True
            out.append(item)
    return out

script = {"estimated": False, "segments": {}}
for take, pieces in takes.items():
    mp3 = ndir / f"{take}.mp3"
    stt = ndir / f"{take}.stt.json"
    if not mp3.exists() or not stt.exists():
        sys.exit(f"missing {mp3.name} or {stt.name}")
    sw = [w for w in json.loads(stt.read_text())["words"] if w.get("type") == "word"]
    # Character-level alignment: Scribe joins words ("सिकाउँछु।चाहिँदा"), writes English in
    # Devanagari ("क्लिक") and varies spellings, so whole-word matching misses a lot. Both sides
    # are reduced to a loose letter string; every heard letter carries a time inside its word.
    H, Ht = [], []
    for w in sw:
        # the brand as written in the voice text (IPA) or as Scribe heard it, back to letters
        t = re.sub(r"/hɛloʊwʌkɪl/|hellokal|hellokill", "हेलोवकिल", w["text"], flags=re.I)
        for dev, lat in HEARD_EN.items():
            t = t.replace(dev, lat)
        cs = loose(t)
        for k, ch in enumerate(cs):
            H.append(ch)
            Ht.append((w["start"] + (w["end"] - w["start"]) * k / len(cs), w["start"] + (w["end"] - w["start"]) * (k + 1) / len(cs)))
    words, said, back, S, span = {}, [], [], [], []
    for pid in pieces:
        words[pid] = display_words(disp[pid])
        for k, w in enumerate(words[pid]):
            core = re.sub(r"[।?!,:;]+$", "", w["w"])
            for tok in (SAID.get(core, core).split() or [""]):
                cs = loose(tok)
                said.append(tok)
                back.append((pid, k))
                span.append((len(S), len(S) + len(cs)))
                S.extend(cs)
    hit = [None] * len(S)
    sm = difflib.SequenceMatcher(None, S, H, autojunk=False)
    for a0, b0, n in sm.get_matching_blocks():
        for i in range(n):
            hit[a0 + i] = Ht[b0 + i]
    times = []
    for s0, s1 in span:
        hs = [hit[i] for i in range(s0, s1) if hit[i]]
        times.append((hs[0][0], hs[-1][1]) if hs else None)
    # tokens with no heard letters: between their neighbours
    for i, t in enumerate(times):
        if t is None:
            prev = next((times[j] for j in range(i - 1, -1, -1) if times[j]), (0, 0))
            nxt = next((times[j] for j in range(i + 1, len(times)) if times[j]), (prev[1] + 0.3, prev[1] + 0.3))
            times[i] = (prev[1], max(prev[1], nxt[0]))
    match = sum(1 for h in hit if h) / max(1, len(S))
    print(f"{take}: {len(said)} script tokens, {len(sw)} heard words, {match:.0%} of letters matched")
    # display word times, then each piece's slice of the take
    span = {}
    for i, (pid, k) in enumerate(back):
        s, e = times[i]
        w = words[pid][k]
        w["s"] = min(w.get("s", s), s)
        w["e"] = max(w.get("e", e), e)
    bounds = []
    for pid in pieces:
        ws = words[pid]
        bounds.append((pid, ws[0]["s"], ws[-1]["e"]))
    # cut points: the middle of the real pause between two pieces (ffmpeg silencedetect), so no
    # piece starts with the tail of the one before or loses its first syllable
    sil = silences(mp3)
    total = duration(mp3)
    cuts = [0.0]
    for n in range(len(bounds) - 1):
        guess = (bounds[n][2] + bounds[n + 1][1]) / 2
        near = [x for x in sil if x[1] > guess - 0.8 and x[0] < guess + 0.8 and x[1] - x[0] >= 0.12]
        if near:
            a0, a1 = min(near, key=lambda x: abs((x[0] + x[1]) / 2 - guess))
            cuts.append((a0 + a1) / 2)
        else:
            cuts.append(guess)
    cuts.append(total)
    for n, (pid, s, e) in enumerate(bounds):
        a, z = cuts[n], cuts[n + 1]
        if n == 0:
            a = max(0.0, s - 0.25)
        if n == len(bounds) - 1:
            z = min(total, e + 0.45)
        ws = [dict(w, s=round(max(0.0, w["s"] - a), 3), e=round(max(0.0, w["e"] - a), 3)) for w in words[pid]]
        script["segments"][pid] = {"dur": round(z - a + 0.1, 3), "words": ws, "audio": {"file": f"narration/tutorial6/{take}.mp3", "from": round(a, 3), "to": round(z, 3)}}

out = pathlib.Path(os.environ.get("OUT", root / "remotion/src/reels/tutorial6/script.json"))
missing = [k for k in disp if k not in script["segments"]]
if missing:
    # pieces this set of takes does not voice (the full video's overview, bridges and ending):
    # keep their estimated timing from the earlier script.json, with no audio
    old = json.loads(out.read_text())["segments"] if out.exists() else {}
    lost = [k for k in missing if k not in old]
    if lost:
        sys.exit(f"pieces with no voice and no earlier timing: {lost}")
    for k in missing:
        script["segments"][k] = {kk: vv for kk, vv in old[k].items() if kk != "audio"}
    print(f"kept estimated timing (no voice) for {len(missing)} pieces: {', '.join(missing)}")
out.write_text(json.dumps(script, ensure_ascii=False) + "\n")
print(f"wrote {out}: {len(script['segments'])} pieces with real timings")
