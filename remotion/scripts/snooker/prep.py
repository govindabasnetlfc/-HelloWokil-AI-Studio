#!/usr/bin/env python3
"""Snooker "STRESS LEVEL" reel: edit decision list -> graded 60 fps segments + timeline JSON.

All clips: same grey t-shirt, same hall. Pots alternate red -> colour as in a real break:
  1 red (IMG_9490)  2 brown (IMG_9495)  3 red (IMG_9492)  4 brown (IMG_9493, final)
Event times were checked frame by frame (60 fps) and against audio transients.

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

# Source events (seconds in the source clip).
EVENTS = {
    "IMG_9490": {"cue": 3.990, "coll": 4.515, "pot": 5.183, "drop": 5.468, "ball": "red", "pocket_pan": -0.75},
    "IMG_9495": {"cue": 2.540, "coll": 2.872, "pot": 3.066, "drop": 3.508, "ball": "brown", "pocket_pan": -0.6},
    "IMG_9492": {"cue": 2.605, "coll": 3.576, "pot": 4.283, "drop": 4.618, "ball": "red", "pocket_pan": 0.45},
    "IMG_9493": {"cue": 4.420, "coll": 5.022, "pot": 5.200, "drop": 5.546, "ball": "brown", "pocket_pan": -0.1},
}

FULL = (0, 0, 2160, 3840)


def crop916(cx, cy, w):
    h = round(w * 16 / 9)
    x = min(max(0, round(cx - w / 2)), 2160 - w)
    y = min(max(0, round(cy - h / 2)), 3840 - h)
    return (x, y, w, h)


# Each segment: id, clip, crop, pieces [(src_in, src_out, speed)], role, blend (smooth slow-mo by frame blending)
SEGMENTS = [
    # Intro: one continuous take of the first shot's preparation, re-framed.
    dict(id="intro_face", clip="IMG_9490", crop=crop916(1000, 1880, 1040), pieces=[(0.30, 1.20, 0.5)], blend=True),
    dict(id="intro_eyes", clip="IMG_9490", crop=crop916(1000, 1790, 660), pieces=[(1.20, 1.62, 0.5)], blend=True),
    dict(id="intro_hand", clip="IMG_9490", crop=crop916(1060, 2060, 900), pieces=[(2.30, 2.84, 0.5)], blend=True),
    dict(id="intro_wide", clip="IMG_9490", crop=crop916(1080, 2300, 1700), pieces=[(3.20, 3.99, 0.75)], blend=True),
    # Pot 1: red, fast and clean.
    dict(id="pot1", clip="IMG_9490", crop=FULL, pieces=[(3.99, 5.60, 1.0)], pot=1),
    # Pot 2: brown, face punch-in then the shot with a short ramp into the pocket.
    dict(id="pot2_face", clip="IMG_9495", crop=crop916(1080, 1840, 960), pieces=[(0.35, 1.05, 0.5)], blend=True),
    dict(id="pot2", clip="IMG_9495", crop=FULL, pieces=[(2.05, 2.90, 1.0), (2.90, 3.12, 0.5), (3.12, 3.34, 1.0)], pot=2),
    # Pot 3: long red from the far end, slow into the pocket, reveal of the net full of reds.
    dict(id="pot3", clip="IMG_9492", crop=FULL, pieces=[(1.95, 4.02, 1.0), (4.02, 4.32, 0.5), (4.32, 5.05, 1.0)], pot=3),
    # Pot 4 (final, best): slow-motion preparation, real-speed strike, ramp near the pocket.
    dict(id="pot4_face", clip="IMG_9493", crop=crop916(890, 1720, 1000), pieces=[(0.70, 2.10, 0.5)], blend=True),
    dict(id="pot4", clip="IMG_9493", crop=FULL, pieces=[(3.72, 5.08, 1.0), (5.08, 5.24, 0.5), (5.24, 5.64, 1.0)], pot=4),
    # Genuine reaction (same session, same shirt).
    dict(id="reaction", clip="IMG_9490", crop=crop916(1200, 1330, 1300), pieces=[(6.95, 8.80, 0.6)], blend=True),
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
        if sp < 1:
            f += ",framerate=fps=60" if seg.get("blend") else ",fps=60"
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
    for seg in SEGMENTS:
        frames = round(seg_duration(seg) * FPS)
        if not only or seg["id"] in only:
            render(seg, src_dir)
            print("rendered", seg["id"], frames, "frames")
        entry = {"id": seg["id"], "clip": seg["clip"], "src": f"snooker/media/{seg['id']}.mp4",
                 "from": round(t * FPS), "frames": frames, "pieces": seg["pieces"], "crop": seg["crop"]}
        if "pot" in seg:
            ev = EVENTS[seg["clip"]]
            entry["pot"] = seg["pot"]
            entry["ball"] = ev["ball"]
            entry["pocketPan"] = ev["pocket_pan"]
            for k in ("cue", "coll", "pot", "drop"):
                o = src_to_out(seg, t, ev[k])
                entry[k] = None if o is None else round(o, 4)
            timeline["pots"].append({"n": seg["pot"], "ball": ev["ball"], "frame": round(entry["pot"] * FPS),
                                     "t": entry["pot"]})
        timeline["segments"].append(entry)
        t += frames / FPS
    timeline["videoEnd"] = round(t * FPS)
    with open(TIMELINE, "w") as f:
        json.dump(timeline, f, indent=1)
    print(json.dumps({s["id"]: [s["from"], s["frames"], s.get("cue"), s.get("pot")] for s in timeline["segments"]}))
    print("video end", t)


if __name__ == "__main__":
    main()
