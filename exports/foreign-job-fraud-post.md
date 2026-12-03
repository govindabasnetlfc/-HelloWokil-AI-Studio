# विदेशमा जागिरको नाममा पैसा लिएर एजेन्ट सम्पर्कविहीन: review draft (v2)

- Video: `exports/foreign-job-fraud-reel.mp4` (1080×1920, 30 fps, H.264 + AAC, about 57 s)
- Cover: `exports/foreign-job-fraud-cover.png`
- Composition: `remotion/src/reels/foreign-job-fraud/ForeignJobFraudReel.tsx` (Remotion id `ForeignJobFraudReel`; opening in `Headlines.tsx`, other scenes in the same folder, timing in `layout.ts`, script and sources in `narration.json`)
- Voiceover: `remotion/public/narration/foreign-job-fraud/audio.mp3` (54.1 s). Word timestamps: `alignment.json`.
- Script: the v2 script you approved on 2026-12-03, word for word. Only the spoken numbers are written out for the voice (सैंतालीस, त्रिचालीस, पचास); captions show ४७, ४३ and ५०.
- Voice: ElevenLabs "Ram – Clear", eleven_v4, Starter plan. v2 used 757 characters (about 757 credits), on top of 483 for v1. Pauses longer than 0.3 s were shortened; short holds are kept after each headline, after "फोन बन्द छ", after "अब कहाँ उजुरी गर्ने?", after "अब कानुन के भन्छ?" and between the law sentences, so the law part breathes.
- Mastering after `npm run render:reel -- foreign-job-fraud`: render the mix with `npx remotion render ForeignJobFraudReel mix.wav --codec=wav`, apply `volume=3.2dB,alimiter=limit=0.78:attack=2:release=80:level=disabled` (at 192 kHz), then put it back on the video with `-c:v copy -c:a aac -b:a 192k -movflags +faststart`.
- Music: a low instrumental bed made from scratch for this reel (`remotion/scripts/make-bed.py`, no samples), ducked under the voice. Sound effects are synthesised too (`remotion/scripts/make-sfx.sh`).

## What changed from v1

- The opening now uses the three Nepali reports you sent (सिएन नेपाल, नागरिक, अनलाइनखबर). Each is a fast cut, the voice reads a short form of the headline, a gold line runs under each word as it is spoken, and your highlight phrase gets the marker.
- Then "आजकल यस्ता घटनामा धेरै नेपाली ठगिइरहेका छन्।": the three reports fan out and the Department's caseload counts up (३५,०००+, from the same Onlinekhabar report).
- Then your hook, word for word, on the sample chat and the switched-off phone; "अब कहाँ उजुरी गर्ने?" on its own.
- "यस्तो तपाईंलाई भएको छ भने, पहिले प्रमाण जोगाउनुहोस्।" → evidence cards → the real DoFE portal.
- "अब कानुन के भन्छ?" → the real HelloWokil Niti AI search → Section 43, one point at a time: amount + 50% (with a worked example), then prison and fine, then half if no one was sent abroad (½ stamp).

## Caption (draft)

विदेशमा जागिर पक्का छ भनेर पैसा पठाउनुभयो, अहिले एजेन्टको फोन बन्द छ?
१. बैंकको रसिद, च्याट र जागिरको विज्ञापन सुरक्षित राख्नुहोस्।
२. ती प्रमाणसहित वैदेशिक रोजगार विभागमा उजुरी दिनुहोस्। अनलाइन: ujuri.dofe.gov.np
जिल्लाको प्रमुख जिल्ला अधिकारीसमक्ष पनि उजुरी दिन सकिन्छ (दफा २१क)।
झूटो आश्वासन दिएर पैसा लिएको कसूरमा वैदेशिक रोजगार ऐन, २०६४ को दफा ४३ लागू भए लिएको रकम र त्यसको ५० प्रतिशत हर्जाना भराउने व्यवस्था छ। ३ देखि ७ वर्षसम्म कैद र ३ देखि ५ लाख रुपैयाँसम्म जरिवाना हुन सक्छ। विदेश पठाउन नसकेको अवस्थामा सजाय आधा हुन्छ।
विदेश जाने तयारीमा भएको कसैलाई यो भिडियो पठाइदिनुहोस्।
यो सामान्य कानुनी जानकारी हो, कानुनी सल्लाह होइन।

## Hashtags (draft)

#वैदेशिकरोजगार #कानुनीचेतना #उजुरी #ठगी #HelloWokil #NepalLaw #ForeignEmployment #LegalAwareness

## Sources

| On screen / in the voice | Official text or report | Source |
| --- | --- | --- |
| वैदेशिक रोजगार विभागमा उजुरी; अनलाइनबाट पनि दर्ता | २१क.(१) यस ऐन बमोजिम उजुरी गर्न सकिने विषयमा हुलाक वा विद्युतीय माध्यमबाट समेत उजुरी गर्न सकिनेछ र त्यसरी प्राप्त भएको उजुरी विभाग वा कार्यालयले दर्ता गरी कारबाही गर्नु पर्नेछ । | Act, s.21क(1); portal https://ujuri.dofe.gov.np/ (वैदेशिक रोजगार विभाग · उजुरी तथा मुद्दा व्यवस्थापन प्रणाली, captured 2026-12-03) |
| दफा ४३ लागू भए: लिएको रकम + ५०% हर्जाना | … झुट्टो आश्वासन दिई वा प्रलोभन देखाई … कुनै रकम लिएमा … त्यसरी लिएको रकम र सोको पचास प्रतिशतले हुने रकम हर्जाना बापत असूल गरी … | Act, s.43 |
| उदाहरण: रु. ४ लाख लिएको भए → ४ लाख + २ लाख हर्जाना | My own worked example of "रकम र सोको पचास प्रतिशत" (an illustration, not from a case). | Act, s.43 |
| कैद र जरिवाना (३–७ वर्ष कैद · रु. ३–५ लाख जरिवाना) | … तीन लाख रुपैयाँदेखि पाँच लाख रुपैयाँसम्म जरिबाना र तीन वर्षदेखि सात वर्षसम्म कैद हुनेछ । | Act, s.43 |
| विदेश पठाउनै नसकेमा सजाय आधा | विदेश पठाइ नसकेको भए सो सजायको आधा सजाय हुनेछ । | Act, s.43 |
| ३५,०००+ ठगीका मुद्दा विभागमा अनुसन्धानमा · हरेक वर्ष करिब ५,००० नयाँ उजुरी | "वैदेशिक रोजगार विभागमा मात्रै अहिले ३५ हजारभन्दा बढी ठगीसम्बन्धी मुद्दा अनुसन्धान क्रममा छन् । हरेक वर्ष करिब ५ हजार हाराहारी नयाँ उजुरी पर्ने गरेको छ ।" | अनलाइनखबर, २०८३ मंसिर ११ (the third headline below) |
| (caption only) CDO | २१क.(२) यस ऐन बमोजिम विभाग समक्ष उजुरी गर्न सकिने विषयमा सम्बन्धित जिल्लास्थित प्रमुख जिल्ला अधिकारी समक्ष समेत उजुरी दिन सकिनेछ । | Act, s.21क(2) |

- Act: वैदेशिक रोजगार ऐन, २०६४, Foreign Employment Board compilation, PDF page 23: https://feb.gov.np/extra_upload/5dbaa3ee9e294_Foreign%20Employment%20%20Act%20and%20Rules%2C%202076.pdf
- The same Section 43 text in HelloWokil (`app.hellowokil.com/laws/25d7f179-32e1-59aa-8211-4c9b8e4db5ea#s-४३`, "प्रचलित पाठ · स्रोत: नेपाल कानून आयोग · अन्तिम जाँच २०८३/०८/१०"), reached from the real Niti AI answer to the question.
- Checked for changes: the two 2081 ordinances on lawcommission.gov.np (content 13505 and 13506) do not amend this Act. Everything on screen is current law, not a proposed change or a court interpretation.
- Section 60: the one-year complaint limit does not apply to offences under Sections 43–47.
- Headlines (about the first 8.5 s), real pages captured 2026-12-03, read aloud in short form:
  1. सिएन नेपाल, बिहीबार, मंसिर १०, २०८३, "वैदेशिक रोजगारीमा ठगी गर्ने चार पक्राउ": https://www.canadanepal.com/detail/280831 (marker: "चार पक्राउ")
  2. नागरिक, १० मंसिर २०८३, "बैंक खाता रोक्का गर्ने चेतावनीपछि वैदेशिक रोजगार ठगीका ४७ आरोपित विभागको सम्पर्कमा": https://nagariknews.nagariknetwork.com/social-affairs/47-foreign-employment-fraud-suspects-contact-department-after-warning-of-bank-account-freeze-48-81.html (marker: "४७ आरोपित विभागको सम्पर्कमा")
  3. अनलाइनखबर, २०८३ मंसिर ११, "वैदेशिक रोजगारी ठगी रोक्न किन चाहियो विशेष कार्यदल ?": https://www.onlinekhabar.com/2026/11/2066568/why-was-a-special-task-force-needed-to-stop-foreign-employment-fraud (marker: "किन चाहियो विशेष कार्यदल ?")
  - On screen: "समाचार शीर्षक · पक्राउ वा आरोप भनेको दोष ठहर होइन".

## Notes and fallbacks

- The voice reads short forms of the headlines: "वैदेशिक रोजगारीमा ठगी गर्ने चार पक्राउ।", "ठगीका सैंतालीस आरोपित विभागको सम्पर्कमा।", "ठगी रोक्न किन चाहियो विशेष कार्यदल?". Only the spoken words get the gold reading line.
- Your table said "चार जना पक्राउ" for cut 1; the headline itself says "चार पक्राउ", so the marker is on those two real words.
- Nagarik's photo did not load in the capture, so its header shows the page's grey backdrop. The marker there is a gold frame instead of yellow fill, so the words stay readable.
- The sample chat and call are fictional and labelled "नमुना च्याट · काल्पनिक" on screen. No real name, number or account.
- Niti AI: one real question (1 Niti AI credit, from v1). The account holder's name in the greeting is cropped out. Row 2 of the answer's table showed "[.........., AI ले अर्को भाषामा लेखेको वाक्य हटाइयो; यहाँ आफैं लेख्नुहोस्]", a HelloWokil glitch worth reporting; it is kept out of the footage.
- If the agent was a licensed recruiting agency (इजाजतपत्रवाला), Section 44 may apply instead of 43 (amount + 50%, fine and prison, licence cancelled; no "half if not sent" clause). The voice keeps "दफा ४३ लागू भए" for this reason.

## Points to check before publishing

- Listen for "सैंतालीस", "त्रिचालीस", "पचास प्रतिशत", "ठगिइरहेका" and "वैदेशिक रोजगार विभाग". I cannot listen to the audio, so the pronunciation and the final sync need your ear.
- The "उदाहरण: रु. ४ लाख …" chip is my own illustration of the 50% rule. Keep it or drop it.
- Approve the caption's extra line about the CDO (दफा २१क(२)); it is not in the spoken script.
