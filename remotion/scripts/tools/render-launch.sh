#!/usr/bin/env bash
# Render one HelloWokil launch reel end to end (run from remotion/):
#   bash scripts/tools/render-launch.sh <CompositionId> <export-name> <coverFrame>
# video (h264, crf 18) + audio mix -> warm, compressed master normalised to about -12.5 LUFS
# -> remux -> phone re-encode (upload-encode.sh) -> ../exports/<export-name>-reel.mp4 and a cover.
set -euo pipefail
ID="$1"; NAME="$2"; COVER="${3:-60}"
BIN=$(ls -d /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell | head -1)
T=$(mktemp -d)
npx remotion render "$ID" "$T/v.mp4" --codec=h264 --crf=18 --browser-executable="$BIN" --concurrency=4 --log=error
npx remotion render "$ID" "$T/mix.wav" --codec=wav --browser-executable="$BIN" --log=error
ffmpeg -v error -y -i "$T/mix.wav" -af "equalizer=f=140:t=q:w=0.9:g=2,equalizer=f=3200:t=q:w=1.1:g=2,acompressor=threshold=-20dB:ratio=3:attack=6:release=80:makeup=1.5,loudnorm=I=-12.5:TP=-1.5:LRA=11,aresample=48000" "$T/master.wav"
ffmpeg -v error -y -i "$T/v.mp4" -i "$T/master.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart -shortest "$T/remux.mp4"
bash scripts/tools/upload-encode.sh "$T/remux.mp4" "../exports/$NAME-reel.mp4" > /dev/null
npx remotion still "$ID" "../exports/$NAME-cover.png" --frame="$COVER" --props='{"cover":true}' --browser-executable="$BIN" --log=error
echo "$NAME: $(ffprobe -v error -show_entries format=duration -of csv=p=0 ../exports/$NAME-reel.mp4) s, $(ffmpeg -i ../exports/$NAME-reel.mp4 -af ebur128 -f null - 2>&1 | grep -E '^\s+I:' | tail -1 | xargs)"
rm -rf "$T"
