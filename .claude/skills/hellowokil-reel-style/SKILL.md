---
name: hellowokil-reel-style
description: House style and workflow for every HelloWokil reel or post (moot court, legal awareness, product demo). Use when planning, designing, animating, voicing, adding sound to, or rendering a HelloWokil video.
---

# HelloWokil reel style

The owner's standing preferences. Follow them on every reel, together with CLAUDE.md
(simple Nepali, one step at a time, approvals before paid audio and before publishing).

## The feel

Make each reel feel like a polished, interactive product launch, at the level of the owner's
reference screen recording (`reference/owner-reference-sheet.png`, one frame every 2 s of a
56 s SaaS promo). Match its energy and craft, never copy it one to one. Aim to beat the
competitors listed below.

What the reference does, to adapt for vertical 1080×1920:

- Hook on a dark background with big kinetic type, word by word, one key word in a colour pill.
- A type-on line with a blinking caret ("But which video actuall▌").
- Glass (frosted) notification cards floating over footage or UI.
- Real product screens with smooth camera moves: push-ins, pans, slight 3D tilt, cursor taps.
- Text beside or over the UI that names what is shown, with the key phrase in a pill.
- A glow-ring transition between sections.
- Data chips joined by arrows with small percentage badges.
- End card: logo, one-line tagline, CTA pill.

## Rules for HelloWokil

- **Real UI only.** Capture hellowokil.com with Playwright: `remotion/scripts/capture-homepage-search.cjs`
  and `capture-homepage-typing.cjs`. Never invent results, dashboards, case names or citations.
  For the signed-in app, use `remotion/scripts/hellowokil-app.cjs` (see CLAUDE.md section 5).
  If a feature errors, report it and pause (CLAUDE.md).
- **Glass effect.** Frosted cards: backdrop blur 18–28 px, white 8–14 % fill, 1 px light border,
  soft shadow, 24–32 px radius. Use them to lift real result text, not to fake UI.
- **Kinetic typography synced to the voice.** Every word or phrase appears on its ElevenLabs
  timestamp. Animate whole words or phrases; never split Devanagari letters or conjuncts.
  Key lines can type on with a caret. Hold text long enough to read.
- **Highlight facts and the legal basis exactly.** Highlight only words that are in the real
  result text or the approved script (for example "आधारमा", "मान्न नमिल्ने"), with a marker
  sweep timed to the spoken word. Flag any legal statement not checked against an official
  Nepalese source.
- **Logo on every video.** `remotion/public/brand/hello-wokil-logo.png` (official PNG, transparent),
  top-right, about 44 px from the top and right edges, about 95 px wide (the owner found 190 px
  too big and asked for half), soft shadow, visible for the whole video.
- **Logo sting.** The owner wants the logo to arrive with its motion in every post: use
  `remotion/src/logo/LogoSting.tsx` (lawyer working at his desk in a law office, drawn in the logo's
  style by `OfficeScene.tsx`; the office clears away; pop-ups "नजिर खोज / Search / Draft / Case" merge
  into H and W, lawyer fits into the W, "HelloWokil" types on, shine). Ask where to place it
  (opening or end card) if the owner hasn't said.
- **Brand.** Colours and fonts in `remotion/src/brand.ts` (ink navy, brass, seal red, paper;
  Noto Serif/Sans Devanagari from `remotion/public/fonts`).
- **Sound.** Voice first. Short, clean SFX under the voice: whoosh on scene changes, soft click
  on taps, light ticks on type-on, gentle pop on highlights, a soft chime on the result reveal.
  No meme sounds. Optional very low music bed, ducked under the voice.
- **Format.** 1080×1920, 30 fps, H.264 MP4; about 30–45 s; hook in the first 1.5 s; captions at
  most two lines and never over the UI being shown.

## Screens: crisp, flowing, never a flat screenshot (owner feedback, Day 9 → Day 8)

- **Capture sharp.** Signed-in app captures at deviceScaleFactor 3 (desktop 1440×900 → 4320 px wide;
  phone 390×844 → 1170 px). Never upscale a small or compressed screenshot: the owner saw soft crops
  and called them low quality. Use an owner's screenshot only for a judgment you cannot capture yourself.
- **Flow motion, like the owner's reference recording.** Put the real page on a large canvas and
  move a camera over it: slow push-ins, pans that follow the narration, and a zoom into the exact
  control or line being spoken. Pull key elements out of the UI (a number, a citation, a tab) into
  a glass card with a glow, then let them settle back. Short kinetic text beside the UI, never over it.
- **Sell the product's strengths, in this order, for judgments:** नीति AI को सार (the holding
  without reading the whole judgment) → फैसलाको क्रम, खण्ड खण्ड with प्रकरण links → कानून र नजिर
  (laws the judgment uses) → मिल्दा नजिर (related judgments) → उद्धरण कपी. Compare with the same judgment
  on nkp.gov.np (official source, one long page), respectfully, and only with what you have checked.
- **One judgment per video:** the search result, the opened judgment and every tab shown must be the
  same decision. Never mix tabs from another judgment.
- Countdown reels: about 30 s, a few seconds more is fine when the demo needs it.
- **A different entrance for every screen** (owner feedback, Day 8 v2): never the same frame with motion only
  inside it. Rotate between a 3D rise from below, a swing in from the side, a drop from the top, a zoom-through
  and a card flip, and leave each screen a different way. Lift key facts into glass cards that pop in one by one,
  stamp a real word of the holding, and put big words at the top that land with each spoken word
  (`remotion/src/reels/countdown-day8b/CountdownDay8b.tsx`).
- **Mix: the voice on top.** Music bed about volume 0.28 and SFX at about half the earlier levels; the owner found
  the pops and music too loud against the voice. Owner's chosen voice: Niraj Bhattarai – Friendly (ubpFZg0gcpvUfEsIiIMo) with stability 0.5, style 0.35; stability 1 with style 0 sounds flat and dry. Use it
  at speed 1.0 and an explaining script over a fast, clipped one.

## Competitors to beat

- Instagram: @merocase.official
- Instagram reel: instagram.com/reel/DgNkbAFgR8-
- TikTok: @kanoonisathi

These links could not be opened from the cloud session (network rules and login walls). To study
them, ask the owner to upload the videos, as they did with the reference recording.

## Workflow (in `remotion/`)

```bash
npm run narration -- <slug> status
npm run narration -- <slug> generate --yes --allow-free-plan   # only after voice + credit approval
npm run render:reel -- <slug>
```

Building blocks already in the project: `components/LogoBadge.tsx` (top-right logo),
`components/KaraokeCaptions.tsx` (glass captions, words type on with the voice),
`components/SfxTrack.tsx` + `scripts/make-sfx.sh` (sound), `brand.ts` (`glass` style),
and the moot-court reel's `ResultsScene.tsx` (real result cards with exact highlights),
`components/TypeOn.tsx` (akshara-by-akshara typing with a caret; Intl.Segmenter keeps conjuncts whole)
and `Accents.tsx` (`FlowStrip` numbered step chips with arrows, glass `EndCard` with logo + URL).

Demo values in notes must be real and sourced: for moot-court, "प्रकरण नं. ६" comes from the
official headnote at nkp.gov.np/full_detail/409 (ने.का.प. २०७०, नि.नं. ८९६४); mark demo notes "उदाहरण".

See `remotion/src/reels/README.md` for the reel folder layout and timing.
