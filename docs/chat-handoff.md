# Handoff to a new chat (8 Dec 2026)

Read this after `CLAUDE.md`. It carries over what the earlier chat learned and what is still open. The old chat's full history stays in its own session (https://claude.ai/code/session_01RCt8vZYUvuPoE5c5AATWq9). It cannot be copied into a new chat, so everything that matters is written here.

## What a new chat gets automatically

- `CLAUDE.md` (project rules) and the repo skills in `.claude/skills/`: `hellowokil-reel-style` and the Remotion skills (`remotion-best-practices`, `remotion-render`, `remotion-captions` and others).
- The skills and plugins on the user's claude.ai account (for example the account copy of `hellowokil-reel-style` and `nepal-viral-legal-reel-script`). They load in every chat.
- The cloud environment "HelloWokil-AI-Studio" with its network secrets: ElevenLabs (api.elevenlabs.io) and the short-lived app token (app.hellowokil.com). Code only ever sends the placeholder `proxy-injected`.
- The helper tools, now in the repo: `remotion/scripts/tools/` (see its README).

## How the user works

- Reply in simple Nepali, one small step at a time. The user often writes Romanised Nepali ("bhayena ni…", "malai … chaiyo").
- Keep the user's script word for word. Ask before changing a word.
- Ask before using ElevenLabs credits: name the voice and the approximate cost first.
- There are two ElevenLabs accounts: the API key (network secret, `scripts/tools/tts.mjs`; 7 credits left on 28 Dec 2026, resets 1 Jan 2027) and the connected ElevenLabs tools (MCP), a separate account with its own credits. Check both before saying the credits have run out. The connected one made the startup and photocopy takes.
- Never publish anything. Deliver review drafts (video, voiceover, cover, caption, sources) and wait.
- Flag every claim you cannot verify. Never invent UI, search results, case names or numbers.

## Preferences learned from feedback (apply to every reel)

- **No silence at the start.** Sound from frame 0. If a news headline is shown, read it aloud in the same voice (a separate take), with a marker sweeping each word as it is said.
- **Sync word by word.** Every visual beat lands on a spoken word's timestamp, not on the sentence.
- **Never change the voice's speed** and never stretch or cut silences to make it fit. Fix timing with visuals or a new take, and ask first.
- **Best possible animation.** Keep the camera moving. Show the place and the people the story names (for the Bir reel: the doctor, Bir Hospital's OPD and pharmacy window).
- **Check gestures and shapes.** A hand holding a paper looked like a middle finger; hands now hold paper with four fingertips round the edge. Look at stills of every hand, sign and icon before rendering.
- **Under 60 s** unless the user agrees otherwise.
- **Logo:** `remotion/public/brand/hello-wokil-logo.png`, small (~95 px wide), top right from the first frame.
- **HelloWokil end card (last 3–4 s):** "नजिर खोज · कानुनी अनुसन्धान / मस्यौदा तयारी · मुद्दा व्यवस्थापन", "१४ दिने Free Trial सुरु गर्नुहोस्", "निःशुल्क Demo बुक गर्नुहोस् · hellowokil.com". ("१४ दिने" is still unconfirmed by the user.)
- **Captions for posting:** short and sharp Nepali. When asked, add a small, polite suggestion to the government (✅ points), the sources and hashtags.
- **Upload format:** after mastering, always run `remotion/scripts/tools/upload-encode.sh`. Remotion writes full-range yuvj420p with an ICC profile, and an app rejected it as a "wrong aspect ratio". Tell the user to post as a Reel, not as a feed Post.

## Voices used (eleven_v4, language ne)

| Reel | Voice |
| --- | --- |
| Constitution, foreign-job fraud, cricket | Ram – Clear |
| Wedding-51 | Aswin – Nepali Young Male |
| Bir pharmacy | Prince – Warm, Confident Nepali (`lPHWMglbJDz6P4NtblyR`), speed 1.0, stability 0.4, style 0.3. The user said not to use Ram or Ram – Clear for this reel. |
| Traffic jam | Aswin – Nepali Young Male, speed 1.06, stability 0.35, style 0.5, seed 777 (`remotion/public/narration/traffic-jam/take-A106/`). The user asked for Aswin only, never Ram – Clear. |

**Fitting a take under a time limit without speeding it up (traffic reel):** speed 1.06 barely shortens a take (57.6 → 57.3 s). Instead, shorten the long pauses: silencedetect at −40 dB, d=0.18, cut each long pause to about 0.2–0.3 s with 10 ms crossfades, then shift the alignment piecewise (the `edit_note` in `take-final/alignment.json` lists the cuts). Overlapping the end card with the last syllable saves another few frames.

**Faster render with lossless audio in one pass:** `npx remotion render <Id> out.mkv --codec=h264-mkv --audio-codec=pcm-16 --crf=16`, then master the PCM track and remux as below.

## Render pipeline (from `remotion/`)

```bash
BIN=$(ls -d /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell | head -1)
npx remotion render BirPharmacyReel /tmp/v.mp4 --codec=h264 --crf=18 --browser-executable=$BIN
npx remotion render BirPharmacyReel /tmp/mix.wav --codec=wav --browser-executable=$BIN
# Master (tune the volume so the result is about -14 LUFS), then remux and re-encode:
ffmpeg -y -i /tmp/mix.wav -af "aresample=192000,volume=6.7dB,alimiter=limit=0.7:attack=2:release=80:level=disabled,aresample=48000" /tmp/master.wav
ffmpeg -y -i /tmp/v.mp4 -i /tmp/master.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart -shortest /tmp/remux.mp4
bash scripts/tools/upload-encode.sh /tmp/remux.mp4 ../exports/bir-pharmacy-reel.mp4
# Cover:
npx remotion still BirPharmacyReel ../exports/bir-pharmacy-cover.png --frame=206 --props='{"cover":true}' --browser-executable=$BIN
```

Before a full render, check stills: `node scripts/tools/stills.mjs <Id> <dir> f1,f2,…` and `python3 scripts/tools/sheet.py <dir> <sheet.png> 6`. Then look at the sheet.

Older reels also have `npm run narration -- <slug>` and `npm run render:reel -- <slug>` (see `scripts/narration.mjs`, `scripts/render-reel.mjs`).

## Recording the HelloWokil app in 4K (introduction video, 23 Dec 2026)

- `remotion/scripts/introduction/replay.cjs` loads the real app's own code, answers its API calls from answers saved earlier, freezes the clock and films frame by frame. No waiting time, no token needed after the first capture, same result every time. The saved answers hold account data: keep them outside the repository.
- `deviceScaleFactor` does not make CDP `Page.captureScreenshot` sharper: the clips came out 1440×810. Use `clip: {x: 0, y: scrollY, width, height, scale: 8/3}` for a true 3840×2160. `y` must be the page's scroll position, or a scrolled page films as an empty area. Check the size with ffprobe and compare a few frames before editing.
- Record without a cursor and save click points and text positions as JSON; the composition draws the cursor, zoom and marker, so timing can change without filming again.
- Burned-in subtitles: render only the captions as transparent PNGs and overlay them with ffmpeg (`deliver.sh`) instead of a second full render.
- `public/brand/hello-wokil-logo-clear.png` is the logo without its white sticker edge, for light backgrounds.

### Version 2 (24 Dec 2026): kinetic glass, reusable parts

- The owner disliked cropped screens. Film the whole app at 1180×760 (scale 2) and show all of it; ring a complete card (`Ring`) or lift it off the screen (`Lift`) instead of zooming in. Both are in `remotion/src/intro/v2/Glass.tsx`.
- `v2/Stage.tsx` holds the moves between two windows: slats, cube, sweep, flip, shatter, fly, deck. Pieces that turn on their own need their own `perspective()`; inside a shared `preserve-3d` box Chrome cuts them where they cross and parts go missing.
- `scripts/introduction/papers.cjs` sets generated documents on real A4 pages (court margin, वादी/प्रतिवादी brackets, citations in blue, blanks in yellow). Keep the app's words; design only the page.
- Labels over 3D pages must sit outside the 3D box, or the pages cover them.
- `scripts/introduction/voice.py` fits an approved take to a length by changing only its pauses.
- Before delivery, compare the start of each spoken phrase in the finished sound with `words.json`. In v2 the lead-in was added twice and the voice was 0.25 s late; stills can't show that.
- Give layered windows a parent with its own `zIndex`, or their z-index lifts them over cards drawn later.
- Sounds: glass chimes and soft thumps instead of whooshes. The owner hears wind and wave sounds as noise.
- Adding a scene to a finished edit (v2.1, 25 Dec 2026): don't renumber every cue. `voice.py` writes `src/intro/warp.json` (finished time → drawn time), `useT()` returns drawn time, `useNow()` finished time, and `sound.py` maps its cues with `new()`. Pictures wait or move a little faster only where nobody speaks.
- Lead into a list of features with one sentence and an overview of all of them; the owner found a direct jump abrupt.

## Holiday reel (23 Dec 2026): what to reuse

- `remotion/src/reels/holidays/People.tsx`: a villager in a topi, an employee, a mother, a girl and a student, standing or seated, with expressions and held props. `CitSets.tsx` has the hill bus, bus park, service counter and hotel room (day and night).
- `Cal.tsx` draws any BS month with red and green days. `year2083.json` holds the 365 days of २०८३ (weekend, holiday, working day).
- `World.tsx` has a dotted globe (public-domain Natural Earth data) and the unit bar chart.
- `scripts/holidays/sound.py` makes the music and effects from code (bansuri, madal, stamp, page flip, receipt, bus). In the mix the music sits about 18–20 dB under the voice.
- When lines are added to an approved take: same voice, speed, stability, style and seed; join only at paragraph pauses and match tone and level (`scripts/holidays/voice.py`).
- Wikimedia's servers refused downloads that day (429 and a robot-policy message). Don't work around it; use the other free libraries or ask the user for clips.

## Startup reel (27 Dec 2026): what to reuse

- `remotion/src/reels/photocopy/Person.tsx`: Nepali characters with a jointed rig (ढाका टोपी, इस्टकोट, दौरा–सुरुवाल, साडी, ढाका shawl; hands with limited wrist angles, a bent-elbow walk). Poses with `ps()`, over time with `track()`, faces with `FACE`. `Sets.tsx`: counter, office wall, monitor, government building, copy shop, notice board. The owner asked for exactly this look; reuse it instead of the modern hoodie characters.
- `scripts/tools/render-parts.mjs` now caps the video decoder's cache. Without the cap, four renders at once ran out of memory. Use 80-frame parts dealt to four workers with concurrency 1, and render the sound alone (`entry-sound.tsx`).
- `photocopy/Real.tsx`: `withReal()` cuts short real shots into drawn scenes without touching those scenes.
- Pace (the owner, 28 Dec 2026): one picture per sentence, about 2–6 s each, with half-second melts. Don't change the screen on every word; let one element change inside the picture. Show the law as highlighted app text in a window with the HelloWokil logo (`photocopy/Law.tsx`), without the search and typing screens.
- Changing one line of an approved take (`scripts/photocopy/voice.py`): make every added or removed length a whole number of frames. Scenes that only move in time can then reuse their rendered frames; render again only from the changed scene to the next transition. Join at a calm frame that looks the same in both. Start `render-parts.mjs` processes a few seconds apart: two at the same moment can make one stop while bundling.
- Wikimedia answers 429 quickly: one request, then wait ten minutes, and give up after the second refusal.
- `remotion/src/reels/startup/Founder.tsx`: a young entrepreneur in an amber hoodie (the 4G film's rig with its own colours). `Folk.tsx`: a bank officer, an investor in a blazer and an officer. `Props.tsx`: the idea bulb, a fictional लालपुर्जा, a browser window, a phone frame, speech bubbles and kinetic type.
- Work in parallel without breaking each other: give each builder its own entry file and run `ENTRY=src/reels/<reel>/entry-a.tsx node scripts/tools/stills.mjs Part <dir> <frames>`. Remove the entry files at the end.
- Long reels: `node scripts/tools/render-parts.mjs <Id> <dir> 0-344,345-1105,…` renders in parts, and `… <dir> audio` the whole sound. A late fix then needs only its own frames again; join them with ffmpeg `trim` + `concat`.
- `at("phrase")` finds the first match in the whole script. For words that occur earlier too, use `atFrom(phrase, minFrame)` in `timing.ts`.
- The app's कानून page was redesigned: use `scripts/startup/record-app.cjs`. Type the Act's name without the year.
- Don't speed a take up or cut its pauses to a tenth of a second, even when the brief asks for 1.05–1.09×: the owner heard v1 as too fast and clipped. `scripts/startup/voice.py` (v2) keeps the take's own speed, leaves 0.25–0.45 s after sentences and adds a short silence where two paragraphs run together. Don't slow the emotional parts either (the owner: "dherai slow, yauta flow bhayena"): one pace from start to end.
- The transcript's start time for a word after a [tag] or a full stop can be up to 0.3 s late. A pause added at that time splits the word ("ट्रे…निङ"). `voice.py` snaps starts to the real end of the silence and stops if a cut is inside speech.
- A small timing change doesn't need a new render: map old frames to new ones from the old and new word times (smooth, 0.5–1.7×) and re-encode. It took under two minutes.
- The owner also dislikes animations that all feel alike. `shot.tsx` has fourteen scene changes (dive, cube, iris, portal, tear, slats, flip, roll, dots, crack, crt, door, diag, burst) and camera pushes on key words; `type.tsx` has eight ways for big words to arrive, set per scene; `Props.tsx` `Backdrop` has six moving places. Reuse them, one of each per reel. The cut list is `plan()` in `StartupReel.tsx`.
- News pages need their style hosts allowed (jcss-cdn.kathmandupost.com, jcss-cdn.ekantipur.com), or they load without their design.

## Status of each reel (all waiting for the user's review; none published)

See "Current work" in `CLAUDE.md` for the full list. The latest is the Bir pharmacy reel v3: `exports/bir-pharmacy-reel.mp4` (64.5 s, −14.2 LUFS, upload re-encode done). Its notes, sources and caption are in `exports/bir-pharmacy-post.md`.

Questions the user has not answered yet (Bir reel):

1. The reel is 64.5 s, over 60 s, because the headline is read aloud (6.8 s). Options: keep it, read only part of the headline, or don't read it.
2. Which app showed the "wrong aspect ratio" message (Instagram, Facebook or TikTok)? Has the re-encoded file uploaded?
3. Pronunciation in the headline take: "गिज्याइरहेको", "धागोसमेत"; in the story: "चहार्ने".
4. Check the Kantipur card against the real page; the source for the "तीन–चार ब्रान्ड" line; whether the trial is really "१४ दिने".

Traffic jam reel (`exports/HelloWokil-Traffic-Jam-Final.mp4`, notes `exports/traffic-jam-post.md`): open questions are in that file (more licensed Kathmandu footage, confirming the CTA offers, the app's Enter jump landing near दफा ११८–११९).

Older open items: the wedding-51 reel's wedding clip and app recording (see `CLAUDE.md`), where the logo sting goes, and whether to keep a logo memory file.

## Start of every new chat

1. Merge the latest `claude/intelligent-wozniak-mt37eu` into the chat's own branch.
2. Read `CLAUDE.md`, then this file.
3. Greet the user in simple Nepali and ask what to do today.
