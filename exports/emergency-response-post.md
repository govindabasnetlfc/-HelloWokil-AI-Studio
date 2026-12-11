# HelloWokil Emergency Response reel: notes, sources, flags (draft, 11 Dec 2026)

Status: **final review draft (v2), 11 Dec 2026. Waiting for the owner's review; don't publish.**

Deliverables (all in `exports/`):
- Video: `HelloWokil-Emergency-Response-Final.mp4` (1080×1920, 30 fps, H.264, AAC)
- Voiceover: `HelloWokil-Emergency-Response-voiceover.mp3` (the mastered voice alone, 192 kbps)
- Subtitles: `HelloWokil-Emergency-Response-Final.srt` (the same pages as on screen)
- Thumbnail (v2, bold): `HelloWokil-Emergency-Response-thumbnail.png` (and `.jpg`); key text inside the centre 1080×1440 so the 3:4 grid crop keeps it
- Cover (v1, quieter): `HelloWokil-Emergency-Response-cover.png`
- Footage and licences: `emergency-response-footage-log.md`; the QC is at the end of this file

Voice: **Viraj** (ElevenLabs, eleven_v4, Nepali), the owner's choice of 11 Dec 2026, one full take with no splices and no speed change (speed 1.0, stability 0.6, style 0.1, seed 777). Few, calm tags ("clear, steady"; a light "slightly concerned" on "एउटा ज्यान…" and "calm, sincere" on the ending), as the owner asked: loud and clear, no drama. Studio clean-up: high-pass 80 Hz, −2.5 dB at 280 Hz, +2 dB at 3.6 kHz, light de-esser and compressor. Pauses are short and even (at most 0.57 s), the level steady (LRA 1.8 LU). The times use spelling A ("तीन चवन्न, तीन पचपन्न"), the owner's pick from the two samples; the transcript of the take reads "चौवन्न, पचपन्न".

- Source: `remotion/src/reels/emergency-response/` (composition `EmergencyResponseReel`)
- Script: `remotion/public/narration/emergency-response/script-locked.txt` (the owner's text, word for word); spoken form for TTS `script-tts.txt` ("१००" read as "एक सय", "SOS" as "एस ओ एस", times read out)
- Footage and licences: `exports/emergency-response-footage-log.md`

## Owner's instructions on photos (11 Dec 2026)

- **No photo of the victim** (a complaint came in about her photo). The reel has no photo of Aakriti Shah anywhere.
- **The sister's photo stays, only softly blurred in the background** (her name and "तस्बिर: सामाजिक सञ्जाल" small). Her video clip is not used.
- The notebook is the sister's handwritten note that she made public. Private phone numbers are blurred in the image file itself; the times, 100, 112 and her own notes are readable.

## What the reel says, and the source for each fact

| On screen / spoken | Status | Source |
| --- | --- | --- |
| Notebook times 3:47, 3:48, 3:53, 3:54, 3:55 | **The family's own account.** Shown as "दिदीले सार्वजनिक गरेको हस्तलिखित विवरण". No news outlet has published the notebook. | The image the owner sent |
| Surkhet police removed the duty officer after the family's call | Verified | Rajdhani, 2083 मंसिर 24: "पीडित पक्षबाट मंसिर २३ गते दिउँसो ४ बजेर ४ मिनेटमा जिल्ला प्रहरी कार्यालयमा टेलिफोन सम्पर्क भएको थियो ।" The duty officer was "तत्काल जिम्मेवारीबाट हटाइएको". https://rajdhanidaily.com/id/152942/ |
| Police control 100 | Verified | nepalpolice.gov.np header: "प्रहरी कन्ट्रोल : १००, टोल फ्री नं.: १६६००१४१५१६" |
| 1145 "खबर गरौँ", free, 24 hours (the strip under solution 3) | Verified | nwchelpline.gov.np: "“खबर गरौं ११४५” राष्ट्रिय महिला आयोगवाट संचालित निःशुल्क हेल्पलाईन सेवाको नाम हो … यो सेवा चौबिसै घण्टा र हप्ताको सातै दिन संचालन भइरहेको छ ।"; nwc.gov.np: "हटलाइन 1145 को सेवा 24/7 कायम रहने।" |
| Centralised 100, SOS, 24-hour team, call records | **Proposals** (the owner's script). Every such screen carries "प्रस्तावित प्रणाली" or "प्रस्तावित सुविधा". The delivery and emergency phones are generic and labelled "उदाहरणका लागि बनाइएको स्क्रिन (काल्पनिक)". |  |

## Flags for the owner (please check)

1. **Police timeline vs the notebook.** Police told the press they were at the hotel around 3:40 (Onlinekhabar) or about 7 minutes after a 3:34 call (Ratopati); the notebook's first call is 3:47. The reel does not claim that the calls alone could have saved her; it shows the family's effort and the system's gaps.
2. **The Nepal Police app already lists a "Panic Mode".** The app's privacy policy (effective 20 Nov 2023) says: "Panic Mode: Allows users to notify the police in emergencies, sharing location data for prompt response." Your script proposes SOS as a new phone feature, and the screen says "प्रस्तावित सुविधा". Consider whether to mention the existing app.
3. **100 call records already exist in some districts.** Smart control rooms are being rolled out district by district; for example, Rupandehi (24 Mangsir 2083) records calls to 100 ("१०० मा आउने फोन तथा सहायता अनुरोध अभिलेख गरी…"). The proposal is nationwide coverage.
4. **112** appears only as written in the notebook. No official source describes 112 in Nepal, so the reel says nothing about it.
5. **The sister's photo:** it is a frame from the video you sent (low resolution, so it is used blurred, as you asked). Credit reads "तस्बिर: सामाजिक सञ्जाल".
6. **Footage:** only one stock clip remains that is not from Nepal, the woman on the phone in the opening montage (labelled "प्रतीकात्मक दृश्य"). The delivery rider and the night road are now illustrations of Kathmandu (labelled). The Kathmandu aerial is real.
7. **Length:** 93.5 s (voice 89.4 s, the closing line held 1.5 s, the logo 2.6 s), to keep your exact words at a clear, unhurried pace.
8. **Listen for:** "बनाऔँ" (the transcript heard "बनाऊ"), "हेर्नुस्" (heard "हेर्नुहोस्"), "लापरबाही", and the times at the start.

## Sound

- Voice on top (−16 LUFS stem), the final mix mastered to about −14 LUFS.
- A soft synthesized music bed (no samples, no thriller music, no sirens): a low A-minor pad for the problem, a warmer C–G–Am–F with a quiet pluck for the solutions, a calm F→C close; it dips 10 dB while words are spoken.
- Clean effects under the voice: a clock tick and a marker stroke on each spoken time, paper slides, a phone buzz, UI clicks and pops, soft chimes on confirmations, a quiet Kathmandu street under the rider, typing in the team room, a low city sound under the aerial, slowing ticks at the end (Mixkit Free License, no attribution).

## Changes in v2 (owner's feedback of 11 Dec 2026)

The owner liked the voice ("voice all good") and asked for three changes and a bolder thumbnail. The voice is unchanged (same take, same timing).

- **SOS lane now tells a story** ("illustration image jasto matra bhayo… related activities dekhau"): she walks into the galli and stops; a dark figure appears under the lamp at the far end on "बोल्न नसक्दा" and edges closer; she glances back, her hand trembles; she holds the SOS button (red rings from her phone), signal arcs go up, a red pin drops above her ("स्थान पठाइयो") on "location सहित", a police shield and her contact's icon fly off on "police" and "contact", a patrol jeep with red and blue lights turns in at the end of the lane on "alert", the figure backs away and she relaxes. Still labelled "उदाहरण (चित्र)" and "प्रस्तावित सुविधा".
- **Team room has a team** ("2-3 ta extra team wa nepal police le activities gare jasto motion"): a second operator typing at the back desk, a supervisor who walks in on "dedicated response team", leans in and points at the operator's screen on "risk assessment" and nods on "action", and a field officer with a radio who heads out on "action". All in a generic police-style uniform with no badge text or insignia.
- **"जिम्मेवार को?" is now full-screen kinetic type** ("text dekhya xaina… babal typography"): the screen goes dark navy on "भयो भने" (the record card blurs behind), "लापरबाही भयो भने…" as a kicker, "जिम्मेवार" slams in (200 px, blur and letter-spacing collapse, a light shake), "को?" is stamped in gold (300 px) with a shockwave ring on "को", a red sweep under it on "हो?", then an empty "जिम्मेवार अधिकारी:" field with a blinking caret. Outlined "जिम्मेवार को?" rows drift behind with a huge faint "?". The next scene now starts after "हो?" (on "सरकार"), so the question holds for about 1.7 s.
- **Sound for these beats**: the music chords drop out on "भयो भने" and a low drone swells under the question; a fast whoosh, a quick impact on "जिम्मेवार" and a soft hit on "को?" (Mixkit, low under the voice); a dry pop when the location pin drops.

## Nepali touches added in v1

- The delivery rider is now an illustrated Kathmandu street (brick and plaster houses, water tanks, poles and tangled wires, shop shutters) with a rider and a plain delivery box (no brand).
- The SOS lane is a Kathmandu galli at night: exposed brick, a carved Newari window with warm light, a closed "किराना पसल" shutter, sagging wires, prayer flags, a pagoda roof at the far end.
- The opening's night shot is Kathmandu at night (pagoda roof, lit houses, the Himalaya), in place of the foreign night road.
- The Nepal map has the Himalaya along the northern border.
- The 24-hour team room has a stupa on the hill outside the window and a "मंसिर २०८३" wall calendar.

## Caption (final, owner's choice: plain prose, problem then solution, no headings, no emojis, no dashes; 11 Dec 2026)

```
आफ्नी बहिनी बचाउन एउटी दिदीले प्रहरी र विभिन्न emergency नम्बरमा पटक पटक फोन गर्नुपर्‍यो र हरेक फोनको समय कापीमा टिप्नुपर्‍यो। खाना order गर्दा rider कहाँ पुग्यो भनेर live हेर्न मिल्छ, तर ज्यान खतरामा हुँदा police आउँदै छ कि छैन भनेर थाहा पाउने भरपर्दो system हामीसँग छैन।

यसका लागि चार कुरा चाहिन्छ। १०० लाई देशभर एउटै centralized emergency system बनाउनुपर्छ। मोबाइलमा SOS सुविधा चाहिन्छ, जसले बोल्न नसक्दा पनि एउटा button थिच्दा location सहित police र आफ्नो emergency contact लाई alert पठाओस्। महिला हिंसा र blackmail का उजुरीका लागि २४ घण्टा खट्ने छुट्टै टोली चाहिन्छ। अनि हरेक emergency call को record हुनुपर्छ, कति समयमा फोन उठ्यो, कति समयमा police पुग्यो र ढिलाइ भए जिम्मेवार को भनेर।

सरकार, अब नागरिकको सुरक्षालाई पनि digital Nepal को priority मा राखौँ।

तपाईंले कहिल्यै १०० मा फोन गर्नुभएको छ? आफ्नो अनुभव comment मा लेख्नुहोस्।

महिला हिंसा भए प्रहरी १०० र खबर गरौँ ११४५ (निःशुल्क, २४ घण्टा) मा फोन गर्नुहोस्।

#EmergencyResponse #Nepal #WomenSafety #HelloWokil
```

Earlier drafts (not used):

### Draft 1

Long caption (Instagram / Facebook):

```
एउटा ज्यान बचाउन यति धेरै फोन? 📞

३:४७, ३:४८, ३:५३, ३:५४, ३:५५…
आफ्नी बहिनी बचाउन एउटी दिदीले प्रहरी र विभिन्न emergency नम्बरमा फोन गर्दै कापीभरि समय टिपिन्।

खाना order गर्दा rider कहाँ पुग्यो भनेर live हेर्न मिल्छ। तर ज्यान खतरामा हुँदा police आउँदै छ कि छैन, थाहा पाउने भरपर्दो system कहिले?

हाम्रा ४ प्रस्ताव:
१. १०० लाई देशभर एउटै centralized emergency system
२. मोबाइलमा SOS: बोल्न नसक्दा पनि एउटै button ले location सहित alert
३. महिला हिंसा र blackmail का लागि २४ घण्टा dedicated response team
४. हरेक emergency call को record: कति समयमा फोन उठ्यो, कति समयमा police पुग्यो, लापरबाही भए जिम्मेवार को

सरकार, देश digital बनाउने कुरा धेरै सुनियो। अब नागरिकको सुरक्षा पनि त्यही priority मा राखौँ न। 🙏
फेरि अर्को दिदीले यसरी कापीभरि फोन नम्बर टिप्न नपरोस्।

तपाईंले कहिल्यै १०० मा फोन गर्नुभएको छ? के भयो, comment मा लेख्नुस्।
यो भिडियो आफ्नी दिदीबहिनी र साथीलाई पठाउनुस्।

महिला हिंसा भए अहिले नै: प्रहरी १०० · "खबर गरौँ" ११४५ (राष्ट्रिय महिला आयोग, निःशुल्क, २४ घण्टा)

#EmergencyResponse #Nepal #WomenSafety #HelloWokil
```

New options (the owner asked for a more different caption, 11 Dec 2026):

Option A (story):

```
३ बजेर ४७ मिनेट।
एउटी दिदी आफ्नी बहिनी बचाउन फोनमाथि फोन गर्दै छिन्… ३:४८… ३:५३… ३:५४… ३:५५…
अनि हरेक समय कापीमा टिप्दै छिन्। 📝

हामी खाना कहाँ आइपुग्यो भनेर map मा हेर्न सक्छौँ।
तर police आउँदै छ कि छैन? थाहा पाउने कुनै भरपर्दो उपाय छैन।

यो कापी एउटा परिवारको पीडा मात्र होइन, हाम्रो emergency system को report card हो।

हाम्रो माग धेरै ठूलो छैन:
✅ १०० — देशभर एउटै system
✅ मोबाइलमा SOS — बोल्न नसक्दा पनि location सहित alert
✅ महिला हिंसा र blackmail का लागि २४ घण्टा team
✅ हरेक call को record — ढिलो भए जिम्मेवार को?

👇 तपाईं वा तपाईंको परिवारले १०० मा फोन गर्दा के भयो? Comment मा सुनाउनुस्।
📤 जसलाई तपाईं सधैँ सुरक्षित देख्न चाहनुहुन्छ, उसलाई पठाउनुस्।

महिला हिंसा भए: प्रहरी १०० · खबर गरौँ ११४५ (निःशुल्क, २४ घण्टा)

#EmergencyResponse #Nepal #WomenSafety #HelloWokil
```

Option B (short and sharp):

```
Food delivery: 📍 live tracking
Emergency: 📞 ३:४७… ३:४८… ३:५३… ३:५४… ३:५५…

एउटी दिदीले बहिनी बचाउन कापीभरि फोनको समय टिपिन्।
२०८३ सालमा पनि ज्यान बचाउन यति धेरै फोन गर्नुपर्ने?

सरकार, digital Nepal को सुरुवात यहीँबाट गरौँ:
१०० मा एउटै system · एउटै SOS button · २४ घण्टा team · हरेक call को हिसाब

Emergency मा ५ मिनेट ढिलो = कसैका लागि जिन्दगीभरिको ढिलो।

तपाईंको १०० को अनुभव कस्तो छ? Comment मा लेख्नुस् 👇
महिला हिंसा भए: प्रहरी १०० · खबर गरौँ ११४५ (निःशुल्क, २४ घण्टा)

#EmergencyResponse #Nepal #WomenSafety #HelloWokil
```

Neither option says "night" or "रात": the family's call to the district police was in the afternoon (Rajdhani: "दिउँसो ४ बजेर ४ मिनेटमा"), so the times are left without a time of day.

Short caption (TikTok / Story):

```
फेरि कसैले यस्तो कापी भर्न नपरोस्। १०० लाई देशभर एउटै भरपर्दो प्रणाली बनाऔँ। 🙏 #EmergencyResponse #Nepal #WomenSafety
```

Pinned comment:

```
स्रोत: राजधानी दैनिक (मंसिर २४, २०८३) https://rajdhanidaily.com/id/152942/ · नेपाल प्रहरी: प्रहरी कन्ट्रोल १०० · राष्ट्रिय महिला आयोग "खबर गरौँ ११४५" https://nwchelpline.gov.np

भिडियोका चार प्रणाली हाम्रो प्रस्ताव हुन्। केही सुरुवात भइसकेको छ: नेपाल प्रहरीको app मा "Panic Mode" छ, र केही जिल्लामा (जस्तै रुपन्देही) १०० मा आएका कल अभिलेख गर्ने smart control room सुरु भएको छ। हाम्रो माग: यो सबै देशभर एउटै, भरपर्दो प्रणाली होस्।

कापी परिवारले सार्वजनिक गरेको विवरण हो; निजी नम्बरहरू धमिलो पारिएका छन्।
```

Notes on the final caption:
- No victim name or photo; the sister is not named.
- The pinned comment no longer says the systems are "not in place now": the Nepal Police app's Panic Mode (flag 2) and district call records such as Rupandehi's (flag 3) are acknowledged, and the ask is nationwide coverage.
- No number-only hashtag (#१०० would not link).

## QC (final MP4 v2, 11 Dec 2026)

| # | Check | Result |
| --- | --- | --- |
| 1 | Format | 1080×1920, 30 fps, H.264 High, yuv420p, TV range, SAR 1:1, 9:16 (re-encoded with `upload-encode.sh`) |
| 2 | Length | 93.5 s (voice 89.4 s); over the 60–75 s target to keep every word of the script |
| 3 | Loudness | −14.2 LUFS integrated, true peak −1.2 dBFS, LRA 1.9 LU |
| 4 | Black frames (≥0.3 s) | none |
| 5 | Frozen frames (≥2 s) | none |
| 6 | Silence (≥1.5 s, −50 dB) | none |
| 7 | Voice | one Viraj take, no splices, speed unchanged, no silences cut |
| 8 | Script | transcript matches the locked script word for word (spelling differences only: "हेर्नुहोस्", "बनाऊ", "लापरवाही"; please listen) |
| 9 | Sync | every scene, highlight and caption placed on its word's timestamp; spot checks: "३:५४" lights at 4.93 s; in v2 "जिम्मेवार" lands at 70.8 s, "को?" at 71.4 s and the red sweep on "हो?" at 71.5 s, with the voice; the SOS pin drops on "location सहित" |
| 10 | Captions | Devanagari renders correctly, at most two lines, the spoken word lit; same pages in the SRT (50 cues) |
| 11 | Logo | small at the top right from start to the end card, large on the end card |
| 12 | Victim photo | none anywhere (owner's instruction); the sister only softly blurred in the background |
| 13 | Private data | phone numbers in the notebook blurred in the image file; no number plates (the US rider clip is gone) |
| 14 | Labels | every proposal "प्रस्तावित प्रणाली/सुविधा"; illustrations "उदाहरण (चित्र)"; stock "प्रतीकात्मक दृश्य"; the generic phones "काल्पनिक" |
| 15 | Sound | voice on top; soft bed ducked 10 dB under words; no sirens, no thriller music; effect licences logged |
| 16 | Phone readability | headlines 70–150 px, captions 42 px, chips and labels ≥ 22 px at 1080 wide; checked on a 270 px-wide contact sheet |
| 17 | v2 frames | SOS lane, team room and "जिम्मेवार को?" checked frame by frame from the final MP4 (49–73 s): text fully readable, the figure and the officers move, nothing covers the logo |
