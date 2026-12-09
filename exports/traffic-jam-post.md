# Kathmandu traffic reel: "एउटै OPTION?" (review draft v1, 9 Dec 2026)

**Status:** review draft. Please don't publish until it is approved.

## Files

| File | What it is |
| --- | --- |
| `exports/HelloWokil-Traffic-Jam-Final.mp4` | The reel: 1080×1920, 30 fps, H.264 + AAC, mastered to about −14 LUFS with a true peak at or below −1 dBTP. The exact length and measurements are in the QC table below. |
| `exports/HelloWokil-Traffic-Jam-Voiceover.mp3` | Voice only: ElevenLabs, Aswin – Nepali Young Male (voice ID `9P6nFewEyR3y0aY0G6Bs`), model eleven_v4. The same take, with its word timestamps, is in `remotion/public/narration/traffic-jam/take-fast-fix/`. |
| `exports/HelloWokil-Traffic-Jam-Thumbnail.png` | Cover (Remotion composition `TJCover`). |
| `exports/HelloWokil-Traffic-Jam-Captions.srt` | Captions built from the voice's word timestamps. Your script is used word for word. |
| `exports/traffic-jam-footage-log.md` | Full footage asset log: sources, licences, and every clip that was rejected and why. |
| `remotion/src/reels/traffic-jam/` | Editable Remotion source. The main composition is `TrafficJamReel`. |

### Previews in Remotion Studio

Each scene has its own preview composition: `TJOffice`, `TJAlarm`, `TJCast`, `TJCity`, `TJProblems`, `TJApp`, `TJSolution`, `TJCta` and `TJCover`.

### How the timing works

Every beat is looked up by its spoken words in `words.json` (`timing.ts`, `cues.ts`). A new voice take only needs a new `words.json`.

## Voice

- **Script:** used exactly as you wrote it.
- **Delivery:** ElevenLabs audio tags set the delivery line by line, for example `[energetic, fast-paced]`, `[deadpan]`, `[ironic, frustrated]`, `[clear, authoritative, brisk]` and `[strong, frustrated]`. The tags are not spoken.
- **Speed:** not altered after generation.
- **One fix:** the take read "आधा–एक" as "आधा**देखि** एक". The extra "देखि" (0.36 s) was cut out of the audio with a 12 ms crossfade, and ElevenLabs Scribe now hears "आधा एक घण्टा". No other edit was made.
- **Length:** the voice is 61.9 s. With the 3.5 s end card, the reel is about 66 s, over your 59 s limit. I have not cut any words without your approval. These five cuts would save about 6.6 s:
  - "सवारी तथा यातायात व्यवस्था ऐनको" (2.0 s). The Act's name is still on screen in the app recording.
  - "सबैलाई एउटै time मा बाटोमा निकाल्ने अनि" (2.4 s).
  - "जहाँ possible छ," (1.1 s).
  - "त्यसमाथि" (0.5 s).
  - "काठमाडौंको" in "दशैंपछि काठमाडौंको" (0.6 s).

## Scenes

| # | Time | Picture |
| --- | --- | --- |
| S1 | 0–4.4 s | Real Kathmandu street footage with a push-in and kinetic "काठमाडौंको TRAFFIC JAM", then "एउटै OPTION" and a glass "?". |
| S1b | 4.4–7.7 s | Illustrated office: he sleeps under the desk, the 6:00 phone alarm goes off, he bumps his head, then a whip pan to him typing at sunrise. |
| S2 | 7.7–13 s | Three real footage cuts with "दशैंपछि", "LAST 1 WEEK?" and "के भइरहेको छ?", then a freeze. |
| S3–S5 | 13–28 s | 2.5D Kathmandu chowk animation. The week calendar marks Saturday and Sunday as holidays. Each group appears when it is named: सरकारी कार्यालय, स्कूल बस, अभिभावक, निजी कार्यालय, IT कम्पनी. All arms turn red with "उही TIME मा!", then dusk, the evening footage and "SAME STORY!". |
| S6 | 28.8–34.8 s | Real roadside-construction clip with a freeze and a "बाटो साँघुरो" outline. Then an illustrated street: parked cars take a whole lane ("RANDOM PARKING · एउटा lane नै गायब"), a bus stops in the running lane past the bus-stop sign, passengers board and the queue behind turns red. |
| S7 | 34.8–42.8 s | The real app.hellowokil.com, recorded on 9 Dec 2026 with the demo account. It searches सवारी तथा यातायात व्यवस्था ऐन, २०४९, opens परिच्छेद ७ दफा १२१, and puts yellow markers on "मूल सडकको आवागमनमा प्रतिकूल असर नपर्ने गरी" and "पार्किङ्गस्थल तथा बस बिसौनीहरू निर्धारण गर्नु पर्छ". |
| S8 | 42.9–51.7 s | The chowk again with a "सम्भावित समयतालिका" card marked "उदाहरण मात्र", and the chip "हाम्रो सुझाव · कानुनी व्यवस्था होइन". A split screen compares Same Timing and Different Timing with load curves only (no percentages), then "FLEXIBLE WORKING HOURS". |
| S9 | 51.7–56.5 s | Bedroom at dawn: he keeps moving his alarm earlier (8:00 → 7:30 → 7:00 → 6:30), then turns and stares at the camera. |
| S9b | 56.5–62 s | The final question, word by word: "हरेक दिन हामीले मात्रै ALARM CHANGE?" … "कि सरकारले पनि TIMING CHANGE?", with a gold clock that rings, then swings. |
| S10 | 62.4–66 s | End card: the logo springs in, with the chips नजिर खोज, कानुनी अनुसन्धान, मस्यौदा and मुद्दा व्यवस्थापन, then "Launching December 16", "14 Days Free Trial", "Book a Free Demo" and hellowokil.com. |

The small logo stays at the top right until the end card.

## Sources (legal and factual claims)

| Claim in the reel | Source | Note |
| --- | --- | --- |
| दफा १२१ (परिच्छेद ७): "अधिकार प्राप्त अधिकारीले … स्थानीय निकायका पदाधिकारीहरूसँग परामर्श गरी मूल सडकको आवागमनमा प्रतिकूल असर नपर्ने गरी पार्किङ्गस्थल तथा बस बिसौनीहरू निर्धारण गर्नु पर्छ।" | Nepal Law Commission, सवारी तथा यातायात व्यवस्था ऐन, २०४९: https://lawcommission.gov.np/content/13303/riding-and-transportation-arrangements-act--2049/ (official PDF, page 40). The same text is in the HelloWokil app capture. | This is current law. The narration's "traffic लाई असर नपर्ने गरी parking र bus stop manage गर्नुपर्छ" simplifies it: the section is about the authorised official **designating** parking places and bus stops, in consultation with local bodies. The reel does **not** say that Section 121 requires staggered or flexible hours. The solution is labelled "हाम्रो सुझाव · कानुनी व्यवस्था होइन". |
| "Saturday र Sunday दुई दिन बिदा" | Khabarhub, 2 Nov 2026: https://english.khabarhub.com/2026/26/577155/. It says the government made Saturday and Sunday public holidays, and that government offices run 9 am–4 pm from 2 Nov 2026 to 29 Jan 2027, per a Nepal Gazette notice. | Current arrangement, from news reporting. I did not open the Gazette notice itself. |
| Office hours and traffic timing (background only, not shown on screen) | Onlinekhabar, 2026/04: https://www.onlinekhabar.com/2026/04/1907800/with-the-shift-in-office-hours-traffic-jam-times-have-also-changed | Used only to check that the idea is reasonable. No number from it appears in the reel. |
| School 8:30, government office 9:00, private office 10:00, IT flexible | The illustrative "सम्भावित समयतालिका" from your brief | Labelled "उदाहरण मात्र". It is not a real schedule. |
| CTA: Launching December 16, 14 Days Free Trial, Book a Free Demo | Your brief | ⚠️ Please confirm that these offers are final before posting. |

## Licences

| Asset | Licence |
| --- | --- |
| Footage (4 clips, all from Pexels) | Pexels Licence (https://www.pexels.com/license/): commercial use and editing allowed, no attribution required. Identifiable people must not be shown in a bad light, so no rider or worker is labelled as "the problem". Clip details: see the table below and `traffic-jam-footage-log.md`. |
| Sound effects (29 files, `remotion/public/reels/traffic-jam/sfx/`) | Mixkit Sound Effects Free License (https://mixkit.co/license/#sfxFree): commercial use, no attribution. Clean, non-musical effects (whooshes, clicks, clock ticks, horns, typing, marker, impact, city ambience). No music is used. |
| Voice | ElevenLabs Starter plan (commercial use included on paid plans). Voice: Aswin – Nepali Young Male. |
| Fonts | Mukta, Manrope and Noto Sans Devanagari, all under the SIL Open Font License. They are bundled in `remotion/public/fonts/`. |
| Illustrations, characters, city and vehicles | Drawn in code for this reel (`Rig*.tsx`, `Char*.tsx`, `City*.tsx`, `VehTopDown.tsx`). There is no stock art or third-party brand logo. |
| HelloWokil app screens | Your own product, recorded on the demo account. No client names or private data are visible. |

Footage used:

| File | Source page | Creator | Where it appears |
| --- | --- | --- | --- |
| kathmandu-unpaved-street-motorbikes-jeeps | https://www.pexels.com/video/bikeb-20665789/ | Peter Smit | S1 hook and S2 cuts 1 and 3 |
| kathmandu-rooftops-skyline-establishing | https://www.pexels.com/video/kathmandu-city-view-nepal-15318696/ | "Ray" (not confirmed on the page itself) | S2 cut 2, and the evening shot, graded for dusk |
| kathmandu-roadside-construction-workers | https://www.pexels.com/video/footage-19832481/ | CP Khanal | S6 construction |
| kathmandu-aerial-wide-road-light-traffic | https://www.pexels.com/video/streets-of-kathmandu-12879747/ | Span Dan | Not used. It shows an almost empty road. |

**About the footage share:** you asked for about 40% real footage. Only four authentic, commercially licensed Kathmandu clips could be sourced from this session: Pexels newer uploads and Pixabay block downloads here, and Commons has almost nothing. Real footage is therefore about 14 s (about 21%). Parking and the bus beat are illustrated and tagged "उदाहरणका लागि बनाइएको चित्र" instead of showing unrelated footage. If you add Kathmandu clips (jam, evening headlights, bus stop) to Google Drive, I can swap them in.

## Caption (Facebook / Instagram)

```
दशैंपछि काठमाडौंको traffic notice गर्नुभयो?

सरकारी कार्यालय, school bus, अभिभावक, private office, IT company — सबै उही time मा बाटोमा। अनि बेलुका फेरि same story!

सवारी तथा यातायात व्यवस्था ऐन, २०४९ को दफा १२१ अनुसार पार्किङ्गस्थल र बस बिसौनी "मूल सडकको आवागमनमा प्रतिकूल असर नपर्ने गरी" निर्धारण गर्नुपर्छ।

School, government office र private sector को timing आधा–एक घण्टा फरक गर्दा के होला? Comment मा भन्नुस् 👇
Office जाने साथीलाई पठाउनुस्।

(सामान्य जानकारी, कानुनी सल्लाह होइन। Flexible working hours हाम्रो सुझाव हो, कानुनी व्यवस्था होइन।)

HelloWokil · Launching December 16 · 14 Days Free Trial · hellowokil.com

#KathmanduTraffic #TrafficJam #HelloWokil #नेपालकानुन
```

### Pinned comment

```
तपाईं कुन time मा office/school निस्कनुहुन्छ? 👇
स्रोत: सवारी तथा यातायात व्यवस्था ऐन, २०४९, दफा १२१ (नेपाल कानून आयोग)। सामान्य जानकारी, कानुनी सल्लाह होइन।
```

## Open questions for you

1. **Length:** cut to 59 s with the 5 cuts above (A), keep every word at about 66 s (B), or choose your own cuts (C)?
2. **More real footage:** add your own or downloaded Kathmandu clips to Drive?
3. **CTA:** are "Launching December 16" and "14 Days Free Trial" final?
4. **App quirk:** in app.hellowokil.com, pressing Enter on "१२१" inside the Act jumps to about दफा ११८–११९, not to १२१, so the recording scrolls down to it by hand. You may want to report this to the app team.

## QC (brief section 13)

Filled in after the final render. See the table below.
