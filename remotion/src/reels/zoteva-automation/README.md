# Zoteva AI Post #6: AI Automation Engineer

1080 × 1920, 30 fps, H.264, in two languages built from the same scenes (`index.ts`, `makeAutomationReel(lang)`):

| Version | Composition id | Voice | Length | Output |
| --- | --- | --- | --- | --- |
| Nepali | `ZotevaAutomation` | `public/narration/zoteva-automation/audio.mp3` | 60.9 s | `exports/zoteva-automation-post6.mp4` |
| English | `ZotevaAutomationEN` | `public/narration/zoteva-automation-en/audio.mp3` | 38.8 s | `exports/zoteva-automation-post6-en.mp4` |

Each length is the supplied voice plus a short CTA hold. Covers and caption drafts sit next to the videos in `exports/`.
The English voice came without a script: its words and times are ElevenLabs speech-to-text of the MP3
(`stt.raw.json`). It does not say "approve", but the approve-before-send step is still shown, as in the Nepali reel.

Same series look as Post #5: it reuses `../zoteva-multimodal/` brand colours and fonts (`zoteva-brand.ts`), icons,
the official logo (`ZotevaLogo.tsx`) and the 9:16 background with the top rule, watermark and contact footer.

## Files

| File | What it is |
| --- | --- |
| `AutomationReel.tsx` | Scenes: interview question → role → n8n form to Google Sheets → API request/response → AI draft, approve, send → demo window → First Portfolio Project → roadmap + Comment ‘ROADMAP’. Sound cues at the bottom. |
| `timeline.ts` | Types + the Nepali version: beats (`T.submit`, `T.approve`, `T.send` …), each on a spoken word; headings; caption pages; on-screen spellings (ए आई → AI, एन एट एन → n8n, ए पी आई → API, रोडम्याप → ROADMAP); the dummy demo data. |
| `timeline-en.ts` | The English version: same beat names, mapped to the English words. |
| `ui.tsx` | Headings, word reveals, captions, pointer, ripple. |
| `words.json`, `words-en.json` | Word timings: `node scripts/zoteva-words.mjs automation` (forced alignment of the Nepali script) and `... automation-en` (speech-to-text of the English voice). |

Audio: voice `public/narration/zoteva-automation/audio.mp3`; low bed `public/sfx/bed-soft.wav`
(`bash scripts/make-bed.sh`, made with ffmpeg); effects from `public/sfx`.

## Render (from `remotion/`)

```bash
npx remotion render ZotevaAutomation ../exports/zoteva-automation-post6.mp4 --codec=h264 --crf=18
npx remotion still ZotevaAutomation ../exports/zoteva-automation-post6-cover.png --frame=258 --props='{"hideCaptions":true}'
npx remotion render ZotevaAutomationEN ../exports/zoteva-automation-post6-en.mp4 --codec=h264 --crf=18
npx remotion still ZotevaAutomationEN ../exports/zoteva-automation-post6-en-cover.png --frame=195 --props='{"hideCaptions":true}'
```

In this cloud environment add `--browser-executable=$(ls -d /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell)`.
