#!/bin/bash
# Makes the files the composition needs but git does not keep (run from remotion/):
# editing copies of the 4K recordings, the panel stills and the finished sound.
set -e
mkdir -p public/introduction/clips
for f in ../exports/introduction/recordings/*.mp4; do n=$(basename "$f" .mp4); n=${n#*-}
  ffmpeg -v error -y -i "$f" -vf scale=2880:1620:flags=lanczos -c:v libx264 -preset fast -crf 14 -g 15 -bf 0 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -movflags +faststart "public/introduction/clips/$n.mp4"; done
python3 scripts/introduction/shots.py
python3 scripts/introduction/sound.py --stems
