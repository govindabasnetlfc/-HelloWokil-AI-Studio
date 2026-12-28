#!/usr/bin/env bash
# Renders the v6 tutorial videos (full + 01–09) into exports/tutorial-v6/.
#   bash remotion/scripts/tools/render-tutorial6.sh [ids…]      (default: 07 01 02 03 04 05 06 08 09 Full)
# Each: H.264 1080p, AAC. Until a voice is in script.json the files are drafts without narration
# (sound effects and the shared logo ending only), named *-no-voice. With the voice (01–09 only;
# the full video stays silent for now), each file is mastered: loudness -14 LUFS, true peak
# -1.5 dB (a limiter after loudnorm keeps the AAC peaks under -1 dB), TV-range yuv420p BT.709 for phones and YouTube, faststart.
set -euo pipefail
cd "$(dirname "$0")/../.."
BIN=$(ls -d /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell | head -1)
OUT=../exports/tutorial-v6
mkdir -p "$OUT"
EST=$(python3 -c "import json;print(json.load(open('src/reels/tutorial6/script.json')).get('estimated',False))")
SUF=$([ "$EST" = "True" ] && echo "-no-voice" || echo "")
IDS=${*:-07 01 02 03 04 05 06 08 09 Full}
for id in $IDS; do
  name=$(python3 - "$id" <<'PY'
import re,sys
s=open('src/reels/tutorial6/data.ts').read()
key='full' if sys.argv[1]=='Full' else sys.argv[1]
m=re.search(r'"?%s"?: \{ title: "[^"]*", file: "([^"]+)"' % re.escape(key), s)
print(m.group(1))
PY
)
  echo "== Tut6-$id → $name$SUF.mp4 ($(date +%H:%M:%S))"
  if [ -z "$SUF" ] && [ "$id" != "Full" ]; then
    npx remotion render "Tut6-$id" "$OUT/.raw-$name.mp4" --codec=h264 --crf=18 --audio-codec=aac --audio-bitrate=320k --browser-executable="$BIN" --concurrency=4 --log=error
    ffmpeg -hide_banner -loglevel error -y -i "$OUT/.raw-$name.mp4" -af "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,alimiter=limit=0.79:attack=2:release=60:level=disabled" -ar 48000 \
      -vf "scale=in_range=full:out_range=tv,format=yuv420p" -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
      -c:v libx264 -preset medium -crf 23 -tune animation -c:a aac -b:a 192k -movflags +faststart "$OUT/$name.mp4"
    rm -f "$OUT/.raw-$name.mp4"
    ls -la "$OUT/$name.mp4"
  else
    npx remotion render "Tut6-$id" "$OUT/$name$SUF.mp4" --codec=h264 --crf=24 --audio-codec=aac --audio-bitrate=192k --browser-executable="$BIN" --concurrency=4 --log=error
    ls -la "$OUT/$name$SUF.mp4"
  fi
done
echo "all done $(date +%H:%M:%S)"
