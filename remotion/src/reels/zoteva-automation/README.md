# Zoteva AI Post #6: AI Automation Engineer (Nepali)

Composition `ZotevaAutomation`: 1080 × 1920, 30 fps, H.264, 60.9 s (the supplied 59.25 s voice + 1.6 s CTA hold).
Output: `exports/zoteva-automation-post6.mp4`, cover `exports/zoteva-automation-post6-cover.png`, caption `exports/zoteva-automation-post6-caption.md`.

Same series look as Post #5: it reuses `../zoteva-multimodal/` brand colours and fonts (`zoteva-brand.ts`), icons,
the official logo (`ZotevaLogo.tsx`) and the 9:16 background with the top rule, watermark and contact footer.

## Files

| File | What it is |
| --- | --- |
| `AutomationReel.tsx` | Scenes: interview question → role → n8n form to Google Sheets → API request/response → AI draft, approve, send → demo window → First Portfolio Project → roadmap + Comment ‘ROADMAP’. Sound cues at the bottom. |
| `timeline.ts` | Beats (`T.submit`, `T.approve`, `T.send` …), each on a spoken word; caption pages; on-screen spellings (ए आई → AI, एन एट एन → n8n, ए पी आई → API, रोडम्याप → ROADMAP); the dummy demo data. |
| `ui.tsx` | Headings, word reveals, captions, pointer, ripple. |
| `words.json` | Word timings of the supplied voice: `node scripts/zoteva-words.mjs automation` (ElevenLabs forced alignment in `public/narration/zoteva-automation/alignment.raw.json`). |

Audio: voice `public/narration/zoteva-automation/audio.mp3`; low bed `public/sfx/bed-soft.wav`
(`bash scripts/make-bed.sh`, made with ffmpeg); effects from `public/sfx`.

## Render (from `remotion/`)

```bash
npx remotion render ZotevaAutomation ../exports/zoteva-automation-post6.mp4 --codec=h264 --crf=18
npx remotion still ZotevaAutomation ../exports/zoteva-automation-post6-cover.png --frame=258 --props='{"hideCaptions":true}'
```

In this cloud environment add `--browser-executable=$(ls -d /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell)`.
