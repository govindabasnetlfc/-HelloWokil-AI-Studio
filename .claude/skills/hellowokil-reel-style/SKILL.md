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
- End card: logo, one-line tagline, CTA pill (for HelloWokil: the shared `BrandEnding`, see below).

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
- **Ending of every video (owner's rule, 8 Dec 2026).** Every HelloWokil video ends with the shared
  `remotion/src/components/BrandEnding.tsx`, about 10 s, nothing after it:
  1. the logo sting (`src/logo/LogoSting.tsx`: lawyer at his laptop in a law office, pop-ups
     "नजिर खोज / Search / Draft / Case" merge, H and W build), squeezed so it fits the voice, while the
     voice says the slogan **"नजिरदेखि मस्यौदासम्म, एकै ठाउँमा।"** (built word by word under the logo);
  2. "HelloWokil" types on exactly while the voice says **"हेलो वकिल"**, soft and confident;
  3. CTA: "आजै Free Trial सुरु गर्नुहोस्" (red pill), "निःशुल्क Demo बुक गर्नुहोस्", hellowokil.com.
  The voice is one shared Ananta take in `public/narration/brand-ending/` (spec in
  `src/reels/brand-ending/narration.json`); reuse it, never re-voice it per reel. Don't put the CTA or
  "हेलो वकिल" in a reel's own script; if an old take has them, cut the reel's voice before them.
  Wire-up: `const ending = await loadBrandEnding(fps)` in calculateMetadata, duration = endAt +
  `brandEndingFrames(ending)`, and `<Sequence from={endAt}><BrandEnding timing={ending} /></Sequence>`.
  Don't use the competitor-like phrase "कानुनी साथी" (@kanoonisathi).
- **Brand colours = the logo's** (owner, 8 Dec 2026): deep navy, bright red `#E3101E`, white. No
  gold/brass in new videos. Fonts: Noto Serif/Sans Devanagari from `remotion/public/fonts`
  (`remotion/src/brand.ts`).
- **Real screens as shots, not a TV.** Each app screenshot is its own glass-rimmed card that enters
  and leaves with its own move (rise, zoom-in, swing, slide, push; zoom-through, whip, fold); cards
  stacked on top push the one below back like a deck. Keep the app's left sidebar out of the shot.
  Lift key parts out as magnified glass pop-outs (real pixels only). Reference implementation:
  `ShotCard`, `PopOut`, `CountCard` in `src/reels/launch-najir/LaunchNajirReel.tsx`.
- **Voice.** ElevenLabs "Ananta – authentic Nepali Narrator" (`eiNWvXoXBHpg1oOt2CG5`), eleven_v4, for
  every video unless the owner asks otherwise (Ram and Prince sound thin to the owner). Master the mix
  to about -13 LUFS with a little low-mid warmth and presence.
- **Sound.** Voice first. Short, clean SFX under the voice: whoosh on scene changes, soft click
  on taps, light ticks on type-on, gentle pop on highlights, a soft chime on the result reveal.
  No meme sounds. Optional very low music bed, ducked under the voice.
- **Format.** 1080×1920, 30 fps, H.264 MP4; under 60 s including the ending; hook in the first 1.5 s; captions at
  most two lines and never over the UI being shown.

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
