#!/bin/bash
# deliver.sh <silent render.mp4> <work folder>   (from remotion/): all delivery files into ../exports/introduction
#   1. npx remotion render HelloWokilIntroduction <silent render.mp4> --muted --crf=11 --jpeg-quality=95 --color-space=bt709
#   2. npx remotion render HelloWokilIntroductionCaptions <work folder>/captions --sequence --image-format=png
set -e
RAW=$1; T=$2; O=../exports/introduction; N=$O/HelloWokil-Introduction; A=public/introduction/audio
TAG="-pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv"
# the master goes through two passes at a fixed size, so it stays under GitHub's 100 MB for one file
V="-c:v libx264 -preset medium -b:v 6000k -maxrate 16M -bufsize 32M -profile:v high -g 60 $TAG"
(ffmpeg -v error -y -i "$RAW" $V -pass 1 -passlogfile "$T/pass" -an -f null - && ffmpeg -v error -y -i "$RAW" -i $A/mix.wav -map 0:v -map 1:a $V -pass 2 -passlogfile "$T/pass" -c:a aac -b:a 320k -shortest -movflags +faststart $N-Master.mp4) & P1=$!
ffmpeg -v error -y -i "$RAW" -i $A/mix.wav -map 0:v -map 1:a -c:v libx264 -preset slow -tune animation -crf 23 -maxrate 5M -bufsize 10M -profile:v high -level 4.1 -g 60 $TAG -c:a aac -b:a 160k -shortest -movflags +faststart $N-Web.mp4 & P2=$!
ffmpeg -v error -y -i "$RAW" -i $A/mix.wav -map 0:v -map 1:a -vf scale=1280:720:flags=lanczos -c:v libx264 -preset slow -tune animation -crf 24 -maxrate 2500k -bufsize 5M -profile:v high -g 60 $TAG -c:a aac -b:a 128k -shortest -movflags +faststart $N-720p.mp4 & P3=$!
wait $P1; wait $P2; wait $P3
python3 scripts/introduction/captions.py $N
python3 - "$RAW" "$T/captions" $A/mix.wav $N-Subtitles.mp4 $TAG <<'PY'
import json, sys, glob, subprocess
raw, d, mix, out, *tag = sys.argv[1:]; caps = json.load(open("src/intro/captions.json")); pngs = sorted(glob.glob(d + "/*.png")); assert len(pngs) == len(caps), (len(pngs), len(caps))
cmd = ["ffmpeg", "-v", "error", "-y", "-i", raw]; [cmd.extend(["-i", p]) for p in pngs]; cmd += ["-i", mix]; f = ""; last = "0:v"
for i, c in enumerate(caps): f += f"[{last}][{i + 1}:v]overlay=0:0:format=yuv420:enable='between(t,{c['a']},{c['b']})'[v{i}];"; last = f"v{i}"
subprocess.run(cmd + ["-filter_complex", f.rstrip(";"), "-map", f"[{last}]", "-map", f"{len(pngs) + 1}:a", "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-maxrate", "8M", "-bufsize", "16M", *tag, "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out], check=True)
PY
ffmpeg -v error -y -ss 17.1 -i "$RAW" -frames:v 1 -vf scale=in_color_matrix=bt709:in_range=tv:out_range=pc,format=rgb24 -c:v libwebp -quality 90 $N-Poster.webp
ffmpeg -v error -y -i $A/voice-clean.wav -af "pan=mono|c0=0.5*c0+0.5*c1,volume=6dB,aresample=192000,alimiter=limit=0.77:attack=4:release=60:level=false,aresample=48000" -b:a 192k $N-Voiceover.mp3
