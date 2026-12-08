#!/usr/bin/env bash
# Re-encode a finished reel so phone apps accept it as 9:16 (Remotion writes yuvj420p,
# full range and an ICC profile, which some uploaders reject as a "wrong aspect ratio").
#   bash scripts/tools/upload-encode.sh in.mp4 out.mp4
set -euo pipefail
in="$1"; out="$2"
ffmpeg -v error -y -i "$in" -map 0:v -map 0:a -map_metadata -1 \
  -vf "scale=1080:1920:in_range=full:out_range=tv,setsar=1,format=yuv420p" \
  -c:v libx264 -preset slow -crf 18 -profile:v high -level:v 4.0 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
  -r 30 -g 60 -c:a copy -movflags +faststart -aspect 9:16 "$out"
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,pix_fmt,sample_aspect_ratio,display_aspect_ratio,color_range -of default=nw=1 "$out"
