# STRESS LEVEL: 100% — snooker reel

Personal project, not HelloWokil. Waiting for review; not published.

## Files

| File | What it is |
| --- | --- |
| `snooker-stress-master-60fps.mp4` | Final master: 1080×1920, 60 fps, H.264 High (CRF 12), AAC 320 kb/s, about −15 LUFS |
| `snooker-stress-social.mp4` | Instagram / TikTok upload: 1080×1920, 30 fps, H.264 ~20 Mb/s, AAC 256 kb/s, fast start |
| `snooker-stress-thumbnail.jpg` / `.png` | Cover (real frame). The text sits inside the centre 4:5, so it also works in the profile grid |
| `sound-assets/` | The individual sounds used (see credits below) |

Editable project: `remotion/src/reels/snooker-stress/` (composition `SnookerStress`, cover `SnookerThumb`),
scripts in `remotion/scripts/snooker/` (`prep.py` cuts and grades the shots, `mix.py` builds all sound).

## The edit

- Only one outfit (the grey t-shirt) and one hall, so nothing gives the stitching away.
- Pots alternate like a real break: **red → brown → red → brown**.
  1. Red, IMG_9490 (fast and clean; the intro is this shot's own preparation, re-framed)
  2. Brown, IMG_9495 (eye-contact punch-in, short slow ramp into the pocket)
  3. Red, IMG_9492 (long red from the far end, reveal of the net full of reds)
  4. Brown, IMG_9493 (final: slow-motion preparation, real-speed strike, ramp near the pocket)
  - Reaction: IMG_9490, same session.
- Every pot is real and was checked frame by frame at 60 fps. The meter drops on the frame the ball
  goes below the pocket lip: 5.960 s, 8.965 s, 11.896 s and 17.100 s in the video.
- Your footage in that shirt and hall has 4 clean pots, so the meter steps 25 % per pot (100 → 75 → 50 → 25 → 0),
  as the brief allows. Other grey-shirt pots exist (IMG_9515, 9522, 9536, 9545, all reds) but are in other halls,
  and two reds in a row would break the red → colour order.
- All selected clips are 4K 60 fps, so the whole video is 60 fps and the slow motion is real 60 fps footage.
- Grade: exposure and contrast evened out, the felt pulled from lime to emerald, deep blacks, no sharpening,
  skin tones untouched. Mood moves from cool and desaturated at 100 % to warm at 0 %.
- Length: 22.5 s. It loops: the last frames fade back into the opening face.

## Sound credits

- **Snooker sounds (cue tip, ball clack, pocket drop): real recordings from your own clips**
  (IMG_9490, 9492, 9493, 9495). Cut as short windows around each verified event, high-passed,
  FFT-denoised and gated (removes voices and hum between shots), attack lightly enhanced,
  panned to where the action is, and placed on the exact video frame.
- **Music, heartbeat, impact, meter ticks, chimes and whooshes: synthesized from scratch in `mix.py`**
  (numpy). No samples, loops or third-party music, so there is nothing to clear for copyright.
- No voice-over, no quotes, no branding.
