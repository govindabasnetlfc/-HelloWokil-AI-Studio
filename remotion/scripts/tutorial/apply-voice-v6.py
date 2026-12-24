# Puts the owner's v6 voice takes into the tutorial videos.
#
#   1. Save the takes as remotion/public/narration/tutorial6/take-1.mp3 … take-5.mp3
#      (the text of each is exports/tutorial-v6-tts/take-N.txt).
#   2. Word times from ElevenLabs Scribe (the proxy adds the key):
#        for n in 1 2 3 4 5; do node remotion/scripts/tools/stt-words.mjs \
#          remotion/public/narration/tutorial6/take-$n.mp3 remotion/public/narration/tutorial6/take-$n.stt.json; done
#   3. python3 remotion/scripts/tutorial/apply-voice-v6.py
#
# Each take holds several pieces (exports/tutorial-v6-tts/takes.json). The script words (display
# forms, as in display.json) are lined up with Scribe's words, so every piece gets its own slice
# of its take and its words their real times. script.json is rewritten with estimated=false; the
# videos then follow the voice, and scenes keyed to phrases move with it.
import difflib, json, pathlib, re, sys

root = pathlib.Path(__file__).resolve().parents[3]
tts = root / "exports/tutorial-v6-tts"
disp = json.loads((tts / "display.json").read_text())
takes = json.loads((tts / "takes.json").read_text())
import os
ndir = pathlib.Path(os.environ.get("NDIR", root / "remotion/public/narration/tutorial6"))

SAID = {"app.hellowokil.com": "एप डट हेलोवकिल डट कम", "HelloWokil": "हेलोवकिल", "ने.का.प.": "नेकाप", "२००": "दुई सय", "२०": "बीस",
        "वि.सं.": "विक्रम संवत", "ई.सं.": "इस्वी संवत", "५": "पाँच", "/": "", "+": "प्लस", "रोपनी-आना": "रोपनी आना",
        "बिघा-कट्ठा": "बिघा कट्ठा", "दुई-तीन": "दुई तीन", "धेरै-धेरै": "धेरै धेरै", "के-के": "के के"}
norm = lambda s: re.sub(r"[।?!,.:;\"“”‘’()\-–—]", "", s).strip().lower()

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
    stt_tok = [norm(w["text"]) for w in sw]
    # said tokens of the whole take, each pointing back to (piece, display word)
    words, said, back = {}, [], []
    for pid in pieces:
        words[pid] = display_words(disp[pid])
        for k, w in enumerate(words[pid]):
            core = re.sub(r"[।?!,:;]+$", "", w["w"])
            for tok in (SAID.get(core, core).split() or [""]):
                said.append(norm(tok))
                back.append((pid, k))
    times = [None] * len(said)
    sm = difflib.SequenceMatcher(None, said, stt_tok, autojunk=False)
    for op, a0, a1, b0, b1 in sm.get_opcodes():
        if op == "equal":
            for i in range(a1 - a0):
                times[a0 + i] = (sw[b0 + i]["start"], sw[b0 + i]["end"])
        elif op == "replace":
            s, e = sw[b0]["start"], sw[b1 - 1]["end"]
            n = a1 - a0
            for i in range(n):
                times[a0 + i] = (s + (e - s) * i / n, s + (e - s) * (i + 1) / n)
    # tokens Scribe did not hear: between their neighbours
    for i, t in enumerate(times):
        if t is None:
            prev = next((times[j] for j in range(i - 1, -1, -1) if times[j]), (0, 0))
            nxt = next((times[j] for j in range(i + 1, len(times)) if times[j]), (prev[1] + 0.3, prev[1] + 0.3))
            times[i] = (prev[1], max(prev[1], nxt[0]))
    match = sum(b.size for b in sm.get_matching_blocks()) / max(1, len(said))
    print(f"{take}: {len(said)} script tokens, {len(stt_tok)} heard, {match:.0%} matched")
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
    for n, (pid, s, e) in enumerate(bounds):
        prev_end = bounds[n - 1][2] if n else 0
        next_start = bounds[n + 1][1] if n + 1 < len(bounds) else e + 1.0
        a = max(prev_end + 0.02, s - 0.15, 0)
        z = min(next_start - 0.02, e + 0.3)
        ws = [{k2: v for k2, v in dict(w, s=round(w["s"] - a, 3), e=round(w["e"] - a, 3)).items()} for w in words[pid]]
        script["segments"][pid] = {"dur": round(z - a + 0.15, 3), "words": ws, "audio": {"file": f"narration/tutorial6/{take}.mp3", "from": round(a, 3), "to": round(z, 3)}}

missing = [k for k in disp if k not in script["segments"]]
if missing:
    sys.exit(f"pieces with no voice: {missing}")
out = pathlib.Path(os.environ.get("OUT", root / "remotion/src/reels/tutorial6/script.json"))
out.write_text(json.dumps(script, ensure_ascii=False) + "\n")
print(f"wrote {out}: {len(script['segments'])} pieces with real timings")
