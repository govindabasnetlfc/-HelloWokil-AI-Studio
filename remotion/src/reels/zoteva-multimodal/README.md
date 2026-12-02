# Zoteva AI Post #5: Multimodal AI

1080 × 1920, 30 fps, H.264, in two languages built from the same scenes (`index.ts`):

| Version | Composition id | Voice | Length | Output |
| --- | --- | --- | --- | --- |
| Nepali | `ZotevaMultimodal` | `public/narration/zoteva-multimodal/audio.mp3` | 55.0 s | `exports/zoteva-multimodal-post5.mp4` |
| English | `ZotevaMultimodalEN` | `public/narration/zoteva-multimodal-en/audio.mp3` | 43.6 s | `exports/zoteva-multimodal-post5-en.mp4` |

Each length is the supplied voiceover plus a short CTA hold.

## Files

| File | What it is |
| --- | --- |
| `MultimodalReel.tsx` | `makeMultimodalReel(lang)`: chat panel, menu photo, tiles, chips, rows, comparison, answer, logo finale, captions, sound cues. |
| `timeline.ts` | Types + the Nepali version: named beats (`T.multimodal1`, `T.textRec`, `T.daanjera` …), on-screen text, caption pages. |
| `timeline-en.ts` | The English version: same beat names, mapped to the English words. |
| `words.json`, `words-en.json` | Word timings of the supplied voices. Built by `node scripts/zoteva-words.mjs [ne|en]` from `public/narration/<slug>/alignment.raw.json` (ElevenLabs forced alignment of the final script; Nepali numbers corrected from the waveform). |
| `menu.ts` | The one menu used everywhere: Black tea रु. १२० / Rs. 120, Milk tea १५० / 150, Coffee २०० / 200. |
| `MenuPhoto.tsx` | The illustrated café-menu "photo", with scan line and recognised-text boxes. |
| `ZotevaLogo.tsx` + `logo-data.ts` | The official logo drawn from its own SVG layers; builds up in the finale, static at the top right. |
| `zoteva-brand.ts` | Colours sampled from the Zoteva reference, Poppins/League Spartan loading, motion helpers. |
| `icons.tsx` | Outline icons. |

Assets: `public/brand/zoteva/` (original logo SVG, original 4:5 template SVG, and `zoteva-bg-9x16.png`, the
template's grid, top rule, watermark and footer extended to 9:16), `public/fonts/zoteva/` (Poppins and
League Spartan, SIL OFL), `public/narration/zoteva-multimodal/audio.mp3` (supplied voice),
`public/sfx/{upload,send,snap,scan,sparkle}.wav` (made by `scripts/make-sfx-extra.sh`).

Poppins draws Devanagari digits as Western digits, so U+0966–096F are left to Noto Sans Devanagari
(`POPPINS_RANGE` in `zoteva-brand.ts`); "१२०" stays Nepali.

## Edit and render (from `remotion/`)

```bash
npx remotion studio
npx remotion render ZotevaMultimodal ../exports/zoteva-multimodal-post5.mp4 --codec=h264 --crf=18
npx remotion render ZotevaMultimodalEN ../exports/zoteva-multimodal-post5-en.mp4 --codec=h264 --crf=18
```

In this cloud environment add `--browser-executable=$(ls -d /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell)`.
To change a beat, change its word in `timeline.ts` / `timeline-en.ts`; all motion that hangs off it moves with it.
For a new voiceover: run ElevenLabs forced alignment on the new MP3 + script into
`alignment.raw.json`, then `node scripts/zoteva-words.mjs` (check the OVERRIDES for numbers).

Cover (no captions):

```bash
npx remotion still ZotevaMultimodal ../exports/zoteva-multimodal-post5-cover.png --frame=495 --props='{"hideCaptions":true}'
npx remotion still ZotevaMultimodalEN ../exports/zoteva-multimodal-post5-en-cover.png --frame=392 --props='{"hideCaptions":true}'
```
