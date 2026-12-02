# Reels

Each reel lives in `src/reels/<slug>/` with:

- `narration.json`: the exact narration script, the ElevenLabs voice and model, the cues
  (phrase + occurrence) that scenes start on, and the captions.
- The composition (for example `MootCourtReel.tsx`), registered in `src/Root.tsx` under the
  `composition` id named in `narration.json`.

Scene timing comes from `narration-timing.ts`: ElevenLabs character timestamps when matching
audio exists in `public/narration/<slug>/`, otherwise an estimate. Changing the script, voice
or settings makes the saved audio stale; the reel then falls back to estimated timing and no audio.

## Commands (run in `remotion/`)

```bash
npm run narration -- <slug> status          # characters, plan, credits, cached audio (free)
npm run narration -- <slug> generate --yes  # paid: one ElevenLabs request -> audio + timestamps
npm run render:reel -- <slug>               # 1080x1920, 30 fps, H.264 MP4 in ../exports/
```

Optional `pauses` in `narration.json` (`[{ "after": "<phrase>", "gapSec": 0.7 }]`) add silence after a
phrase, inside the real gap in the voice; the ElevenLabs audio is kept as `audio-raw.mp3`, the voice is never
sped up, and later timestamps shift with it. Changing only the pauses re-applies them for free.
`post` tightens pacing the same way: `{ "maxGapSec": 0.26, "holds": [{ "after": "<question>", "sec": 0.5 }], "tempo": 1.08 }`
shortens long silences, keeps a set beat after chosen phrases, and (only if asked for a faster read and the
model ignores `voice.settings.speed`) speeds the voice up with ffmpeg rubberband, pitch kept.

`generate` reuses saved audio when nothing changed, and refuses on the ElevenLabs Free plan
(no commercial licence) unless `--allow-free-plan` is passed for an internal test.
Without audio, `render:reel` writes `../exports/<slug>-reel.silent-preview.mp4`.

The ElevenLabs key is never stored in this project: the cloud environment's network proxy adds it
to requests to api.elevenlabs.io. Elsewhere, set `ELEVENLABS_API_KEY` in the shell.

Real HelloWokil footage: `scripts/capture-homepage-typing.cjs <word> <outDir>` captures the
signed-out homepage on a phone while typing into the search box (never submitted).
`scripts/capture-homepage-search.cjs <word> <outDir> [phrase ...]` runs a real signed-out search,
saves each result as its own PNG and records the exact position of phrases to highlight.

Sound effects: `bash scripts/make-sfx.sh` makes `public/sfx/*.wav` with ffmpeg (no downloads).
Reels place them with `components/SfxTrack.tsx`. To check them on their own, render with
`--props='{"muteVoice":true}' --codec=wav`.

## Logo sting (6 s)

`src/logo/LogoSting.tsx` animates the official logo from its own layers
(`public/brand/logo-layers/`, made by `python3 scripts/split-logo.py public/brand/hello-wokil-logo.png public/brand/logo-layers`;
stacked, the layers rebuild the logo pixel for pixel). Renders:

```bash
npx remotion render LogoSting ../exports/logo-sting.mp4 --codec=h264
npx remotion render LogoStingVertical ../exports/logo-sting-vertical.mp4 --codec=h264
npx remotion render LogoSting ../exports/logo-sting.gif --codec=gif --every-nth-frame=2 --scale=0.5 --muted
npx remotion render LogoStingAlpha ../exports/logo-sting-alpha.webm --codec=vp9 --pixel-format=yuva420p --image-format=png --muted
```

(Add `--browser-executable=<installed chrome-headless-shell>` in this cloud environment, as `render-reel.mjs` does.)

## Constitution reel (`constitution-rights`)

`ConstitutionReel.tsx`: "प्रत्येक व्यक्ति" vs "प्रत्येक नागरिक" (examples from Articles 29(1) and 27, then 20(1) and 27). The official PDF pages
and the measured word boxes for the highlights are in `public/reels/constitution-rights/source/`
(`source.json`). Cover still without captions:

```bash
npx remotion still ConstitutionReel ../exports/constitution-rights-cover.png --frame=200 --props='{"cover":true}'
```
