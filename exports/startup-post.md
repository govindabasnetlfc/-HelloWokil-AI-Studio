# "Startup खोल्न बुबाको जग्गा चाहिन्छ?" reel (v2.1)

Review draft, 27 Dec 2026. **Not published; waiting for your approval.**

| | |
|---|---|
| Video | `exports/HelloWokil-Startup-Lalpurja-Final.mp4` (1080×1920, 30 fps, H.264, 130.1 s) |
| Thumbnail | `exports/HelloWokil-Startup-Lalpurja-thumbnail.png` (composition `StartupThumb`) |
| Voiceover only | `exports/HelloWokil-Startup-Lalpurja-voiceover.mp3` |
| Subtitles | `exports/HelloWokil-Startup-Lalpurja-Final.srt` |
| Remotion project | `remotion/src/reels/startup/` (composition `StartupReel`) |
| Assets | `remotion/public/footage/startup/`, `remotion/public/narration/startup/`, `remotion/public/reels/startup/`, `remotion/public/sfx/startup/` |
| Footage and source list | `exports/startup-footage-log.md` |

**What changed in v2.1** (your feedback on v2: the voice sounds stuck from 1:19; the emotional ending is too slow, not one flow):

- The added pause before "Training", "अब", "त्रिभुवन", "जवाफ" and "अरे" had landed inside the word ("ट्रे…निङ"). Each pause now sits before the word; the script stops if a cut ever lands inside speech again.
- The ending is no longer slowed. Pauses between sentences are now about 0.25–0.45 s from start to end, and "यस्तो वातावरण…" and "जवाफ आओस्", which the take read slower, are brought to the pace of the rest (6%).
- The finished picture was fitted to the new voice (no new render); captions follow the spoken words.

**What changed in v2** (your feedback on v1: the voice was too fast and clipped, and the animations all felt the same):

- Voice: the same Viraj take, no new credits. My 1.09× speed-up and the cut pauses are gone; it now runs at its own pace with breaths between sentences. The words are unchanged.
- Scene changes: each one has its own move (the camera dives through the लालपुर्जा, the bank turns like a cube, the investor's face closes in a circle, the loop opens onto the fields, the fields tear like newspaper, blinds, a page flip, a drum, halftone dots, a gold sweep, the picture cracks open into the solution, a screen switching off, the door opening into the airport, a burst out of "मेरो काम।").
- Big words arrive in eight different ways, one per scene, instead of one.
- The loan, law, TUBIC, website and "खै?" parts have their own places (green vault, court, blueprint, dark stage, split) with a slow 3D camera. The 10,244 dots stand up in space and the 922 jump out. The लालपुर्जा hit cracks the screen.

**Voice:** Viraj (eleven_v4), one full take, your locked script word for word (`remotion/public/narration/startup/script-locked.txt`). An independent transcription matched the script. It runs at its own natural speed with its own pauses (only over-long ones trimmed; `remotion/scripts/startup/voice.py`).

**Length:** 125.8 s of voice at its natural pace plus a 3.4 s end card, 130.1 s in all. Your target was 90–105 s "or the natural voice length"; nothing was cut from the script.

## Caption (draft)

> जग्गाको लालपुर्जा हुन्छ। Idea को चाहिँ हुँदैन।
> तपाईंलाई के ले रोक्यो? एक शब्दमा भन्नुहोस्।

Another option:

> धितोमा राख्ने जग्गा छैन। राख्न मिल्ने एउटा सपना छ।

Hashtags: #HelloWokil #StartupNepal #नेपालीStartup #Entrepreneur #धितो #औद्योगिकव्यवसायऐन

## Sources for each claim

| Claim in the script | Source | Checked |
|---|---|---|
| Startup loan "घरजग्गा धितो नचाहिने" | Gorkhapatra, पुस ९, 2083: loans of Rs 5–20 lakh at 3%, with the project as security: https://www.gorkhapatraonline.com/news/233777 | Yes. It means no house or land; the project itself is the security |
| "गत वर्ष १० हजार २४४ आवेदन पर्दा" | The Kathmandu Post, 28 Nov 2025 (IEDI, FY 2082/83): https://kathmandupost.com/money/2025/11/28/it-startups-dominate-record-10-244-applications-for-subsidised-startup-loans | Yes. It counts applications |
| "९२२ जनाले ऋण पाए" | Kantipur, 9 Dec 2026: https://ekantipur.com/business/2026/12/09/application-for-1063-for-startup-enterprise-loan-34-00.html | Yes. 922 received loans; 966 had been recommended |
| "करिब ९%" (on screen) | 922 ÷ 10,244 = 9.0% | Our own sum. The reel says applications, recommendations and loans are different things, and never calls the rest rejected |
| "यसपालि १३ हजारभन्दा बढी आवेदन परिसके" | Gorkhapatra, पुस ९, 2083: 13,142 | Yes |
| Act and Section | औद्योगिक व्यवसाय ऐन, २०७६, दफा ४क(२) (added by amendment): official PDF https://doind.gov.np/uploads/notices/Notices-20241125191800745.pdf and the same text in the HelloWokil app | Yes, both read |
| "तीनै तहका सरकारले … सञ्चालन गर्न सक्ने" | "…नेपाल सरकार, प्रदेश सरकार वा स्थानीय तहले उद्यम सम्बर्द्धन केन्द्रको सञ्चालन गर्न सक्नेछ ।" | Yes. The law says **may**, and so does the script |
| TUBIC gives training, workshops and certificates | https://tubic.tu.edu.np (events/728: three-day bootcamp, 12–14 जेठ 2083, "करिब ३० जना", certificates; news/1211: "८० प्रतिशत कार्यशाला") | Yes, 27 Dec 2026 |
| "Incubated Startups मा Startup को नाम छैन, Success Stories मा Story छैन" | https://tubic.tu.edu.np pages incubated-startups-2519 and success-stories-2520: a heading and a side menu, nothing else | Yes, 27 Dec 2026; the date is on screen |
| "मल, बिउ र विषादी पाउँदैनन्" | Gorkhapatra https://www.gorkhapatraonline.com/news/216886 and Nepal Press, 10 पुस 2083 https://nepalpress.com/2026/12/25/793550/vegetable-farmers-in-trouble-due-to-lack-of-fertilizer-and-irrigation/ | Yes, reports of shortages in places, not for the whole country at all times |

## Please check

1. **"विषादी":** I found no report of a pesticide shortage. The line is your script; the checklist is a graphic and no source is shown for it.
2. **TUBIC, check again on the day you post:** the two pages may be filled in. The site also has a news item about two students' startup in Y Combinator, so the reel never says TUBIC helped nobody. "Training कतिले लिए, त्यो थाहा छ" is shown as one bootcamp's "करिब ३०".
3. **Trial days:** the end card says "7 DAYS FREE TRIAL" as you asked. On 28 Dec 2026 hellowokil.com says 7 free days on its home and pricing pages (it said 10 on 22 Dec). You said 10 days the same day; please confirm which is right.
4. **Airport:** no licensed clip of Tribhuvan airport was available. The waiting hall and the mountain airport are in Nepal; the dark outline of a traveller is not, so it is labelled "प्रतीकात्मक दृश्य".
5. **News and TUBIC captures** are short quotations with the source named; permission was not asked.
6. **Pronunciation:** please listen to "विषादी", "उभिइदिए", "दफा ४क" and "Valuation".
7. **The office that becomes the first customer** (09) is an illustration labelled "सम्भावित समाधान", not a real programme.

## Scenes

| Time | Scene | What you see |
|---|---|---|
| 0:00 | 01 Hook | The founder at a night desk with a glowing idea; the bulb dies on "Idea चाहिँदैन" and a red लालपुर्जा slams down (fictional, stamped "नमुना") |
| 0:04 | 02 Bank | The proposal crosses the counter, "धितो के छ?", then BUSINESS DATA, SALES and VALUATION ("काल्पनिक उदाहरण") |
| 0:13 | 03 Investor | "Idea त राम्रो छ…", "पहिला काम गरेर देखाउनुस्।", then the push-in: "काम गर्न पैसा चाहियो!" |
| 0:21 | 04 Loop | पैसा छैन → Product → Result → Investment → फेरि पैसा छैन, with "सुरु चाहिँ कहाँबाट गर्ने?" |
| 0:28 | 05 Agriculture | Nepali fields (Pexels), Gorkhapatra and Nepal Press coverage, the empty checklist, the MOTIVATION battery |
| 0:43 | 06 Startup loan | The lock falls off, 10,244 dots with 922 lit, "करिब ९% ले", then this year's 13,142 |
| 0:55 | 07 HelloWokil app | A real recording: कानून → search → दफा ४क → उपदफा (२), key words marked |
| 1:05 | 08 TUBIC | Training, workshop and certificate from its own pages; the two empty pages; "सार्वजनिक विवरण खै?" |
| 1:22 | 09 Solution | One continuous walk from red to green, labelled "सम्भावित समाधान" |
| 1:37 | 10 Airport | He leaves the notebook and takes the suitcase; "नेपालमै केही गरे हुँदैन?" |
| 1:47 | 11 Speech and answer | The echoing speech, real Nepalis at work, the same bank counter, "मेरो काम।" |
| 2:00 | 12 Comment | "मेरो पनि एउटा Idea छ…" and four choices |
| 2:06 | End card | Features, 7 DAYS FREE TRIAL, BOOK A FREE DEMO, hellowokil.com |

## Checks done

- 1080×1920, 30 fps, H.264 (yuv420p, TV range), AAC 48 kHz, 3,903 frames, 130.1 s, 87 MB.
- No black frames and no frozen picture over 1.2 s in the finished file. No silent gap over 0.3 s. Every join was looked at in the finished file.
- Sound: −13.8 LUFS, peak −1.9 dB. The voice in the mix sits on its timing (2 ms at 5, 40, 79, 100 and 118 s); in v2, with the same mix, it was about 19 dB (median) above music and effects.
- The take is the one that was transcribed and compared with the locked script (every word matches); v2 only changed its speed and pauses, and all 320 words are still there in order.
- Stills of every scene and every join were looked at for Nepali text, overlaps, hands and the logo. I cannot listen the way a person does, so please play it once with sound on a phone.
- The law text, the loan numbers and the TUBIC pages were compared with their sources (table above).
