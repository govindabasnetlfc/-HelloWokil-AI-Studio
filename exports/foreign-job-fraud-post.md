# विदेशमा जागिरको नाममा पैसा लिएर एजेन्ट सम्पर्कविहीन: review draft

- Video: `exports/foreign-job-fraud-reel.mp4` (1080×1920, 30 fps, H.264 + AAC)
- Cover: `exports/foreign-job-fraud-cover.png`
- Composition: `remotion/src/reels/foreign-job-fraud/ForeignJobFraudReel.tsx` (Remotion id `ForeignJobFraudReel`; scenes in the same folder, timing in `layout.ts`, script and sources in `narration.json`)
- Voiceover: `remotion/public/narration/foreign-job-fraud/audio.mp3` (34.4 s). Word timestamps: `alignment.json`.
- Script: the owner's locked script, word for word. Only the spoken numbers are written out for the voice (दफा त्रिचालीस, पचास प्रतिशत); captions show ४३ and ५०.
- Voice: ElevenLabs "Ram – Clear", eleven_v4, Starter plan, 483 characters (about 483 credits). Pauses longer than 0.3 s were shortened; a 0.58 s silence is kept before "अब कहाँ जाने?".
- Final mix: −14.3 LUFS, true peak −2.0 dBTP (no clipping). Mastering after `npm run render:reel -- foreign-job-fraud`: render the mix with `npx remotion render ForeignJobFraudReel mix.wav --codec=wav`, apply `volume=3.2dB,alimiter=limit=0.78:attack=2:release=80:level=disabled` (at 192 kHz), then put it back on the video with `-c:v copy -c:a aac -b:a 192k -movflags +faststart`.
- Music: a low instrumental bed made from scratch for this reel (`remotion/scripts/make-bed.py`, no samples), ducked about 6 dB while the voice speaks. Sound effects are synthesised too (`remotion/scripts/make-sfx.sh`).

## Caption (draft)

विदेशमा जागिर मिलाइदिन्छु भनेर पैसा लियो, अनि फोन उठ्दैन?
१. बैंकको रसिद, च्याट र जागिरको विज्ञापन सुरक्षित राख्नुहोस्।
२. ती प्रमाणसहित वैदेशिक रोजगार विभागमा उजुरी दिनुहोस्। अनलाइन: ujuri.dofe.gov.np
जिल्लाको प्रमुख जिल्ला अधिकारीसमक्ष पनि उजुरी दिन सकिन्छ (दफा २१क)।
झूटो आश्वासन दिएर पैसा लिएको कसूरमा वैदेशिक रोजगार ऐन, २०६४ को दफा ४३ लागू भए लिएको रकम र त्यसको ५० प्रतिशत हर्जाना भराउने व्यवस्था छ। ३ देखि ७ वर्षसम्म कैद र ३ देखि ५ लाख रुपैयाँसम्म जरिवाना हुन सक्छ। विदेश पठाउन नसकेको अवस्थामा सजाय आधा हुन्छ।
विदेश जाने तयारीमा भएकालाई पठाउनुहोस्।
यो सामान्य कानुनी जानकारी हो, कानुनी सल्लाह होइन।

## Hashtags (draft)

#वैदेशिकरोजगार #कानुनीचेतना #उजुरी #ठगी #HelloWokil #NepalLaw #ForeignEmployment #LegalAwareness

## Sources

| On screen / in the voice | Official text | Source |
| --- | --- | --- |
| वैदेशिक रोजगार विभागमा उजुरी; अनलाइनबाट पनि दर्ता | २१क.(१) यस ऐन बमोजिम उजुरी गर्न सकिने विषयमा हुलाक वा विद्युतीय माध्यमबाट समेत उजुरी गर्न सकिनेछ र त्यसरी प्राप्त भएको उजुरी विभाग वा कार्यालयले दर्ता गरी कारबाही गर्नु पर्नेछ । | Act, s.21क(1); portal https://ujuri.dofe.gov.np/ (वैदेशिक रोजगार विभाग · उजुरी तथा मुद्दा व्यवस्थापन प्रणाली, captured 2026-12-03) |
| दफा ४३ लागू भए: लिएको रकम + ५०% हर्जाना | … झुट्टो आश्वासन दिई वा प्रलोभन देखाई … कुनै रकम लिएमा … त्यसरी लिएको रकम र सोको पचास प्रतिशतले हुने रकम हर्जाना बापत असूल गरी … | Act, s.43 |
| कैद र जरिवाना (३–७ वर्ष कैद · रु. ३–५ लाख जरिवाना) | … तीन लाख रुपैयाँदेखि पाँच लाख रुपैयाँसम्म जरिबाना र तीन वर्षदेखि सात वर्षसम्म कैद हुनेछ । | Act, s.43 |
| विदेश पठाउन नसकेमा सजाय आधा | विदेश पठाइ नसकेको भए सो सजायको आधा सजाय हुनेछ । | Act, s.43 |
| (caption only) CDO | २१क.(२) यस ऐन बमोजिम विभाग समक्ष उजुरी गर्न सकिने विषयमा सम्बन्धित जिल्लास्थित प्रमुख जिल्ला अधिकारी समक्ष समेत उजुरी दिन सकिनेछ । | Act, s.21क(2) |

- Act: वैदेशिक रोजगार ऐन, २०६४, Foreign Employment Board compilation, PDF page 23: https://feb.gov.np/extra_upload/5dbaa3ee9e294_Foreign%20Employment%20%20Act%20and%20Rules%2C%202076.pdf
- The same Section 43 text in HelloWokil (`app.hellowokil.com/laws/25d7f179-32e1-59aa-8211-4c9b8e4db5ea#s-४३`, "प्रचलित पाठ · स्रोत: नेपाल कानून आयोग · अन्तिम जाँच २०८३/०८/१०"), reached from the real Niti AI answer to the brief's exact question.
- Checked for changes: the two 2081 ordinances on lawcommission.gov.np (content 13505 and 13506) do not amend this Act. Everything on screen is current law, not a proposed change or a court interpretation.
- Section 60: the one-year complaint limit does not apply to offences under Sections 43–47.
- Headlines (frames 0–71), real pages captured 2026-12-03:
  - Khabarhub, 26 November 2026, "Four arrested for defrauding people with false foreign employment promises": https://english.khabarhub.com/2026/26/577155/ (arrest)
  - Ratopati, November 26, 2026, "47 Accused in Foreign Employment Fraud Appear Before Department After Bank Accounts Threatened": https://english.ratopati.com/story/88425/47-accused-in-contact-with-department-after-threat-to-freeze-bank-accounts (accused)
  - Onlinekhabar, November 28, 2026, "Government prepares special task force to curb foreign employment fraud": https://english.onlinekhabar.com/govt-special-task-force-foreign-employment-fraud.html (policy)
  - On screen: "समाचार शीर्षक · पक्राउ वा आरोप भनेको दोष ठहर होइन".

## Notes and fallbacks

- The sample chat and call are fictional and labelled "नमुना च्याट · काल्पनिक" on screen. No real name, number or account.
- No cleared news video was available, so the opening uses the three real headline pages as hard cuts.
- Ratopati's article image did not load in the capture, so its card shows the masthead, headline and date without the photo.
- The Onlinekhabar header also shows the site's own date for today (Thursday, December 3, 2026); the article date, Saturday, November 28, 2026, is on the same card.
- Niti AI: one real question (1 Niti AI credit). The account holder's name in the greeting is cropped out. Further down, row 2 of the answer's table showed "[.........., AI ले अर्को भाषामा लेखेको वाक्य हटाइयो; यहाँ आफैं लेख्नुहोस्]" — a HelloWokil glitch worth reporting; it is kept out of the footage. Niti AI also cited निर्णय नं. १०६९०, which the reel does not use.
- If the agent was a licensed recruiting agency (इजाजतपत्रवाला), Section 44 may apply instead of 43 (amount + 50%, fine and prison, licence cancelled; no "half if not sent" clause). The voice keeps "दफा ४३ लागू भए" for this reason.

## Points to check before publishing

- Listen for "दफा त्रिचालीस", "वैदेशिक रोजगार विभाग" and "पचास प्रतिशत". I cannot listen to the audio, so the pronunciation and the final sync need your ear.
- Approve the caption's extra line about the CDO (दफा २१क(२)); it is not in the spoken script.
