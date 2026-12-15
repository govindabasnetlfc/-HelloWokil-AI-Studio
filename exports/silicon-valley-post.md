# HelloWokil "Silicon Valley vs Kathmandu Valley" reel: notes, sources, flags, caption (draft v2, 15 Dec 2026)

Status: **review draft v2**. Owner's feedback on v1 (15 Dec): remove the government-office line; after the transport-server line add the government websites that crash, customer care and emergency lines that nobody answers, and hospital queues; less drama in the hook, a bit of joke and a bit of anger; use the owner's four videos; enhance the video quality. Later the same day: the emergency-call climax "didn't work", so "Online form … लाइन बस्न नपरे" became the "झन् खुसी" climax; and the "सरकार, सरकार" parts felt cringe, so the big words were replaced by a chat to "सरकार". Rendered to `exports/HelloWokil-Silicon-Valley-Vs-Kathmandu-Valley.mp4`. **Waiting for the owner's review; don't publish.**

## Files

| What | Where |
| --- | --- |
| Video (1080×1920, 30 fps, H.264, AAC) | `exports/HelloWokil-Silicon-Valley-Vs-Kathmandu-Valley.mp4` |
| Thumbnail | `exports/HelloWokil-Silicon-Valley-Vs-Kathmandu-Valley-thumbnail.png` (composition `SVKThumb`, unchanged from v1) |
| Voiceover | `exports/HelloWokil-Silicon-Valley-Vs-Kathmandu-Valley-voiceover.mp3` (source `remotion/public/narration/silicon-valley/take-b/audio.mp3`) |
| Subtitles | `exports/HelloWokil-Silicon-Valley-Vs-Kathmandu-Valley.srt` (47 entries, on the real word times) |
| Script | `remotion/public/narration/silicon-valley/script-v2-locked.txt` (spoken), `script-tts-v2.txt` (with tone tags and "एकाउन्न"); v1 in `script-locked.txt` |
| Remotion project | `remotion/src/reels/silicon-valley/` (compositions `SiliconValleyReel`, `SVKThumb`) |
| Footage and licence log | `exports/silicon-valley-footage-log.md` (now with the owner's four clips) |
| Music bed and own SFX | `remotion/scripts/silicon-valley/sound.py` → `remotion/public/reels/silicon-valley/audio/bed.wav` and `remotion/public/sfx/silicon-valley/` |

## Script v2 (spoken, as approved on 15 Dec)

सरकारको सपना Silicon Valley, जनताको सपना खाल्डोबिनाको Kathmandu Valley! नेपालमा अब साढे तीन खर्ब रुपैयाँसम्मको विदेशी लगानीमा AI Data Center बनाउने प्रस्ताव आएको छ। बिल्कुल बनाउनुपर्छ। देशमा investment आउँछ, रोजगारी सिर्जना हुन सक्छ, economy grow हुन्छ। तर सरकार, संसारको data नेपालमा राख्ने तयारी गर्दै गर्दा हाम्रो यातायात कार्यालयको server पनि अलिकति चलाइदिनुस् न! **यहाँ त सरकारी website मा बीस जना एकैचोटि छिरे पनि server बस्छ। Customer care मा फोन गर्‍यो, घन्टी बज्छ, बज्छ… कोही उठाउँदैन।** हामी नेपाली जनतालाई खुसी बनाउन त्यति ठूलो कुरा गर्नै पर्दैन के। आधा घण्टाको बाटोमा डेढ घण्टा जाममा बस्न नपरे हामी खुसी। एउटा खाल्डो छल्न खोज्दा अर्को खाल्डोमा bike नपरे हामी खुसी। **अस्पतालमा बिहानैदेखि लाइन बस्न नपरे, लेखेको औषधि अस्पतालमै पाए हामी खुसी।** धारामा पानी कहिले आउँछ भनेर calendar हेर्न नपरे हामी खुसी। **अनि Online form भरेपछि फेरि print गरेर लाइन बस्न नपरे त हामी झन् खुसी!** संविधानको धारा ५१ मा समेत सरकारी सेवा सुविधामा **जनताको** सहज पहुँच सुनिश्चित गर्ने राज्यको नीति छ। सरकार, देशको future बनाउँदै गर्दा हाम्रो present पनि अलिकति सहज बनाइदिनुस् न। हामीले चन्द्रमामा रकेट पठाइदिनुस् भनेका छैनौँ। एम्बुलेन्समा अस्पताल जाँदै गरेको मान्छे जाममै नअड्कियोस् भनेका हौँ। देश कति विकसित भयो भनेर विदेशी investment ले मात्रै नाप्ने हो र? एउटा सामान्य नेपालीको जिन्दगी हिजोभन्दा आज कति सजिलो भयो भनेर पनि नापौँ न।

(Bold = new or changed in v2. The government-office line and the emergency-call line are out. "नागरिकको" → "जनताको" to match the Constitution's own word. Shortened from v1: "अहिले", "आफ्नै घरको", "त्यही form", "डाक्टरले … pharmacy", "विदेशबाट कति खर्बको investment आयो".)

## Voice

- **Viraj** (ElevenLabs, eleven_v4, Nepali; the approved "V" voice, not Ram – Clear). One full take (`take-b`), no splices, no speed change, no silences cut. Settings as the owner liked on the Emergency Response reel: stability 0.6, style 0.1, seed 777. 1,625 characters (with tags); about 5,250 credits left afterwards.
- Tone tags, light on purpose: hook "conversational, dry humor, slight smile" (v1's "slightly dramatic" is gone); "तर सरकार…" "dry, sarcastic"; website and customer care "mildly frustrated, deadpan"; the "हामी खुसी" list "light, playful"; the climax "playful, building"; धारा ५१ "clear, serious"; ending "warm, sincere, slower".
- "धारा ५१" was written "धारा एकाउन्न" for the voice so it is not read "एक्कावन"; speech-to-text of the take reads "धारा ५१" (`take-b/stt.txt`). Every word of the script is in the transcript.
- Length: the voice is **88.5 s**; with a 1 s hold and the 3.5 s CTA the reel is **93.1 s** (v1: 94.2 s).

## Scenes (on the real word times)

| # | Time | What is on screen |
| --- | --- | --- |
| 01 | 0–5.6 s | Split hook. Top: the owner's tech-campus aerial (video 2) under a cool tint, "सरकारको सपना SILICON VALLEY" (labelled प्रतिनिधिमूलक दृश्य). On "जनताको" the lower half falls away: the owner's real Sankhamul–Tinkune pothole road (video 1), "जनताको सपना" + yellow "खाल्डोबिनाको", "KATHMANDU VALLEY". |
| 02 | 5.6–12.1 s | As v1: the real Bizmandu and Khabarhub cards, "US$ 2–2.5 BILLION · करिब साढे तीन खर्ब रुपैयाँसम्म", stamp **प्रस्तावित**, "LOA मात्र · समझदारी (MoU) भएको छैन". |
| 03 | 12.1–17.8 s | As v1: "बिल्कुल ✓", Nepal's outline over the Kathmandu Valley–Himalaya view (now playing, not a still frame), the possible-benefits chain. |
| 04 | 17.8–25.5 s | **New:** instead of big "तर / सरकार," words, a chat card to a contact "सरकार · ● Online": "तर सरकार," → "Seen ✓✓" → "typing…". Then as v1: the data globe, the old office PC "SERVER DOWN", the real Onlinekhabar transport-server report (२०८३ असार ३०, "पुरानो खबर"), split "संसारको DATA vs हाम्रो SERVER". |
| 04b | 25.5–34.1 s | **New.** A fictional "सरकारी सेवा पोर्टल" counts visitors 1 → **२० जना** on "२०", the load bar goes red, "SERVER DOWN · 503", and the server rack literally sits down on a red plastic chair: "server बस्यो!". Then a phone calls "Customer Care (काल्पनिक नम्बर)": rings counted on each "बज्छ", "तपाईंको कल हाम्रो लागि महत्त्वपूर्ण छ…", then "Call ended" and "कोही उठाउँदैन।". Both labelled व्यंग्य. |
| 05 | 34.1–38.1 s | As v1: Kathmandu rooftops, "खुसी बनाउन ~~ठूलो कुरा~~ पर्दैन!", the "नेपालीको खुसी" meter, now **५ steps**. |
| 06 | 38.1–41.8 s | As v1: the real Kathmandu traffic jam (now playing from its in-point), ३० vs ९० मिनेट. Meter १/५. |
| 07 | 41.8–45.7 s | **New:** the owner's real bike POV between Sankhamul and Tinkune, "एउटा छल्दा…" "अर्को!", a jolt and "धड्याम!" on "खाल्डोमा", then a dream card "सपना: खाल्डोबिनाको बाटो ✓". Meter २/५. |
| 08 | 45.7–51.3 s | **New:** a hospital ticket counter before dawn (illustration), clock "बिहान ४:३० → ५:४५", "लाइनमा १२ → ६३ जना", the line empties on "नपरे,". Then as v1: the real Kantipur Bir Hospital pharmacy headline and the prescription filled at the hospital pharmacy. Meter ३/५. |
| 10 | 51.3–55.3 s | As v1: the dripping tap, "कहिले आउँछ?", calendar and KUKL's real schedule, "धारा खोल्यो। पानी आयो।". Meter ४/५. |
| 11 | 55.3–60.5 s | **The climax.** The fictional portal: typing, Submit, "✓ SUBMITTED SUCCESSFULLY… तर… यसको print लिएर आउनुहोला।", the real printer, then the owner's real queue video (video 3) full screen, "ONLINE चाहिँ कहाँ भयो?", and "हामी झन् खुसी!" with the meter full (५/५) and confetti. |
| 12 | 60.5–67.5 s | As v1: the official text of धारा ५१(ख)(४) with marker sweeps ("जनताको समान र सहज पहुँच"), "राज्यको नीति", धारा ५५. |
| 13 | 67.5–72.9 s | **New:** the chat to "सरकार" again ("सरकार, 🙏", Seen ✓✓, typing… then "…जवाफ आएन।") instead of a big "सरकार,"; FUTURE (the owner's campus video) over PRESENT (Kathmandu road), merging on "सहज". |
| 14 | 72.9–79.7 s | As v1: the NASA launch crossed out, the ambulance corridor. |
| 15 | 79.7–89.6 s | "देश कति विकसित भयो?", the investment counter and ruler, "हो र?"; then **the owner's video 4** in a gold-framed card over its own blurred fill: a small child carrying a jerrycan (face softly blurred), the mud road, a bike in the mud, a woman with a doko on stone steps; "समय बचेको छ? सेवा सहज भएको छ? जिन्दगी सजिलो भएको छ?" and "हिजोभन्दा आज जिन्दगी कति सजिलो भयो?" |
| CTA | 89.6–93.1 s | As v1: logo, features, "Launching December 16", "14-Day Free Trial", "Book a Free Demo". |

Also fixed in v2: six stock clips (Himalaya view, rooftops, traffic, network cables, the Kathmandu road, the future half) were placed on the reel's absolute timeline in v1, so they showed a frozen frame from far past their in-point; each now plays from its own in-point with a slow camera move.

## Flags for you (please decide)

1. **Permission for your four videos**: they are social-media clips (video 4 came through TikTok). Before posting, please get permission and credit from each creator, or tell me the credit line.
2. **Children in video 4**: I used only the child carrying water (face softly blurred) and left out the school line-ups. OK, or blur more / drop the child?
3. **Video 2**: the campus is not identified and looks like 3D map imagery; it is labelled "प्रतिनिधिमूलक दृश्य". If you know the source, I'll add it.
4. **"बीस जना छिरे पनि server बस्छ" and "कोही उठाउँदैन"**: satire, not measured facts; labelled "व्यंग्य" on screen.
5. **"AI Data Center"** (green data centre in all reports), **साढे तीन खर्ब** (≈ ३.७ खर्ब at US$2.5 bn), **MoU vs LOA**: unchanged from v1 (see v1 notes below in Sources).
6. **Length**: 93.1 s (voice 88.5 s). The CTA can be cut to about 1.5 s for ≈ 91 s if you want.
7. **HelloWokil app capture of धारा ५१**: still needs a fresh login token.
8. Please listen for: "एकाउन्न" (धारा ५१), "गर्‍यो", "उठाउँदैन", "बिहानैदेखि", "नअड्कियोस्".

## Sources

| Claim / screen | Source |
| --- | --- |
| Green data centre, US$2.5 bn, LOA only | Bizmandu, "२.५ अर्ब डलरको ग्रिन डेटा सेन्टर बनाउनेबारे ‘एलओए’ मात्रै, भएको छैन समझदारी", २०८३ मंसिर २५ (11 Dec 2026), https://bizmandu.com/content/20261211093211.html. Captures `bizmandu-loa-headline.png`, `bizmandu-loa-body.png`. |
| "$2.5 billion proposed for green data centre", MoU | Khabarhub English, "Nepal Infrastructure Summit: Agreements signed to advance five infrastructure projects", 10 Dec 2026, https://english.khabarhub.com/2026/10/578765/. Captures `news2-datacentre*.png`. |
| MoU (no amount) | The Kathmandu Post, "Five MoUs signed to advance projects showcased at Nepal Infrastructure Summit", 10 Dec 2026, https://kathmandupost.com/money/2026/12/10/five-mous-signed-to-advance-projects-showcased-at-nepal-infrastructure-summit (text only). |
| US$2 bn | Nepal News, "Nepal News Evening Economic Brief – December 10, 2026", https://english.nepalnews.com/s/business/nepal-news-evening-economic-brief-december-10-2026/ (text only; also gives NRB rate USD 147.76/148.36). |
| Transport server down | Onlinekhabar, "यातायात सर्भर लगातार दोस्रो दिन पनि चलेन, मर्कामा सेवाग्राही", २०८३ असार ३० (14 Jul 2026), https://www.onlinekhabar.com/2026/07/1975285/transport-server-down-for-second-consecutive-day-service-users-in-trouble. Captures `dotm-server-notice.png`, `dotm-server-body.png`. Later: The Kathmandu Post, 5 Aug 2026, https://kathmandupost.com/national/2026/08/05/new-driving-licence-system-leaves-services-stalled-for-nearly-three-weeks. |
| Hospital queue (line 9) | The Kathmandu Post, 7 Dec 2026, on queues for medicines at Bir Hospital (text only, not shown on screen). The dawn ticket-counter queue on screen is an illustration. |
| Bir Hospital pharmacy | Kantipur, अर्जुन पौडेल, "सरकारलाई गिज्याइरहेको वीरको फार्मेसी…", मंसिर २१, २०८३ (7 Dec 2026), https://ekantipur.com/news/2026/12/07/veers-pharmacy-is-annoying-the-government-where-not-only-essential-medicines-but-also-sutures-are-not-available-25-20.html. Capture `bir-pharmacy-news.png` (Kantipur's stylesheet host was blocked, so it renders in plain style). Editorial "औषधि खोजिरहेको वीर अस्पताल", मंसिर २३ (not shown). |
| Water schedule | KUKL Kirtipur branch, "२०८३ मङ्सिर महिनाको मेलम्ची पानी बितरण तालिका", https://kukl.org.np/storage/download/296/file/8985-Kritipur_%20Water_Schedule_2083_Mansir.pdf (listing https://kukl.org.np/downloads/water-distribution-schedule). Capture `kukl-water-schedule.png` (the valve operators' names and numbers are cropped out). |
| Government websites crash at 20 users; hotlines not answered (line 5) | Satire, not a measured fact; labelled "व्यंग्य" on screen. The transport-server outages above are the real background. |
| Constitution 51(ख)(४), 55 | नेपालको संविधान, Nepal Law Commission unicode PDF (भदौ २०८१), https://lawcommission.gov.np/content/13437/nepal-s-constitution/, printed pages २२–२३ and ३१. Full text of (४): "सार्वजनिक प्रशासनलाई स्वच्छ, सक्षम, निष्पक्ष, पारदर्शी, भ्रष्टाचारमुक्त, जनउत्तरदायी र सहभागितामूलक बनाउँदै राज्यबाट प्राप्त हुने सेवा सुविधामा जनताको समान र सहज पहुँच सुनिश्चित गरी सुशासनको प्रत्याभूति गर्ने," Article 55: "यस भागमा लेखिएका कुनै विषय कार्यान्वयन भए वा नभएको सम्बन्धमा कुनै अदालतमा प्रश्न उठाउन सकिने छैन ।" Current law (a state policy, not a court-enforceable right). |

All captures are in `remotion/public/reels/silicon-valley/captures/`; no page text was edited (ads and pop-ups hidden only).

## Licences

- Video: Pexels Licence / Pixabay Content License (free commercial use, no attribution required) and NASA public-domain launch footage. Full table with source pages, creators and trims: `exports/silicon-valley-footage-log.md`. Clips used: `data-centre-server-racks-blue-close-up`, `network-cables-blue-led-close-up`, `san-francisco-skyline-aerial-dusk`, `kathmandu-valley-high-view-himalaya`, `kathmandu-aerial-rise-rooftops-swayambhu-hill`, `kathmandu-traffic-jam-high-angle-vertical`, `kathmandu-road-construction-dug-up-bulldozer`, `rocket-ares-launch-towers-nasa`, `dripping-rusty-tap-close-up`, `printer-page-printing-charts`, `kathmandu-aerial-sunset-haze`, plus the Kathmandu road aerial from the traffic reel (`traffic-jam/kathmandu-aerial-wide-road-light-traffic.mp4`). v2 adds the owner's four clips (see "The owner's clips" in the footage log): permission and credit from their creators are still needed.
- No Wikimedia stills are used, so no credit line is needed.
- News and PDF captures: shown as dated, sourced screenshots for news commentary.
- Sound: music bed and the SFX in `sfx/silicon-valley/` synthesized here; the studio SFX in `sfx/`; Mixkit Free License SFX in `sfx/safe-nepal/` (logged in `exports/safe-nepal-footage-log.md`). No meme sounds.

## QC

Checked on the final export `HelloWokil-Silicon-Valley-Vs-Kathmandu-Valley.mp4` (15 Dec 2026):

| Check | Result |
| --- | --- |
| Format | H.264 High, 1080×1920, 30 fps, yuv420p; AAC LC 48 kHz stereo; 93.07 s; 67.7 MB (about 5.8 Mbit/s) |
| Loudness | −13.8 LUFS integrated, true peak −1.6 dBTP, LRA 2.7 LU |
| Black frames (`blackdetect` d 0.4) | none |
| Frozen video (`freezedetect` 2.5 s) | none |
| Frame strip every 3 s | 31 frames looked at: hook (campus over the pothole road), news, chat to "सरकार", website at २० जना and the server on the chair, the hotline that keeps ringing, Khushi meter, pothole clip, hospital queue (clock ४:३० → ५:४५, लाइनमा १२ → ६३ जना, eased), pharmacy, water, online form, the real queue clip with "हामी झन् खुसी!", धारा ५१, Future with the chat, rocket, ambulance, the investment counter, the rural montage and the CTA. No overlaps, no Control Centre from video 2, logo at the top right throughout |
| Faces | the child in video 4 is blurred from 0 to 1.2 s (the only close face); no victim photos; no names of individuals |
| Subtitles | SRT regenerated from take B (47 entries, last ends 89.68 s); words on screen follow the voice word by word (from the take's alignment) |
| Voice | one Viraj take (take B), no speed change, no silence cuts; the STT transcript of the take matches every word of the locked script |
| Render note | the first v2 render failed because the music bed file was replaced while it was rendering; the second render is clean |
| Not checked here | listening for pronunciation (I cannot hear audio): please listen to "एकाउन्न", "जाम्मै", "चलाइदिनुस्" and the English words |

## Caption (draft v2)

Silicon Valley को सपना ठूलो कुरा हो, स्वागत छ।
तर काठमाडौं उपत्यकाको सपना अझै सानो छ: बाटोमा खाल्डो नहोस्, website बीस जनामै नबसोस्, अस्पतालमा बिहानैदेखि लाइन बस्न नपरोस्, online form भरेपछि फेरि print लिएर लाइन लाग्न नपरोस्।

तपाईंको "हामी खुसी" के हो? Comment मा एक लाइन लेख्नुस्।
विकास नाप्ने साथीलाई पठाउनुस्।

#KathmanduValley #SiliconValley #नेपाल #HelloWokil

## Pinned comment (draft)

स्रोत: बिजमाण्डू (२०८३ मंसिर २५), खबरहब र नेपाल न्युज (१० डिसेम्बर २०२६), अनलाइनखबर (२०८३ असार ३०), कान्तिपुर (मंसिर २१), KUKL मङ्सिर तालिका, नेपालको संविधान धारा ५१(ख)(४) र ५५ (नेपाल कानून आयोग)। डेटा सेन्टर अझै प्रस्ताव मात्र हो। Website, hotline र पोर्टलका दृश्य व्यंग्य/प्रतिनिधिमूलक हुन्। भिडियो क्लिप: सामाजिक सञ्जाल (सर्जकलाई श्रेय)। सामान्य जानकारी, कानुनी सल्लाह होइन।
