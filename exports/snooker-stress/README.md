# STRESS LEVEL: 100% — snooker reel (v2.1)

Personal project, not HelloWokil. Waiting for review; not published.

## Files

| File | What it is |
| --- | --- |
| `snooker-stress-master-60fps.mp4` | Final master: 1080×1920, 60 fps, H.264 High (CRF 12), AAC 320 kb/s, about −17.5 LUFS |
| `snooker-stress-social.mp4` | Instagram / TikTok upload: 1080×1920, 30 fps, H.264 ~20 Mb/s, AAC 256 kb/s, fast start |
| `snooker-stress-thumbnail.jpg` / `.png` | Cover (real frame, IMG_9495 eye contact). Text sits inside the centre 4:5 for the profile grid |
| `sound-assets/` | The individual sounds used (see credits below) |

Editable project: `remotion/src/reels/snooker-stress/` (composition `SnookerStress`, cover `SnookerThumb`).
Scripts in `remotion/scripts/snooker/`:
- `prep.py` is the edit list. It cuts, grades and slows the shots and writes `timeline.json`, which drives the whole composition.
- `mix.py` builds all the sound.
- `stills.mjs` renders check frames.

## What changed from v1 (your feedback)

- **More pots, longer.** There are now 8 real pots instead of 4, and the video runs 40.4 s instead of 22.5 s.
- **Soft music.** The music now sits about 21 dB under the ball hits.
  - Between shots the level is around −30 LUFS; on a pot it is around −15 LUFS.
  - The music dips further around every shot.
- **No original clip audio.** No clip sound runs in the background any more. Only short cleaned slices around each real event are used: the cue hit, the ball clack and the pocket drop.
- **Hit and pocket sounds match each shot.**
  - Each sound is panned to where its pocket is.
  - It is louder for harder shots.
  - It has a little space (reverb) on slow-motion pots.
  - Where a clip's own recording was noisy, a clean recording of the same kind of event from another clip is used. See the credits below.
- **Counting and meter sounds are much quieter.** They sit about 26 dB under the hits.
- **New zoom-ins, zoom-outs and slow motion.**
  - The camera pushes toward the pocket while the ball travels, deeper during slow motion.
  - The camera pulls back after the pot.
  - Slow motion is motion-interpolated from the real 60 fps footage, ramping 1 → 0.6 → 0.25 → 0.6 → 1.
  - The transitions vary: whip pans, a dive into the pocket, a zoom-through, a flash, a cue wipe, a dip to black and a warm bloom.

## v2.1 (your feedback on v2: the collision sounded like glass)

- The ball-to-ball clack is back to the v1 sound. It is each shot's own recording with its natural body and room tail: the attack is lightly enhanced and the level is simply gated.
- The synthesized "tick" layer and the strong spectral filter on the clack are gone. Those made it sound glassy.
- All real sounds are now exactly on the picture. The denoised audio files had run 25 ms late (measured against the original clips), and this is now corrected, so every hit lands within about 3 ms of its frame.
- The picture is unchanged from v2.

## The edit (all the grey t-shirt, all you)

| # | Clip | Ball | Pot on screen | Into next shot |
| --- | --- | --- | --- | --- |
| intro | IMG_9536 | — | face, eyes and hand close-ups, heartbeat, "STRESS LEVEL 100%" | |
| 1 | IMG_9536 | red | 4.57 s | whip pan |
| 2 | IMG_9545 | red | 6.93 s | dive into pocket |
| 3 | IMG_9515 | red | 10.03 s | zoom-through |
| 4 | IMG_9522 | red | 14.21 s | flash |
| 5 | IMG_9490 | red | 19.65 s | vertical whip |
| 6 | IMG_9495 | brown | 23.18 s | cue wipe |
| 7 | IMG_9492 | red | 26.73 s | dip to black |
| 8 | IMG_9493 | brown | 33.20 s | bloom into reaction |
| end | IMG_9490 | — | reaction, SATISFACTION 0 → 100 %, "MY KIND OF THERAPY." | loops |

- **Every pot is real.** Each was checked frame by frame. The meter drops 12.5 % on the frame the ball goes into the pocket.
- **Why 8 pots and 12.5 %.** In the grey shirt there are 8 clean pots and only 2 of them are colours (the browns).
  - The video runs the four reds from the other tables first.
  - It then plays the brick-hall break as red → brown → red → brown, so every colour comes right after a red.
  - That gives 100 → 87.5 → 75 → … → 0, as the brief allows when there are fewer than 10 pots.
  - Not used: IMG_9516 (the black stays on the lip), IMG_9500 (a vest over the shirt) and IMG_9045/9047 (a different hoodie).
- **Frame rate.** Clips 9490, 9492, 9493, 9495, 9522 and 9536 are 60 fps.
  - Clips 9515 and 9545 are 30 fps; they play at real speed with no slow motion and are converted to 60 fps.
- **Grade.** The felt is pulled from lime to emerald, with deep blacks and skin tones untouched. The mood moves from cool at 100 % to warm at 0 %.

## Sound credits

- **Snooker sounds (cue tip, ball clack, pocket drop):** real recordings from your own clips.
  - Each is cut as a short window around a verified event.
  - Cue tips and net drops are high-passed, FFT-denoised and spectrally gated, which removes voices, hum and room noise.
  - Clacks are kept natural, as in v1: high-passed, lightly denoised, attack enhanced and level-gated.
  - Borrowed cleaner takes:
    - Cue tip for shots 5 and 8: IMG_9045.
    - Net drop for shot 2: IMG_9536.
    - Net drop for shot 4: IMG_9492.
    - Net drop for shot 6: IMG_9490.
  - A short synthesized "thup" marks the moment the ball drops in the pocket.
- **Music, heartbeat, impact, meter ticks, chimes and whooshes:** synthesized from scratch in `mix.py` (numpy).
  - No samples, loops or third-party music are used, so there is nothing to clear for copyright.
- No voice-over, no quotes, no branding.
