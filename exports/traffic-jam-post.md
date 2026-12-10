# Kathmandu traffic reel: "एउटै OPTION?" (review draft v1, 9 Dec 2026)

**Status:** review draft. Please don't publish until it is approved.

## Files

| File | What it is |
| --- | --- |
| `exports/HelloWokil-Traffic-Jam-Final.mp4` | The reel: 1080×1920, 30 fps, H.264 + AAC, mastered to about −14 LUFS with a true peak at or below −1 dBTP. The exact length and measurements are in the QC table below. |
| `exports/HelloWokil-Traffic-Jam-Voiceover.mp3` | Voice only (58.2 s): ElevenLabs, Aswin – Nepali Young Male (voice ID `9P6nFewEyR3y0aY0G6Bs`), model eleven_v4. The same take, as WAV, is in `remotion/public/narration/traffic-jam/take-final2/` (word timestamps in `remotion/src/reels/traffic-jam/words.json`). |
| `exports/HelloWokil-Traffic-Jam-Thumbnail.png` | Cover (Remotion composition `TJCover`). |
| `exports/HelloWokil-Traffic-Jam-Captions.srt` | Captions built from the voice's word timestamps. Your script is used word for word. |
| `exports/traffic-jam-footage-log.md` | Full footage asset log: sources, licences, and every clip that was rejected and why. |
| `remotion/src/reels/traffic-jam/` | Editable Remotion source. The main composition is `TrafficJamReel`. |

### Previews in Remotion Studio

Each scene has its own preview composition: `TJOffice`, `TJAlarm`, `TJCast`, `TJCity`, `TJProblems`, `TJApp`, `TJSolution`, `TJCta` and `TJCover`.

### How the timing works

Every beat is looked up by its spoken words in `words.json` (`timing.ts`, `cues.ts`). A new voice take only needs a new `words.json`.

## Voice

- **Change on 9 Dec (your request):** "Saturday र Sunday दुई दिन बिदा।" was replaced by a new Aswin line, "Saturday र Sunday बिदा, Monday देखि सबै काम ९ बजेबाट।" (`take-monday/`, same settings, seed 777, about 54 credits), spliced into the take (`take-final2/`). The comma pause was shortened, the level matched, and nothing was sped up. The voice is now 58.2 s and the reel is 60.3 s: the end card was cut to 2.5 s and starts on the last syllable. This is 1.3 s over your 59 s limit.

- **Script:** the approved version with your 5 cuts (option A), used word for word. It is in `remotion/public/narration/traffic-jam/script-exact-A.txt`, and the captions and SRT match it word for word (159 words). These were cut:
  - "काठमाडौंको" in "दशैंपछि काठमाडौंको"
  - "त्यसमाथि"
  - "सवारी तथा यातायात व्यवस्था ऐनको"
  - "जहाँ possible छ,"
  - "सबैलाई एउटै time मा बाटोमा निकाल्ने अनि"
- **Generation:**
  - ElevenLabs Aswin – Nepali Young Male, eleven_v4, speed setting 1.06, stability 0.35, style 0.5, seed 777.
  - Audio tags set the delivery line by line, for example `[energetic, fast-paced]`, `[deadpan]`, `[ironic, frustrated]`, `[clear, authoritative, brisk]` and `[strong, frustrated]`. The tags are not spoken.
  - The input text read "आधा, एक" so the voice says "आधा एक" without adding "देखि". ElevenLabs Scribe confirms every word.
- **Edit:** the voice was not sped up or time-stretched. The only edit shortens the pauses between sentences to 0.18 s, using 10 ms crossfades. The pause before the deadpan line stays at 0.30 s. This saved 1.3 s, and the voice is now 55.9 s.
- **Fitting under 59 s:** the 3 s end card starts on the last syllable of "हेर्ने?", so the reel is 58.7 s in total.
- **Credits:** three generations were used for this reel's final voice:
  - the full-script take
  - take A at speed 1.0, 57.6 s
  - take A at speed 1.06, 57.3 s, which is the one used

  The speed setting changed the length very little.

## Scenes

| # | Time | Picture |
| --- | --- | --- |
| S1 | 0–4.1 s | Your overhead jam clip (TikTok @ashmi_gaire, cropped below the TikTok mark, credited top-left) with a push-in and kinetic "काठमाडौंको TRAFFIC JAM", then "एउटै OPTION" and a glass "?". |
| S1b | 4.1–7.5 s | Illustrated office: he sleeps under the desk, the 6:00 phone alarm goes off, he bumps his head, then a whip pan to him typing at sunrise. |
| S2 | 7.5–12.1 s | Three real footage cuts with "दशैंपछि", "LAST 1 WEEK?" and "के भइरहेको छ?", then a freeze. |
| S3–S5 | 12.1–28.3 s | 2.5D Kathmandu chowk animation. The week calendar marks Saturday and Sunday as holidays, then Monday lights up, the clock sweeps to 9:00 and "सोमबारदेखि सबै काम ९ बजे" appears on the spoken words (with "२ नोभेम्बरदेखि सरकारी कार्यालय बिहान ९ बजेबाट"), so "त्यही time मा" has its time. Each group appears when it is named: सरकारी कार्यालय, स्कूल बस, अभिभावक, निजी कार्यालय, IT कम्पनी. All arms turn red with "उही TIME मा!", then dusk, the evening footage and "SAME STORY!". |
| S6 | 28.3–33.5 s | Real roadside-construction clip with a freeze and a "बाटो साँघुरो" outline. Then an illustrated street: parked cars take a whole lane ("RANDOM PARKING · एउटा lane नै गायब"), a bus stops in the running lane past the bus-stop sign, passengers board and the queue behind turns red. |
| S7 | 33.5–40 s | The real app.hellowokil.com, recorded on 9 Dec 2026 with the demo account. It searches सवारी तथा यातायात व्यवस्था ऐन, २०४९, opens परिच्छेद ७ दफा १२१, and puts yellow markers on "मूल सडकको आवागमनमा प्रतिकूल असर नपर्ने गरी" and "पार्किङ्गस्थल तथा बस बिसौनीहरू निर्धारण गर्नु पर्छ". |
| S8 | 40–47.5 s | The chowk again with a "सम्भावित समयतालिका" card marked "उदाहरण मात्र", and the chip "हाम्रो सुझाव · कानुनी व्यवस्था होइन". On "फरक गरेर", a split screen compares Same Timing and Different Timing with load curves only (no percentages), then "FLEXIBLE WORKING HOURS". |
| S9 | 47.5–50 s | Bedroom at dawn: he keeps moving his alarm earlier (8:00 → 7:30 → 7:00 → 6:30), then turns and stares at the camera. |
| S9b | 50–55.7 s | The final question, word by word: "हरेक दिन हामीले मात्रै ALARM CHANGE?" … "कि सरकारले पनि TIMING CHANGE?", with a gold clock that rings, then swings. |
| S10 | 55.7–58.7 s | End card: the logo springs in, with the chips नजिर खोज, कानुनी अनुसन्धान, मस्यौदा and मुद्दा व्यवस्थापन, then "Launching December 16", "14 Days Free Trial", "Book a Free Demo" and hellowokil.com. |

The small logo stays at the top right until the end card. The app scene now plays its real screens about 30% faster, because the Act's name is no longer spoken; दफा १२१ is on screen before "असर नपर्ने".

## Sources (legal and factual claims)

| Claim in the reel | Source | Note |
| --- | --- | --- |
| दफा १२१ (परिच्छेद ७): "अधिकार प्राप्त अधिकारीले … स्थानीय निकायका पदाधिकारीहरूसँग परामर्श गरी मूल सडकको आवागमनमा प्रतिकूल असर नपर्ने गरी पार्किङ्गस्थल तथा बस बिसौनीहरू निर्धारण गर्नु पर्छ।" | Nepal Law Commission, सवारी तथा यातायात व्यवस्था ऐन, २०४९: https://lawcommission.gov.np/content/13303/riding-and-transportation-arrangements-act--2049/ (official PDF, page 40). The same text is in the HelloWokil app capture. | This is current law. The narration's "traffic लाई असर नपर्ने गरी parking र bus stop manage गर्नुपर्छ" simplifies it: the section is about the authorised official **designating** parking places and bus stops, in consultation with local bodies. The reel does **not** say that Section 121 requires staggered or flexible hours. The solution is labelled "हाम्रो सुझाव · कानुनी व्यवस्था होइन". |
| "Saturday र Sunday बिदा, Monday देखि सबै काम ९ बजेबाट" (voice, your change of 9 Dec) and the on-screen line "२ नोभेम्बरदेखि सरकारी कार्यालय बिहान ९ बजेबाट" | Khabarhub, 2 Nov 2026: https://english.khabarhub.com/2026/26/577155/. It says the government made Saturday and Sunday public holidays, and that government offices run 9 am–4 pm from 2 Nov 2026 to 29 Jan 2027, per a Nepal Gazette notice. | Current arrangement, from news reporting. I did not open the Gazette notice itself. These are winter hours (to 29 Jan 2027). |
| Office hours and traffic timing (background only, not shown on screen) | Onlinekhabar, 2026/04: https://www.onlinekhabar.com/2026/04/1907800/with-the-shift-in-office-hours-traffic-jam-times-have-also-changed | Used only to check that the idea is reasonable. No number from it appears in the reel. |
| School 8:30, government office 9:00, private office 10:00, IT flexible | The illustrative "सम्भावित समयतालिका" from your brief | Labelled "उदाहरण मात्र". It is not a real schedule. |
| CTA: Launching December 16, 14 Days Free Trial, Book a Free Demo | Your brief | ✅ Confirmed by you on 9 Dec 2026. |

## Licences

| Asset | Licence |
| --- | --- |
| Hook jam clip (S1, 0–4.1 s), supplied by you | ⚠️ **No licence.** It is a TikTok video by @ashmi_gaire. You asked for it in place of an illustration. The TikTok mark is cropped out, and the creator's credit "Video: @ashmi_gaire" stays on screen. **Get the creator's written permission (ideally with the original, unwatermarked file) before posting.** If they say no, I can swap in an illustrated jam. Its location is not confirmed; please ask the creator. |
| Footage (3 clips used, all from Pexels) | Pexels Licence (https://www.pexels.com/license/): commercial use and editing allowed, no attribution required. Identifiable people must not be shown in a bad light, so no rider or worker is labelled as "the problem". Clip details: see the table below and `traffic-jam-footage-log.md`. |
| Sound effects (29 files, `remotion/public/reels/traffic-jam/sfx/`) | Mixkit Sound Effects Free License (https://mixkit.co/license/#sfxFree): commercial use, no attribution. Clean, non-musical effects (whooshes, clicks, clock ticks, horns, typing, marker, impact, city ambience). No music is used. |
| Voice | ElevenLabs Starter plan (commercial use included on paid plans). Voice: Aswin – Nepali Young Male. |
| Fonts | Mukta, Manrope and Noto Sans Devanagari, all under the SIL Open Font License. They are bundled in `remotion/public/fonts/`. |
| Illustrations, characters, city and vehicles | Drawn in code for this reel (`Rig*.tsx`, `Char*.tsx`, `City*.tsx`, `VehTopDown.tsx`). There is no stock art or third-party brand logo. |
| HelloWokil app screens | Your own product, recorded on the demo account. No client names or private data are visible. |

Footage used:

| File | Source page | Creator | Where it appears |
| --- | --- | --- | --- |
| kathmandu-jam-overhead-ashmi-gaire | TikTok, @ashmi_gaire (file supplied by you; 0–5 s used, cropped to remove the TikTok mark, original audio removed) | @ashmi_gaire | S1 hook. ⚠️ Permission needed before posting. |
| kathmandu-unpaved-street-motorbikes-jeeps | https://www.pexels.com/video/bikeb-20665789/ | Peter Smit | S2 cuts 1 and 3 |
| kathmandu-rooftops-skyline-establishing | https://www.pexels.com/video/kathmandu-city-view-nepal-15318696/ | "Ray" (not confirmed on the page itself) | S2 cut 2, and the evening shot, graded for dusk |
| kathmandu-roadside-construction-workers | https://www.pexels.com/video/footage-19832481/ | CP Khanal | S6 construction |
| kathmandu-aerial-wide-road-light-traffic | https://www.pexels.com/video/streets-of-kathmandu-12879747/ | Span Dan | Not used. It shows an almost empty road. |

**About the footage share:** you asked for about 40% real footage. Only four authentic, commercially licensed Kathmandu clips could be sourced from this session: Pexels newer uploads and Pixabay block downloads here, and Commons has almost nothing. Real footage is therefore about 12 s (about 21%), including your 4 s jam clip at the start. Parking and the bus beat are illustrated and tagged "उदाहरणका लागि बनाइएको चित्र" instead of showing unrelated footage. If you add Kathmandu clips (jam, evening headlights, bus stop) to Google Drive, I can swap them in.

## Caption (Facebook / Instagram), your final wording

```
काठमाडौंको traffic बाट बच्ने एउटै उपाय: office मै सुत्ने?

सबै एउटै time मा निस्कन्छौँ, अनि सबै एउटै jam मा फस्छौँ।
Timing आधा–एक घण्टा फरक भए कस्तो होला? तपाईं कति बजे घरबाट निस्कनुहुन्छ? Comment मा भन्नुस्।

🎥 सुरुको भिडियो: @ashmi_gaire
#KathmanduTraffic #TrafficJam #Kathmandu
```

The last two lines (credit and hashtags) are my suggestion; the credit should stay while the creator's clip is in the reel.

### Pinned comment

```
स्रोत: सवारी तथा यातायात व्यवस्था ऐन, २०४९, दफा १२१ (नेपाल कानून आयोग)।
Flexible timing हाम्रो सुझाव हो, कानुनी व्यवस्था होइन। सामान्य जानकारी, कानुनी सल्लाह होइन।
```

## Open questions for you

1. **Hook jam clip:** get written permission from @ashmi_gaire (and the original file without the TikTok mark) before posting. Where was it filmed?
2. **More real footage:** add your own or downloaded Kathmandu clips to Drive?
3. **App quirk:** in app.hellowokil.com, pressing Enter on "१२१" inside the Act jumps to about दफा ११८–११९, not to १२१, so the recording scrolls down to it by hand. You may want to report this to the app team.

## QC (brief section 13)

Final render, 9 Dec 2026.

| # | Check | Result |
| --- | --- | --- |
| 1 | Whole video watched (1 fps contact sheets plus key frames at full size) | ✅ No overlaps after the fixes below |
| 2 | First 3 s | ✅ A real overhead jam from frame 0, "काठमाडौंको TRAFFIC JAM" by 1.5 s, "एउटै OPTION ?" by 3.3 s |
| 3 | Nepali spelling | ✅ Captions come from `script-exact-A.txt` word for word. Fixed: the final kinetic line now reads "कि **अब** सरकारले पनि", as spoken |
| 4 | Voice | ✅ Aswin – Nepali Young Male (eleven_v4), speed 1.06; pauses shortened only, no word sped up |
| 5 | Sync | ✅ Spot checks at 0.5, 1.5, 3.3, 9.2, 12.3, 26.5, 36.5, 44, 48.5, 49.5 and 53.5 s: the highlighted caption word matches the timestamp of the word spoken. ⚠️ I can't listen to the audio, so please check by ear. |
| 6 | Footage licences | ✅ Pexels clips. ⚠️ The hook clip (@ashmi_gaire) has no licence: permission needed before posting |
| 7 | Anatomy (hands, faces) | ✅ No extra or missing fingers in the office, alarm and bedroom scenes |
| 8 | Vehicle logic | ✅ Left-hand traffic; the bus stops in the running lane past its sign; the queue builds behind it |
| 9 | Real app | ✅ app.hellowokil.com, सवारी तथा यातायात व्यवस्था ऐन, २०४९, दफा १२१, recorded on the demo account |
| 10 | Section 121 | ✅ Described only as parking places and bus stops; the solution chip says "हाम्रो सुझाव · कानुनी व्यवस्था होइन" |
| 11 | Logo position | ✅ Small at top right throughout; large in the centre on the end card |
| 12 | Phone readability | ✅ Captions on one line; titles 90–230 px; the hook's bright sky is darkened behind the titles |
| 13 | Fonts | ✅ Mukta / Manrope / Noto Sans Devanagari; conjuncts render correctly |
| 14 | Black or frozen frames | ✅ None (blackdetect d≥0.1 s, freezedetect d≥2.5 s) |
| 15 | Clipping | ✅ True peak −2.6 dBTP; no flat-topped samples |
| 16 | Loudness | ✅ −14.2 LUFS integrated |
| 17 | Duration | ⚠️ 60.3 s (1,809 frames at 30 fps), 1.3 s over the 59 s limit after the Monday line, 1080×1920, H.264 High yuv420p (tv range) + AAC 192k |
| 18 | Weak scenes improved | ✅ The hook now uses a real jam in place of the cart on an unpaved road; the final question shows the full spoken line |

## Results after posting (posted by you on 9 Dec 2026, 5:28 pm)

Screenshots you sent on 10 Dec 2026:

| Platform | Views | Likes | Comments | Note |
| --- | --- | --- | --- | --- |
| TikTok | 59K | 2,271 | 53 | Likes are about 3.8% of views |
| Instagram / Facebook | 57.2K | not shown | not shown | Grid with the "OFFICE मै सुत्ने?" cover |

That is about 116K views in under a day. Still to collect: average watch time, the share who watched to the end, shares/sends and saves.
