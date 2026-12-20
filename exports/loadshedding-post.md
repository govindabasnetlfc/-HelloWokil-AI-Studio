# HelloWokil loadshedding reel: notes, sources, credits, flags, caption, QC

Review draft v1, 20 Dec 2026 (पुस ५, २०८३). **Do not publish until approved.**

## Files

| What | Path |
| --- | --- |
| Final video (1080×1920, 30 fps, H.264, AAC) | `exports/HelloWokil-Loadshedding-Final.mp4` |
| Thumbnail | `exports/HelloWokil-Loadshedding-thumbnail.png` |
| Voiceover only | `exports/HelloWokil-Loadshedding-voiceover.mp3` |
| Subtitles | `exports/HelloWokil-Loadshedding-Final.srt` |
| Editable project | `remotion/src/reels/loadshedding/` (composition `LoadsheddingReel`, cover `LSThumb`) |
| Narration takes and words | `remotion/public/narration/loadshedding/` (`take-a` raw, `take-final` with long pauses shortened) |
| Captures (news, notice) | `remotion/public/reels/loadshedding/captures/` |
| Footage and stills | `remotion/public/footage/loadshedding/` + reused logged clips in `footage/silicon-valley/`, `footage/emergency-response/` |
| Music bed and SFX (synthesized here) | `remotion/scripts/loadshedding/sound.py` → `public/reels/loadshedding/audio/bed.wav`, `public/sfx/loadshedding/` |
| Research and source log | `exports/loadshedding-sources.md` |
| Footage licence log | `exports/loadshedding-footage-log.md` |

## Voice

- The locked script, word for word (`script-locked.txt`). No Electricity Act / Section 27 / 24-hour notice content.
- ElevenLabs voice Viraj (eleven_v4), speed 1.05, stability 0.5, style 0.15, seed 777. One take, about 1,867 credits. Long pauses shortened at real silences; nothing sped up.
- Speech-to-text heard "बनाउँला" as "बनाऔँला", "बत्ती गए किन गयो" as "बत्ती गयो, किन गयो" and "त्यत्रा" as "त्यत्रो". Please listen to these three.

## Scene list (what is real, what is illustration)

| # | Time | Picture | Real or illustrative |
| --- | --- | --- | --- |
| S01 | 0–2.7 s | Kathmandu valley at night (Swayambhu, Dharahara, Boudha, Pashupati, Durbar pagodas); three neighbourhoods go dark; "फेरि / LOADSHEDDING / सुरु भयो त?" | Illustration |
| S02 | 2.7–10.2 s | Kitchen, study, office worker coming home; all three lose power on "झ्याप्प" | Illustration |
| S03 | 10.2–13.9 s | 7-day calendar, a bulb off each evening | Illustration, labelled "प्रस्तोताको आफ्नै टोलको अनुभव · राष्ट्रिय तथ्यांक होइन" |
| S04 | 13.9–19.2 s | Cold → heater → many homes → demand; the real Bizmandu report, "६९३ मेगावाट" marked | Flowchart labelled "भनिएको कारण" + real capture |
| S05 | 19.2–28.8 s | Citizen vs NEA control room, years २०७९–२०८३ पुस, "जाडो त हरेक वर्ष आउँछ नि!" | Illustration, labelled "प्रतीकात्मक दृश्य" |
| S06 | 28.8–35.1 s | The real NEA Ratnapark notice (row 1: बिहान १०:०० – बेलुका ४:००); dusk; the real Bizmandu headline "…काठमाडौंमा भइरहेछ अघोषित 'लोडसेडिङ'"; phone with no update and a call that rings out | Real captures + illustrative phone ("प्रतीकात्मक दृश्य") |
| S07 | 35.1–43.0 s | "बिल उठाउने System छ।" vs "जानकारी दिने System खै?" | Illustration ("प्रतीकात्मक बिल", no amounts) |
| S08 | 43.0–52.3 s | The minister at his ministry's review meeting (Kantipur photo); Kantipur headline and paragraph ("लक्ष्य प्राप्ति शून्य प्रतिशत", "१० वटै सूचकमा लक्ष्य हासिल गर्न सकेको छैन") marked; the PMO table "शून्य" circled; big red ०; the zero falls to the floor of a score gauge | Real captures + illustration |
| S09 | 52.3–59.0 s | Home heater and the strained meter vs stock server racks; the real Bizmandu headline (LOA only, no agreement), labelled "प्रस्तावित" | Illustration + Pexels stock (labelled) + real capture |
| S10 | 59.0–61.6 s | Singha Durbar (2014 photo), "प्रधानमन्त्रीज्यू, / एउटा Genuine Suggestion छ।" | Wikimedia photo (credited) |
| S11 | 61.6–67.1 s | Kathmandu aerial at sunset, "#१" dream badge, then grey: "ठूला सपना छन्। / तर Basic सुविधा खै?" | Pexels stock (labelled) |
| S12 | 67.1–73.8 s | The three homes lit again; the proposed SMS and process | Illustration, labelled "प्रस्तावित SMS नमुना" and "प्रस्तावित प्रक्रिया" |
| S13 | 73.8–78.1 s | Bhotekoshi flood victims' tent (Onlinekhabar photo, credit NAN, cropped clear of the interview portraits); Kantipur's NDRRMA figures marked; "यो जाडोमा / एउटा न्यानो छानो।" | Real captures; the background is the Kantipur holding-centre photo, heavily blurred |
| S14 | 78.1–84.6 s | Kathmandu evening market lane, then rooftops; "जनताको कुरा सुनिदिनुस्।", "देशमा अभिभावक छ भन्ने / महसुस गराइदिनुस्।" | Pexels stock (labelled); the three speech bubbles are labelled "जनताको आवाज · प्रतीकात्मक" |
| S15 | 84.6–89.6 s | A stage with a silhouette at a podium; "भाषण। सपना। STUNT"; a wall of screens | Illustration, labelled "कुनै व्यक्ति विशेष होइन" |
| S15b | 89.6–94.8 s | 2013 voter queue, a ballot dropping into a box, "आशा", "महसुस" | Wikimedia photo (credited) + illustration |
| S16 | 94.8–104.1 s | The dark valley comes back cluster by cluster; pull back; "महसुस" in warm yellow; hold | Illustration |
| CTA | 104.1–107.6 s | Logo, नजिर खोज · Legal Research · Legal Drafting · Case Management, 14 Days Free Trial · Book a Free Demo · hellowokil.com | No voice |

## Sources shown on screen (all verified; details in `loadshedding-sources.md`)

1. Bizmandu, 17 Dec 2026 (२०८३ पुष २): Valley demand reached 693 MW on Wednesday evening, a new record. https://bizmandu.com/content/20261217185135.html
2. NEA Ratnapark distribution centre notice, power cuts पुस ४–१२, २०८३ (row 1: टेकु/क्षेत्रपाटी, बिहान १०:०० – बेलुका ४:००, ६ घन्टा), as published by Ratopati. https://www.ratopati.com/story/612736/electricity-service-to-be-disrupted-in-these-areas-of-kathmandu-with-table
3. Bizmandu, 20 Dec 2026 (२०८३ पुष ५), "लापरवाह विद्युत् प्राधिकरण, उस्तै ऊर्जा मन्त्रालय : काठमाडौंमा भइरहेछ अघोषित 'लोडसेडिङ'". https://bizmandu.com/content/20261220122329.html
4. Kantipur, 15 Dec 2026 (मंसिर २९, २०८३, सुरज कुँवर), "सरकारी कामको मूल्यांकनमा प्रधानमन्त्री कार्यालय नै पछाडि": the energy ministry's target achievement "शून्य प्रतिशत"; it met none of its 10 indicators (PMO report, progress to the end of Kartik). Table graphic source: प्रधानमन्त्री तथा मन्त्रिपरिषद्को कार्यालय. https://ekantipur.com/business/2026/12/15/prime-ministers-office-lags-behind-in-evaluation-of-government-work-49-25.html
5. Kantipur, 15 Dec 2026: minister's review-meeting photo (no credit on the page; handout file name). https://ekantipur.com/business/2026/12/15/energy-minister-shrestha-instructs-to-relieve-employees-who-are-unable-to-work-from-their-responsibilities-26-20.html
6. Bizmandu, 11 Dec 2026 (मंसिर २५): "२.५ अर्ब डलरको ग्रिन डेटा सेन्टर बनाउनेबारे 'एलओए' मात्रै, भएको छैन समझदारी". https://bizmandu.com/content/20261211093211.html (Onlinekhabar, 17 Dec, also says the project is "परिकल्पनाकै तहमा".)
7. Kantipur, 15 Dec 2026, Bhotekoshi Q&A: NDRRMA says about 460 families, 1,828 people in 16 holding centres in Kathmandu, Nuwakot, Dhading and Rasuwa. https://ekantipur.com/news/2026/12/15/what-is-the-situation-of-the-bhotekoshi-flood-victims-what-is-the-government-doing-understand-in-5-qa-40-55.html
8. Onlinekhabar, 16 Dec 2026 (पुष १): shelter report; photo "Photo Credit : NAN". https://www.onlinekhabar.com/2026/12/2078177/situation-of-bhotekoshi-rasuwa-flood-victims-safe-houses-or-alternative-shelters

## Stock and photo credits

- Pexels (Pexels Licence, no credit required): server racks (MrColo), Kathmandu sunset aerial (Bhupal Das Shrestha), Kathmandu evening market lane (vertical), Kathmandu rooftops aerial. Logged in `loadshedding-footage-log.md`, `silicon-valley-footage-log.md` and `emergency-response-footage-log.md`.
- Wikimedia Commons, credited on screen: Singha Durbar PM office facade, 2014 (Krish Dulal, CC BY-SA 3.0); 2013 CA election voter queue, Kabhrepalanchok (Krish Dulal, CC BY-SA 3.0).
- Music and most SFX are synthesized for this reel. Reused SFX: the studio set (`sfx/`) and the Mixkit set logged for the Safe Nepal reel (city night ambience, crowd murmur, paper, whoosh, impact, notification).

## Flags (please decide)

1. **Length 107.6 s** (voice 102.6 s + 1.5 s hold + 3.5 s CTA): above your 80–95 s target. The locked script at Viraj speed 1.05 runs 102.6 s, and nothing was sped up. To shorten, we could re-voice at a faster speed or trim lines; tell me if you want that.
2. **News photos and captures:** no permission has been granted by Kantipur, Bizmandu, Ratopati or Onlinekhabar. They are shown as cited news evidence with on-screen credits. The minister photo and the NAN tent photo are shown large; ask the publishers if you want to be safe.
3. **In-Depth Story clip:** not used, as you decided. S13 uses the Onlinekhabar tent photo (credit NAN) and Kantipur's figures.
4. **Minister photo:** Kantipur's photo of the minister (centre) at his ministry's first-quarter review meeting (15 Dec). It is not his response to the zero score. The minister's reachable reply (RSS, 18 Dec) is not about the score and is not shown. The quote "आंशिक प्रगति" was not found anywhere reachable and is not used.
5. **Heater line:** Bizmandu blames the cold and heating appliances generally; the flowchart is labelled "भनिएको कारण" and does not say heaters cause every outage.
6. **Data centre:** only a Letter of Acceptance; labelled "प्रस्तावित · LOA मात्र".
7. **The narrator's own neighbourhood** (S03) is labelled as personal experience, not national data.
8. **"न फोन उठ्छ"** is the narrator's claim. Supporting reporting: Bizmandu (20 Dec) quotes an NEA employee: "अहिले नो लाइटमा रेस्पोन्स हुँदैन" (not shown on screen). The phone scene calls a generic "वितरण केन्द्र", not the 1150 hotline.
9. **CC BY-SA photos** (Singha Durbar, voters): credited on screen. ShareAlike may apply to a cropped and graded use. The 2014 Singha Durbar photo predates the 2025 fire.
10. **CTA:** "14 Days Free Trial" is from your brief. The trial length is still an open question in other reels.
11. **The election photo** (2013) shows ordinary voters from a distance; no politicians.
12. Pronunciation: "बनाउँला", "बत्ती गए", "त्यत्रा" (see Voice).

## Caption (short, no recap, no emoji)

Recommended (A):

बिल समयमै आउँछ।
अचानक जाने बत्तीको खबर चाहिँ आउँदैन।

तपाईंको टोलमा आज कति बजे झ्याप्प भयो? Comment मा लेख्नुस्।

#लोडसेडिङ #काठमाडौं #HelloWokil

Alternatives for the first two lines:
- B: जाडो हरेक वर्ष आउँछ। / तयारी चाहिँ कहिले आउँछ?
- C: बत्ती गए पनि / बिल चाहिँ कहिल्यै गएन।

## QC (final file, 20 Dec 2026)

| Check | Result |
| --- | --- |
| Format | 1080×1920, 30 fps, H.264 High, yuv420p, AAC 48 kHz stereo, `+faststart`, 107.63 s, 51 MB (`upload-encode.sh` run) |
| Loudness | −13.8 LUFS integrated, true peak −1.5 dBTP, LRA 2.7 LU |
| Black frames (≥0.4 s) | none |
| Frozen frames (≥2.5 s) | none |
| Voice | the full approved take, not sped up; visuals and captions placed on its word timestamps |
| Captions | Mukta, max 38 characters per page, kept clear of the scene content; SRT matches |
| Logo | outline logo top right from the first frame to the CTA; no box |
| Real vs illustrative | every illustration, stock clip and proposal labelled on screen |
| Sources on screen | every news capture and photo has its outlet and date or credit |
| Hook | the valley goes dark three times within 2.7 s, then "फेरि LOADSHEDDING सुरु भयो त?" |
| No repeated clips | each clip and photo appears once |
| No meme sounds | synthesized bed, switch-offs, buzz, notification, paper, impacts |
| Ending | the valley comes back cluster by cluster, "महसुस" held, then the 3.5 s CTA |
| Frame check | contact sheets at every 1.5 s. Fixed after the first render: the S04 news card touched the captions; S07 and S09 had half the screen empty for about 4 s (the top panel now starts centred and moves up when the second appears); "महसुसगर्न" spacing on the vote line; the server-rack clip was too dark |
| Phone readability | headline crops at 46–60 px text size or larger at 1080 width; the SMS text 33–42 px |
| Not checked by ear | I cannot listen to Nepali audio; pronunciation flags above come from speech-to-text |
