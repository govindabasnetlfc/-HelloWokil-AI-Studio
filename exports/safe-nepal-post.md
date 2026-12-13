# HelloWokil "सुरक्षित नेपाल कहिले?" reel: notes, sources, flags, caption (draft v2, 13 Dec 2026)

Status: **review draft v2** (owner's feedback on v1: everything fine except the narrator's opening shout; open on the real protest chant from the owner's clip, the narrator should not say it, enhance the clip, blur the victim's image). The owner's condensed script (approved, `remotion/public/narration/safe-nepal/script-short-v1.txt`) is used word for word, in one Viraj take. Rendered to `exports/HelloWokil-Safe-Nepal-Final.mp4`. **Waiting for the owner's review; don't publish.**

## Files

| What | Where |
| --- | --- |
| Video (1080×1920, 30 fps, H.264, AAC) | `exports/HelloWokil-Safe-Nepal-Final.mp4` |
| Thumbnail | `exports/HelloWokil-Safe-Nepal-thumbnail.png` (composition `SNThumb`) |
| Voiceover | `exports/HelloWokil-Safe-Nepal-voiceover.mp3` (the take from "हरेकपटक", as heard in the reel; source `remotion/public/narration/safe-nepal/take-final/audio.wav`) |
| Subtitles | `exports/HelloWokil-Safe-Nepal-Final.srt` (69 entries, on the real word times) |
| Remotion project | `remotion/src/reels/safe-nepal/` (composition `SafeNepalReel`) |
| Footage and sound log | `exports/safe-nepal-footage-log.md` |
| Music bed | `remotion/scripts/safe-nepal/music-bed.py` → `remotion/public/reels/safe-nepal/audio/bed.wav` (synthesized here, no licence needed) |

## Voice

- **Viraj - Energetic, Clear Narrator** (ElevenLabs, eleven_v4, Nepali). Not Ram – Clear, as the brief asked.
- One take, no speed change, no silences cut. v2.2 (owner's request): the endings "…background check अनिवार्य गर।" and "…डर पैदा गर।" now say "गर्नुपर्‍यो।": the tail of each sentence ("school र hostel मा…" and "अपराध गरेपछि…") re-voiced by Viraj with the same settings and spliced in at real pauses (`public/narration/safe-nepal/fix-garnuparyo/`, `remotion/scripts/safe-nepal/splice-garnuparyo.py`); STT confirms both. The voice is 0.76 s longer, so the logo card is now 1.43 s and starts right after the last sound. v2: the narrator's own "बलात्कारीलाई फाँसी देऊ!" is left out (the take starts just before "हरेकपटक", 1.95 s in) and the take is placed 1.0 s later, so Viraj comes in on the chant's last "फाँसी दे". To stay under 120 s the logo card is now 1.6 s (was 2.4 s).
- Tags: [loud, urgent] on the opening "बलात्कारीलाई फाँसी देऊ!", controlled anger through the middle, slower and emotional on the last paragraph.
- Pronunciation to check by ear: "नहिँड" (~48 s), "बनाऔँ न" (~106.8 s), "जन्मकैद", "मृत्युदण्ड". A fix means a new full take (never splice).

## Scenes (on the real word times)

| # | Time (approx.) | What is on screen |
| --- | --- | --- |
| 01 | 0–9 s | The owner's protest clip with its own sound: "…बलात्कारीलाई" and the crowd's "फाँसी दे! फाँसी दे!" (two chant cycles, 0–6.6 s; the later political chants left out), with "बलात्कारीलाई / फाँसी / दे!" slammed on the crowd's beats over the blurred banner; label "फाइल भिडियो · न्याय माग्दै भएको प्रदर्शन · पीडितको तस्बिर र नाम धमिलो पारिएको". Viraj comes in at 3.1 s ("हरेकपटक यही आवाज उठ्छ।") over the chant, ducked. Then "फाँसी" struck at "नमिल्ने", empty jail bars, a 3D "?" and "डर कसरी पैदा गर्ने?" |
| 02 | 8–19 s | Candles and "आकृति शाहको घटनापछि"; the real Ministry notice pages, highlighted: ID, minors and parents, written consent of two adults, a clean signature; chips ID / अभिभावकलाई फोन / लिखित सहमति; "राम्रो initiative" |
| 03 | 19–27 s | "तर सरकार,"; a typed fictional message "भेट्न आइनस् भने भिडियो हालिदिन्छु।" labelled **काल्पनिक उदाहरण**; hotel corridor and reception (hands only); a shaky signature on the real notice; "Signature छ ✓ / तर स्वतन्त्र सहमति छ?", "कोठामा बस्ने सहमति ≠ यौन सहमति", दफा २१९ स्पष्टीकरण (क) |
| 04 | 27–37 s | Real HelloWokil app captures: दफा २१९ (search, explanation lines marked, "सात वर्षदेखि दश वर्षसम्म", "भए जन्म कैद"), दफा ४१(च), the comparison card "सजायको तुलना" with its qualifier, धारा १६ |
| 05 | 37–46 s | Dotted globe turning to Nepal, year counter to १९९८, the Second Optional Protocol card |
| 06 | 46–48 s | Dawn turn: "त्यसो भए अपराध कसरी घटाउने?" |
| 07 | 48–58 s | Family split screen (mother–daughter, father–son), the two "rules" bubbles, the typed bubble and "उसको निर्णयको सम्मान गर। NO भनेको NO हो।" |
| 08 | 58–67 s | Chalk algebra footage, a chalkboard "(a+b)²", REJECTION / CONSENT / RESPECT, "कसले सिकायो?" |
| 09 | 67–80 s | US map → Kentucky, 26 school dots, bars 100 vs 79 "२१% कम" (illustrative scale); Nepal map, Gandaki gold, Nawalpur pin, bars 100 vs 73 "२७% कमी" |
| 10 | 80–96 s | "नेपालका लागि प्रस्तावित उपाय": five panels (school education, fast-track lane, database with blurred **काल्पनिक नमुना** rows and "अनिवार्य", counselling, court-ordered monitoring "उच्च जोखिमका अपराधीमा मात्र") |
| 11 | 96–102 s | पैसा, / POWER / POLITICAL CONNECTION over cash, car, cuffs and gavel; "कानुनभन्दा माथि कोही छैन।" |
| 12 | 102–117 s | Kathmandu by day, "विकसित" struck → "सुरक्षित नेपाल।"; night road, clock at 12, lamps; a woman walking at night, seen from behind (labelled "प्रतीकात्मक दृश्य"), with "नडराई हिँड्न सक्नु"; logo end card "कानुन बुझौँ। सचेत बनौँ। Follow @HelloWokil" |

## Sources (each important claim)

| Claim | Status | Source |
| --- | --- | --- |
| Ministry notice after the incident: ID for every guest, parents' confirmation for minors without a guardian, written consent when two adults share a room | **Current directive** (news reports that embed the notice; anusuchi page dated २०८३/८/२६) | Onlinekhabar, 27 Mangsir 2083: https://www.onlinekhabar.com/2026/12/2076047/ ; Ratopati: https://www.ratopati.com/story/611363/ . The notice itself does not name Aakriti Shah; the reel only says "घटनापछि". |
| "डर, त्रास वा करकापमा लिएको मञ्जुरी, मञ्जुरी मानिँदैन" | **Current law** | मुलुकी अपराध संहिता, २०७४, दफा २१९, स्पष्टीकरण (क), as shown in the HelloWokil app |
| बलात्कार: सात वर्षदेखि जन्मकैदसम्म | **Current law** (range) | दफा २१९(३): adult woman 7–10 years (ङ); under 10, disabled or over 70: जन्म कैद (क). Law Commission PDF: https://lawcommission.gov.np/content/13454/criminal-code-2074/ |
| बलात्कार गरेर हत्या: जीवनभर जेल | **Current law** | दफा ४१(च): "जबर्जस्ती करणी गरी ज्यान मारेको" → जीवित रहेसम्म कैद. दफा ४२: ordinary जन्मकैद = 25 years. |
| धारा १६(२): no law for the death penalty | **Current constitution** | "कसैलाई पनि मृत्युदण्डको सजाय दिने गरी कानून बनाइने छैन।" (Nepal Law Commission constitution PDF; HelloWokil app) |
| 1998 international commitment | **Secondary sources only** | Second Optional Protocol to the ICCPR, Nepal accession 4 March 1998 (University of Minnesota Human Rights Library ratification table; CCPR Centre report; UN Nepal page). The UN Treaty Collection page itself could not be read from here. |
| US: 26 schools, 21% lower | **Research finding** (wording: "चौथो वर्षमा") | Coker et al. 2017, Green Dot in 26 Kentucky high schools; sexual violence perpetration rate ratio 0.79 in Year 4. The 26 schools were split between trained and comparison schools (the map shows 13 + 13 as symbols, not real locations). |
| Nepal (Gandaki): partner sexual violence −27% | **Research finding** | Clark et al. 2024, SSM – Population Health 25:101583, https://pmc.ncbi.nlm.nih.gov/articles/PMC10787293/ ; Change Starts at Home, Nawalpur, Gandaki; −27% sexual IPV among women who took part, baseline to midline, relative to controls. |
| Five solutions | **Proposals** (labelled "नेपालका लागि प्रस्तावित उपाय"), not current law | The owner's script |

Bars in scene 09 are an illustrative scale (100 vs 79, 100 vs 73), labelled with the study source.

## Flags for the owner

1. **Pronunciation:** "नहिँड" (~48 s), "बनाऔँ न" (~106.8 s). A fix needs a new full take.
2. **1998 date:** confirmed only by secondary sources.
3. **Stock footage that is not Nepali** (all Pexels, labelled where it sits near accusing lines):
   - hotel corridor and reception (Western, hands only)
   - the woman with the phone (non-South-Asian, label "काल्पनिक उदाहरण")
   - Indian rupee notes, a Bentley with its badge blurred, the gavel and cuffs
   - a US school hallway
   - the woman walking at night (European-looking street)
4. **Children on screen:** the mother–daughter and father–son clips, and the classroom. They appear only on the family and school lines, never near the crime lines.
5. **The opening protest clip** (owner's screen recording) is from the protest for **Garima Chaudhary**, a different case, not Aakriti Shah's. The reel doesn't name either case over it. Her photos on placards, the placards with her name, and the banner (an image of the accused and a drawing of the child) are blurred in every frame (tracked), and a protester near a blurred placard is briefly blurred too (first 0.8 s). The original creator of the clip is unknown: **get permission and add their credit before posting.** The woman walking at night (scene 12) is a Pexels clip of a non-Nepali street, seen from behind, labelled "प्रतीकात्मक दृश्य".
6. **Crowd sound** in the hook was not checked by ear for English words.
7. **Mixkit licence:** re-check https://mixkit.co/license/#sfxFree before publishing.
8. **Aakriti Shah:** named only as "आकृति शाहको घटनापछि"; no photo of her, no accused named, no case footage.

## Short caption (v2.2, owner's request: short, no recap of the script; then "a bit longer", CTA kept)

डर अपराधीलाई हुनुपर्छ, छोरीलाई होइन।

हरेक घटनापछि आक्रोश उठ्छ, केही दिनमा सेलाउँछ, अनि अर्को खबर आउँछ।
सुरक्षा नाराले होइन, घरको शिक्षा, बलियो कानुन र छिटो न्यायले बन्छ।
आज चुप बस्यौँ भने भोलि फेरि यही प्रश्न सोध्नुपर्छ।

सुरक्षित नेपालका लागि तपाईंको एउटा माग के हो? Comment मा लेख्नुस्।

स्रोतहरू pinned comment मा।
#सुरक्षितनेपाल #कानुनबुझौं #HelloWokil

## Caption (draft, for approval)

बलात्कारीलाई फाँसी देऊ! हरेकपटक यही आवाज उठ्छ।
तर फाँसी दिन नमिल्ने नेपालमा अपराधीलाई कानुनको डर कसरी पैदा गर्ने?

होटलमा ID र लिखित सहमति राम्रो सुरुवात हो। तर blackmail गरेर ल्याइएको मान्छेको signature स्वतन्त्र सहमति हो र?

कानुन के भन्छ (मुलुकी अपराध संहिता, २०७४):
• दफा २१९: बलात्कारमा सात वर्षदेखि जन्मकैदसम्म
• दफा ४१(च): बलात्कार गरी हत्यामा जीवित रहेसम्म कैद
• संविधानको धारा १६(२): मृत्युदण्डको कानुन बनाउन पाइँदैन

अपराध रोक्ने बाटो घरबाट सुरु हुन्छ: छोरालाई "NO भनेको NO हो" सिकाऔँ।

तपाईंको विचारमा सरकारले सबैभन्दा पहिला कुन कदम चाल्नुपर्छ? Comment मा लेख्नुस्, र यो भिडियो आफ्नो छोरा/भाइलाई पठाउनुस्।

स्रोत: कानून, न्याय तथा संसदीय मामिला मन्त्रालयको सूचना (समाचारमार्फत), मुलुकी अपराध संहिता २०७४, नेपालको संविधान, Coker et al. 2017, Clark et al. 2024।
सामान्य जानकारी मात्र, कानुनी सल्लाह होइन।

#सुरक्षितनेपाल #NoMeansNo #NepalLaw #HelloWokil

## QC (v2, 13 Dec 2026)

- File: 1080×1920, 30 fps, H.264 High yuv420p (tv range, BT.709, 9:16 via `upload-encode.sh`), AAC 48 kHz 192 kb/s, faststart.
- Duration: **120.0 s** (v2.2; at the 120 s limit); voice ends at 118.5 s, then a 1.43 s logo end card. v2.2 master: −13.8 LUFS, true peak −1.5 dBTP, LRA 2.5, no black or frozen frames; STT of the final file hears "अनिवार्य गर्नुपर्‍यो" and "डर पैदा गर्नुपर्‍यो".
- v2.1: the chant's crackle (clipping in the original recording) repaired and the chant ducked earlier (from 2.7 s); audio re-rendered on the same picture, no clipped samples left in the opening.
- Loudness (v2): **−13.9 LUFS integrated, true peak −1.6 dBTP** (mix gain +6.0 dB, limiter at 0.79, 80 ms fade-in on the chant's first sample), LRA 2.6 LU.
- Black frames: none over 0.4 s. A dark 0.8 s gap at "अनि जतिसुकै" (93.9 s) was filled with the cash footage and a "जतिसुकै…" word, re-rendered for those 41 frames only and laid over the full render.
- Frozen frames: none over 2.5 s.
- Overview strip (one frame every 5 s) and stills of every scene checked: Nepali text renders, logo top right on every frame until the end card, labels in place ("काल्पनिक उदाहरण", "प्रतीकात्मक दृश्य", "नेपालका लागि प्रस्तावित उपाय", "काल्पनिक नमुना").
- Sync: cues are set from the real word times of the take (`words.json`). I can't listen to the audio here, so check the sync and pronunciation by ear.
