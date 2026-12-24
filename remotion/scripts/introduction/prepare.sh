#!/bin/bash
# Makes the files the composition needs but git does not keep (run from remotion/):
# editing copies of the screen recordings and the finished sound.
set -e
mkdir -p public/introduction/clips public/introduction/audio
ls ../exports/introduction/recordings/*.mp4 | xargs -P 4 -I{} bash -c 'n=$(basename "{}" .mp4); ffmpeg -v error -y -i "{}" -c:v libx264 -preset fast -crf 15 -g 15 -bf 0 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -movflags +faststart "public/introduction/clips/${n#*-}.mp4"'
python3 scripts/introduction/sound.py --stems
