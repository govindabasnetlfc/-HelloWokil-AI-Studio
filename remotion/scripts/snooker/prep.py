#!/usr/bin/env python3
"""Snooker "STRESS LEVEL" reel: edit decision list -> graded 60 fps segments + timeline JSON.

All clips: same grey t-shirt. 8 real pots: four reds on other tables (9536, 9545, 9515, 9522),
then the brick-hall break that alternates red -> brown -> red -> brown (9490, 9495, 9492, 9493).
Event times were checked frame by frame and against audio transients. Ball slow motion is
motion-interpolated from the 60 fps sources (minterpolate); the 30 fps clips stay at real speed.

Usage: python3 prep.py SRC_DIR   (SRC_DIR holds IMG_9490.MOV ...)
Writes remotion/public/snooker/media/*.mp4 and remotion/src/reels/snooker-stress/timeline.json
"""
import json, os, subprocess, sys

FPS = 60
OUT_W, OUT_H = 1440, 2560  # headroom for push-ins; composition is 1080x1920
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
MEDIA = os.path.join(ROOT, "public", "snooker", "media")
TIMELINE = os.path.join(ROOT, "src", "reels", "snooker-stress", "timeline.json")

# Source events (seconds in the source clip), checked frame by frame and against audio transients.
# pocket = where the ball drops, as a fraction of the frame (x, y): used for zooms and stereo position.
EVENTS = {
    "IMG_9536": {"cue": 1.700, "coll": 2.176, "pot": 2.400, "drop": 2.450, "ball": "red", "pocket": (0.90, 0.70), "power": 0.8},
    "IMG_9545": {"cue": 0.654, "coll": 1.534, "pot": 1.583, "drop": 1.900, "ball": "red", "pocket": (0.15, 0.72), "power": 0.7},
    "IMG_9515": {"cue": 2.144, "coll": 2.646, "pot": 3.333, "drop": 3.650, "ball": "red", "pocket": (0.14, 0.79), "power": 0.85},
    "IMG_9522": {"cue": 4.862, "coll": 4.898, "pot": 5.700, "drop": 6.010, "ball": "red", "pocket": (0.70, 0.83), "power": 0.9},
    "IMG_9490": {"cue": 3.990, "coll": 4.515, "pot": 5.183, "drop": 5.468, "ball": "red", "pocket": (0.06, 0.72), "power": 0.8},
    "IMG_9495": {"cue": 2.540, "coll": 2.872, "pot": 3.066, "drop": 3.508, "ball": "brown", "pocket": (0.20, 0.71), "power": 0.75},
    "IMG_9492": {"cue": 2.605, "coll": 3.576, "pot": 4.283, "drop": 4.618, "ball": "red", "pocket": (0.62, 0.66), "power": 1.0},
    "IMG_9493": {"cue": 4.420, "coll": 5.022, "pot": 5.200, "drop": 5.546, "ball": "brown", "pocket": (0.37, 0.70), "power": 0.95},
}

FULL = (0, 0, 2160, 3840)


def crop916(cx, cy, w):
    h = round(w * 16 / 9)
    x = min(max(0, round(cx - w / 2)), 2160 - w)
    y = min(max(0, round(cy - h / 2)), 3840 - h)
    return (x, y, w, h)


def ramp(a, b, before, after, slow=0.25):
    """Eased speed ramp: 1x -> 0.6x -> slow -> 0.6x -> 1x around [a, b]."""
    return [(before, a - 0.08, 1.0), (a - 0.08, a, 0.6), (a, b, slow), (b, b + 0.08, 0.6), (b + 0.08, after, 1.0)]


# Pots: 4 reds on other tables (one each), then the brick-hall break that alternates red -> brown -> red -> brown.
# Each segment: id, clip, crop, pieces [(src_in, src_out, speed)], role, out = transition into the next shot.
SEGMENTS = [
    dict(id="intro_face", clip="IMG_9536", crop=crop916(1250, 1900, 1040), pieces=[(0.00, 0.80, 0.5)], role="face"),
    dict(id="intro_eyes", clip="IMG_9536", crop=crop916(1250, 1830, 620), pieces=[(0.80, 1.10, 0.5)], role="face"),
    dict(id="intro_hand", clip="IMG_9536", crop=crop916(1200, 2010, 860), pieces=[(1.10, 1.40, 0.5)], role="face"),
    dict(id="pot1", clip="IMG_9536", crop=FULL, role="pot", pot=1, out="whipH",
         pieces=[(1.40, 1.70, 0.5)] + ramp(2.26, 2.46, 1.70, 2.95)),
    dict(id="pot2", clip="IMG_9545", crop=FULL, role="pot", pot=2, out="pocketBlack", pieces=[(0.00, 2.25, 1.0)]),
    dict(id="pot3", clip="IMG_9515", crop=FULL, role="pot", pot=3, out="zoomThrough", pieces=[(0.90, 3.95, 1.0)]),
    dict(id="pot4_face", clip="IMG_9522", crop=crop916(1358, 1990, 1000), pieces=[(3.70, 4.55, 0.5)], role="face"),
    dict(id="pot4", clip="IMG_9522", crop=FULL, role="pot", pot=4, out="flash", pieces=ramp(5.48, 5.76, 4.55, 7.20)),
    dict(id="pot5_face", clip="IMG_9490", crop=crop916(1000, 1880, 1040), pieces=[(0.40, 1.10, 0.5)], role="face"),
    dict(id="pot5", clip="IMG_9490", crop=FULL, role="pot", pot=5, out="whipV", pieces=ramp(5.03, 5.25, 3.40, 5.62)),
    dict(id="pot6_face", clip="IMG_9495", crop=crop916(1080, 1840, 960), pieces=[(0.35, 1.05, 0.5)], role="face"),
    dict(id="pot6", clip="IMG_9495", crop=FULL, role="pot", pot=6, out="cueWipe", pieces=ramp(2.94, 3.12, 2.05, 3.40)),
    dict(id="pot7", clip="IMG_9492", crop=FULL, role="pot", pot=7, out="dipBlack", pieces=ramp(4.08, 4.34, 1.95, 5.30)),
    dict(id="pot8_face", clip="IMG_9493", crop=crop916(890, 1720, 1000), pieces=[(0.50, 2.10, 0.5)], role="face"),
    dict(id="pot8", clip="IMG_9493", crop=FULL, role="pot", pot=8, out="bloom", pieces=ramp(5.06, 5.26, 3.72, 5.64, slow=0.22)),
    dict(id="reaction", clip="IMG_9490", crop=crop916(1200, 1330, 1300), pieces=[(6.95, 8.80, 0.5)], role="reaction"),
]

GRADE = (
    "huesaturation=hue=18:saturation=-0.22:intensity=-0.08:colors=g:strength=3,"
    "curves=all='0/0 0.08/0.035 0.5/0.47 0.9/0.93 1/1',"
    "eq=contrast=1.07:saturation=1.0"
)


def src_to_out(seg, start, t):
    """Map a source time inside seg's pieces to output seconds (None if outside)."""
    acc = start
    for a, b, sp in seg["pieces"]:
        if a <= t <= b:
            return acc + (t - a) / sp
        acc += (b - a) / sp
    return None


def seg_duration(seg):
    return sum((b - a) / sp for a, b, sp in seg["pieces"])


def render(seg, src_dir):
    out = os.path.join(MEDIA, seg["id"] + ".mp4")
    x, y, w, h = seg["crop"]
    inputs, chains, labels = [], [], []
    for i, (a, b, sp) in enumerate(seg["pieces"]):
        inputs += ["-ss", f"{a:.4f}", "-t", f"{b - a:.4f}", "-i", os.path.join(src_dir, seg["clip"] + ".MOV")]
        f = f"[{i}:v]crop={w}:{h}:{x}:{y},scale={OUT_W}:{OUT_H}:flags=lanczos,setsar=1,setpts=(PTS-STARTPTS)/{sp}"
        src_fps = 30 if seg["clip"] in ("IMG_9545", "IMG_9515") else 60
        if sp < 0.75 and seg.get("role") == "pot" and src_fps == 60:
            # real motion-compensated slow motion for the ball (smooth 60 fps output)
            f = f.replace(f",setpts=(PTS-STARTPTS)/{sp}", "")
            f += f",minterpolate=fps={round(60 / sp)}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,setpts=(PTS-STARTPTS)/{sp},fps=60"
        elif sp < 1:
            f += ",framerate=fps=60"
        else:
            f += ",fps=60"
        f += f"[p{i}]"
        chains.append(f)
        labels.append(f"[p{i}]")
    n = len(labels)
    graph = ";".join(chains) + ";" + "".join(labels) + f"concat=n={n}:v=1:a=0[c];[c]{GRADE},format=yuv420p[v]"
    frames = round(seg_duration(seg) * FPS)
    cmd = ["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", graph, "-map", "[v]",
           "-frames:v", str(frames), "-r", "60", "-c:v", "libx264", "-preset", "slow", "-crf", "13",
           "-g", "30", "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709",
           "-colorspace", "bt709", "-movflags", "+faststart", out]
    subprocess.run(cmd, check=True)
    return frames


def main():
    src_dir = sys.argv[1]
    only = set(sys.argv[2:])
    os.makedirs(MEDIA, exist_ok=True)
    t = 0.0
    timeline = {"fps": FPS, "segments": [], "pots": []}
    from concurrent.futures import ThreadPoolExecutor
    todo = [sg for sg in SEGMENTS if not only or sg["id"] in only]
    if os.environ.get("SKIP_RENDER") != "1":
        with ThreadPoolExecutor(max_workers=int(os.environ.get("WORKERS", "2"))) as ex:
            for sg, fr in zip(todo, ex.map(lambda sg: render(sg, src_dir), todo)):
                print("rendered", sg["id"], fr, "frames", flush=True)
    for seg in SEGMENTS:
        frames = round(seg_duration(seg) * FPS)
        entry = {"id": seg["id"], "clip": seg["clip"], "src": f"snooker/media/{seg['id']}.mp4",
                 "from": round(t * FPS), "frames": frames, "pieces": seg["pieces"], "crop": seg["crop"],
                 "role": seg.get("role", "face"), "out": seg.get("out")}
        if "pot" in seg:
            ev = EVENTS[seg["clip"]]
            entry["potIndex"] = seg["pot"]
            entry["ball"] = ev["ball"]
            entry["pocket"] = ev["pocket"]
            entry["power"] = ev["power"]
            slow = [p for p in seg["pieces"] if p[2] < 0.5]
            if slow:
                entry["slowFrom"] = round(src_to_out(seg, t, slow[0][0]) * FPS)
                entry["slowTo"] = round(src_to_out(seg, t, slow[0][1]) * FPS)
            for k in ("cue", "coll", "pot", "drop"):
                o = src_to_out(seg, t, ev[k])
                entry[k] = None if o is None else round(o, 4)
            timeline["pots"].append({"n": seg["pot"], "ball": ev["ball"], "frame": round(entry["pot"] * FPS),
                                     "t": entry["pot"], "clip": seg["clip"]})
        timeline["segments"].append(entry)
        t += frames / FPS
    timeline["videoEnd"] = round(t * FPS)
    # ending: completion hold, satisfaction meter, two lines, then the title held about 2.5 s; loops back
    final_pot = timeline["pots"][-1]["frame"]
    timeline["satStart"] = final_pot + 45
    timeline["linesIn"] = timeline["satStart"] + 78
    timeline["titleFrame"] = timeline["videoEnd"] - 16
    timeline["totalFrames"] = timeline["videoEnd"] + 170
    with open(TIMELINE, "w") as f:
        json.dump(timeline, f, indent=1)
    print(json.dumps({s["id"]: [s["from"], s["frames"], s.get("cue"), s.get("pot"), s.get("drop")] for s in timeline["segments"]}))
    print("video end", t)


if __name__ == "__main__":
    main()
