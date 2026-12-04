# नेपाल–इटाली: क्रिकेट फ्यानको reaction reel (review draft v2)

- Video: `exports/cricket-fan-reaction-reel.mp4` (1080×1920, 30 fps, H.264 + AAC, 1447 frames ≈ 48.2 s)
- Cover: `exports/cricket-fan-reaction-cover.png`
- Composition (editable): `remotion/src/reels/cricket-fan-reaction/CricketFanReel.tsx` (Remotion id `CricketFanReel`). Scenes in the same folder: `Fan.tsx` (the fan, his phone and hands), `PhoneScreens.tsx` (score card, group chat), `Press.tsx` (opening photo card and Kathmandu Post quotes), `Evidence.tsx` (headline and ICC result), `Pitch.tsx`, `Dressing.tsx`, `Captions.tsx`. Every cue is in `layout.ts` (`moments()`), timed from the voice's word timestamps.
- Voiceover: `remotion/public/narration/cricket-fan-reaction/audio.mp3` (47.6 s). Word timestamps: `alignment.json`.
- Mastering after `npm run render:reel -- cricket-fan-reaction`: render the mix with `npx remotion render CricketFanReel mix.wav --codec=wav`, apply `volume=6.6dB,alimiter=limit=0.78:attack=2:release=80:level=disabled` (at 192 kHz), then put it back on the video with `-c:v copy -c:a aac -b:a 192k -movflags +faststart`. Result: −13.8 LUFS, peak −2.0 dBFS.
- Script: yours, word for word and in your order, on screen and in the voice. Only two spellings are changed for the voice: "official ODI" → "अफिसियल ओ डी आई" and "१५७" → "एक सय सन्ताउन्न". Captions show your original text.

## What changed in v2 (your feedback: show the photo of Italy's win at the start, use more sources)

- Frame 0, on "इटालीले…": Onlinekhabar English's report of today's match, with the article's own photo of two Italy batters bumping fists (© onlinekhabar.com, watermark kept), its headline "Nepal's batting collapse hands Italy comfortable victory" and date (Friday, December 4, 2026). On "पहिलो official ODI" the article scrolls to its line "Making their One-Day International (ODI) debut, Italy comfortably chased down Nepal's target of 158…" and "One-Day International (ODI) debut" is highlighted. On "अनि हामीलाई" the card goes back into the fan's phone.
- On "माथिका ब्याटर नचल्दा…": Kathmandu Post, word for word: "Nepal, an established ODI side for eight years, batted tamely against the team that came through as one of the Challenge League's top two." ("batted tamely" highlighted on "नचल्दा").
- On "…अनुभवकै भरमा फेरि उसैलाई छान्ने हो?": Kathmandu Post, word for word: "In doing so, it taught Nepal a crucial lesson: ODI cricket is won by patience, not by pedigree." ("patience, not by pedigree" highlighted on "अनुभवकै भरमा").
- Both Kathmandu Post lines are from "The lesson Italy taught Nepal in cricket" (4 Dec 2026): https://kathmandupost.com/sports/2026/12/04/the-lesson-italy-taught-nepal-in-cricket . The paper's web font cannot load here, so they are shown as quotes with outlet and date, not as screenshots. I chose lines without player names.
- Photo rights: the photo belongs to Onlinekhabar. It is shown inside a credited capture of their report, but before publishing it is safest to ask Onlinekhabar for permission or replace it with a photo you have rights to.

## Facts checked (all match your script)

| Line | What the source says | Source |
| --- | --- | --- |
| इटालीले आज आफ्नो पहिलो official ODI खेल्यो | "This is also Italy's first ODI. Except for JJ Smuts, who had previously played for South Africa, other 10 Italian players are making their ODI debut in Kirtipur." | Kathmandu Post, 4 Dec 2026, "Nepal need to defend 158 against Italy": https://kathmandupost.com/cricket/2026/12/04/nepal-need-to-defend-158-against-italy |
| (same) | "Nepal go down by seven wickets to ODI debutants Italy" | Himal Press: https://en.himalpress.com/nepal-go-down-by-seven-wickets-to-odi-debutants-italy/ |
| (format) | ICC match centre lists the match format as ODI (ICC Cricket World Cup Qualifiers Playoff, 2026 – Match 1). The ICC page itself does not say "first ODI"; the two reports above do. I found no separate ICC or CAN statement about Italy's first ODI. | https://www.icc-cricket.com/matches/276087/nepal-vs-italy |
| (same, on screen) | "Making their One-Day International (ODI) debut, Italy comfortably chased down Nepal's target of 158, reaching 158 for three in 34.2 overs." | Onlinekhabar English, Friday, December 4, 2026: https://english.onlinekhabar.com/nepals-batting-collapse-hands-italy-comfortable-victory.html (captured 4 Dec 2026) |
| हाम्रै कीर्तिपुरमा १५७ मै अलआउट | "इटलीविरुद्ध नेपाल १५७ रनमा अलआउट" (नेपाल ४६.३ ओभरमा १५७, त्रिवि अन्तर्राष्ट्रिय क्रिकेट मैदान, कीर्तिपुर). On screen: the real headline with the outlet (नेपालभ्युज) and date (शुक्रबार, १८ मङ्सिर २०८३, ११:४८). | Nepal Views: https://www.nepalviews.com/story/428848/nepal-all-out-for-157-against-italy (captured 4 Dec 2026) |
| सात विकेटले जित्यो | "Friday 4th December 2026 · Tribhuvan University International Cricket Ground, Kirtipur · NEPAL 157 (46.3) · ITALY 158/3 (34.2) · Italy beat Nepal by 7 wickets". On screen: the real ICC match-centre capture. | ICC match centre (link above, captured 4 Dec 2026) |

The Onlinekhabar, Nepal Views and ICC cards are real captures from the pages above, not recreations. The Nepal Views logo is served from a host this environment cannot reach, so that image was hidden rather than faked; the outlet shows in the byline and the address bar.

The pitch, the batting-order board, the dressing room and the group chat are original illustrations that explain the point. They are not a real over, real players, real numbers or a real app. No broadcast footage is used.

## Voice

- ElevenLabs "Ram – Clear", eleven_v4, Starter plan. Settings: speed 1.04, stability 0.42, style 0.2 (a little looser than a newsreader, for the voice-message feel), seed 20261206.
- Credits: opening test 162 + take 1 732 + take 2 732 ≈ 1,626 characters, plus a few short speech-to-text checks.
- Take 1 was replaced because ElevenLabs' own speech-to-text heard "ब्याटर उही" as "उडी". Take 2 transcribes back as your script, including "कीर्तिपुरमा", "official ODI", "एक सय सन्ताउन्नमै" and "उही". I cannot listen to Nepali audio myself, so please check the pronunciation, the stress on "हाम्रै कीर्तिपुरमा", the direct selection question and the drop on "डर चाहिँ त्यही हो".
- Silences longer than 0.28 s were shortened (1.43 s removed in 15 places) and short holds kept after "सात विकेटले जित्यो।", "पनि कसरी?", "सम्हाल्ने को छ?", "मौका पाउन के गर्नुपर्छ?", "भन्न छाड्छन्।" and other sentence ends. The speech itself was not sped up.

## Sound

- Voice in front. Three effects only: a light click when the score card opens, bat sounds on the pitch (soft for the single, hard for the big shot), and key taps while he types and deletes in the chat.
- A soft crowd bed under the first part and under the chat; it fades out on "एक दिन भन्न छाड्छन्" and the ending is silent apart from the voice.
- All sounds are synthesised for this reel (`remotion/scripts/make-cricket-sfx.py`); no samples, no music.

## Logo

Your standing rule puts the small official logo at the top-right of every video, so it is there (about 95 px). There is no logo outro and no CTA, as you asked. If you want this fan reel without the logo, it is one line to remove.

## Caption (draft)

इटालीको पहिलो ODI, हाम्रै कीर्तिपुरमा। नेपाल १५७ मा अलआउट, इटाली ७ विकेटले विजयी।
सिंगल, इन्टेन्ट र सिलेक्सन: फ्यानले यति त सोध्न पाउँछ नि। तपाईंलाई के लाग्छ?

## Hashtags (draft)

#NepalCricket #नेपालीक्रिकेट #NEPvITA #Kirtipur #CWCQualifier #CricketNepal
