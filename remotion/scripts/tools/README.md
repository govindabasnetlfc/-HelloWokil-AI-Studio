# Small helper tools

Run these from `remotion/`. They never hold a key: requests to api.elevenlabs.io send the placeholder `proxy-injected`, and the cloud environment's network proxy adds the real key. Every ElevenLabs call costs credits, so get the user's approval of the voice and the cost first.

| Tool | What it does |
| --- | --- |
| `tts.mjs` | One ElevenLabs take with character timestamps. `NODE_USE_ENV_PROXY=1 NODE_NO_WARNINGS=1 node scripts/tools/tts.mjs <voiceId> <outDir> <textFile> [speed stability style seed]` writes `audio.mp3` and `alignment.json` (model eleven_v4, language ne). |
| `stt.mjs` | ElevenLabs Scribe transcript of a take, for checking pronunciation: `NODE_USE_ENV_PROXY=1 node scripts/tools/stt.mjs audio.mp3`. |
| `splice-sentence.py` | Replaces one sentence of `<dir>/audio-raw.mp3` with the same sentence (or new words) from a separate take, cutting inside real silences and rebuilding `alignment-raw.json`: `python3 scripts/tools/splice-sentence.py <dir> <newTakeDir> "<old sentence>" "<new sentence>"`. Never change the voice's speed. |
| `stills.mjs` | Renders a few frames of a composition: `node scripts/tools/stills.mjs BirPharmacyReel /tmp/st 0,120,300`. |
| `sheet.py` | Contact sheet of those frames: `python3 scripts/tools/sheet.py /tmp/st /tmp/sheet.png 6`. |
| `upload-encode.sh` | Final re-encode for phones (yuv420p, BT.709, limited range, 9:16): `bash scripts/tools/upload-encode.sh video.mp4 ../exports/<name>-reel.mp4`. |
