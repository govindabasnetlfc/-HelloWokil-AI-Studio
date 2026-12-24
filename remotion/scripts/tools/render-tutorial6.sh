#!/usr/bin/env bash
# Renders the v6 tutorial videos (full + 01–09) into exports/tutorial-v6/.
#   bash remotion/scripts/tools/render-tutorial6.sh [ids…]      (default: 07 01 02 03 04 05 06 08 09 Full)
# Each: H.264 1080p, AAC, faststart. Until the owner's voice is in script.json the files are
# drafts without narration (sound effects and the shared logo ending only), named *-no-voice.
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
  npx remotion render "Tut6-$id" "$OUT/$name$SUF.mp4" --codec=h264 --crf=24 --audio-codec=aac --audio-bitrate=192k --browser-executable="$BIN" --concurrency=4 --log=error
  ls -la "$OUT/$name$SUF.mp4"
done
echo "all done $(date +%H:%M:%S)"
