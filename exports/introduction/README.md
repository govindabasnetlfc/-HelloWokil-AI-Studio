# HelloWokil introduction (first-time user onboarding video)

Landscape 16:9, 1920×1080, 30 fps, 1:59.8. **Version 2.1, final**: the owner approved it on 25 December 2026. Not published and not yet in the app; nothing changed in the production app.

## What changed from version 2

The owner's feedback: the video is good, but it jumped straight from the introduction to "आज". A bridge of about five seconds (0:17.5 to 0:22.5) now comes first:

- Narration: "आउनुहोस्, HelloWokil मार्फत तपाईंले के–के गर्न सक्नुहुन्छ, छोटकरीमा बुझौँ।" (the line from the owner's first script).
- Picture: the nine menu tiles open into nine cards, each one says what it is for, "आज" lights up first, and the cards fold down into the menu bar while the app window comes in.
- To stay under two minutes, the longer pauses after the bridge are about a quarter shorter and the closing logo ends 0.25 s earlier. No spoken word is faster. During those pauses the picture moves up to about 1.5 times as fast; pauses with a document on screen were left alone.

## What changed from version 1

The owner's feedback: v1 was too plain, features were not explained from the inside, the app was shown cropped, and generated documents were not shown as whole pages.

- The app is always shown as one whole window. Nothing is cropped by a zoom. A complete card is ringed, or lifted off the screen, when it is the subject.
- A guide on the right says what each part is for and lists what is inside it, one line at a time, on the moment it is spoken or shown. The nine menu items stay along the bottom as progress.
- For नजिर and मुद्दा the guide answers "NKP / अदालतको साइटमा पनि हुन्छ। यहाँ के सजिलो?".
- Kinetic glass style: frosted panels, moving light, and a different move between every two parts (glass slats, cube, glass bar, flip, glass plates, fly-through, card).
- What the app generates is shown on full A4 pages: the फिरादपत्र (3 pages), प्रबन्धपत्र, नियमावली and a Niti AI answer with its sources.
- New ending with the two first steps and a "सुरु गर्नुहोस्" button, because the video plays before the app opens.

## Files

| File | What it is |
| --- | --- |
| `HelloWokil-Introduction-Master.mp4` | High quality master, no subtitles |
| `HelloWokil-Introduction-Web.mp4` | 1080p for the web app: smaller, starts playing before it is fully loaded (faststart) |
| `HelloWokil-Introduction-720p.mp4` | 720p for slow connections |
| `HelloWokil-Introduction-Subtitles.mp4` | 1080p with Nepali subtitles burned in |
| `HelloWokil-Introduction.srt`, `.vtt` | Subtitles as files (use the `.vtt` in a `<track>` tag) |
| `HelloWokil-Introduction-Poster.webp` | Still picture for the video player |
| `HelloWokil-Introduction-Voiceover.mp3` | The female narration alone |
| `recordings/*.mp4` | The clean screen recordings (2360×1520), without cursor, ring or text. The 4K recordings of v1 are in git commit `3f1b885` |

### Editing it again

The editable project is `remotion/src/intro/` (composition `HelloWokilIntroduction`; the order and what is ringed when is in `Intro.tsx`; the guide texts in `v2/Panel.tsx`; glass, transitions, pages, opening and ending in `v2/`).

1. From `remotion/`, run `bash scripts/introduction/prepare.sh`. It makes the editing copies of the recordings and the sound again (they are too large for git).
2. Change what you want, then render and package with `scripts/introduction/deliver.sh` (the two render commands are written at its top).

The scenes keep the times they were drawn with; `voice.py` writes `src/intro/warp.json`, which says where each drawn moment sits in the finished video (`useT` is drawn time, `useNow` is video time).

Other scripts in `remotion/scripts/introduction/`: `voice.py` (pauses of the approved take, and the bridge line), `sound.py` (music, effects, master), `captions.py` (subtitles), `papers.cjs` (the A4 pages), `replay.cjs` and `record.cjs` (the recordings; they need the saved app answers, which hold account data and are not in the repository), `logo.py` (the transparent logo and the version with a thin white edge for dark backgrounds).

## What is on screen

Everything inside the window is the real app at app.hellowokil.com, signed in to the demo account. Each answer, search result, draft and document came from the live app on 23 December 2026. The app's own code was then run again with those saved answers and filmed frame by frame, so the waiting time is gone but the content is untouched. The window, cursor, click ring, red rings, guide and labels were added in the edit.

**The A4 pages:** the words are exactly what the app wrote (plaint, प्रबन्धपत्र, नियमावली, Niti AI answer with its sources). Only the page design is ours: court margin, वादी/प्रतिवादी brackets, blue for cited sections and precedents, yellow for the blanks the AI leaves open. In the sources one typing slip of the law text was corrected (भरार्ई → भराई). A page downloaded from the app looks plainer than this.

Hidden or changed for privacy or clarity:

- The account name, e-mail and firm are replaced with "Demo Advocate".
- All other cases, clients, drafts and conversations are left out, and the counters are recalculated for the demo workspace.
- The name watermark on documents and the floating chat button are hidden.

## Demo data created in the account (all fictional)

- Clients: गीता देवी अधिकारी, हिमशिखर डेमो टेक प्रा.लि., सीता कुमारी डेमो.
- Cases: ०८३-DEMO-०११०, ०८३-DEMO-०१११, ०८३-DEMO-०११२, with two sample PDFs.
- Note: करार विवाद — बहसका मुख्य बुँदाहरू.
- One Niti AI chat, one company application (हिमशिखर डेमो टेक), one draft (फिरादपत्र, लेनदेन) and a few unfinished draft sessions.

No existing record was changed or deleted. These can stay as a demo workspace or be deleted.

## Narration

Voice: Pramisha (ElevenLabs, female, Nepali), model eleven_v4, the same full take as v1, never sped up; only pauses were changed. The bridge line is a separate short take with the same voice and settings (speed 1.05, stability 0.55, similarity 0.85, style 0.1, seed 777), joined in the pauses before and after it. It cost 192 credits; about 980 are left until 1 January 2027. To give every feature room inside two minutes, two parts of the v1 narration are left out:

- "यिनै कामहरूलाई सरल, छिटो र प्रभावकारी बनाउन हामीले विकास गरेका छौँ" (the name and what HelloWokil is stay).
- The closing summary "हाम्रो उद्देश्य तपाईंको दैनिक कार्यभार कम गर्नु हो, … खर्च गर्न सक्नुहोस्।"

The "यहाँ के सजिलो?" lines are on screen, not spoken. They can be spoken in a new take if the owner approves a script and about 1,000+ credits.

Shortened already in v1: qualifiers like "विशेष रूपमा तयार गरिएको", "मुद्दाको विश्लेषण गर्न", "सम्झौतापत्र", "प्रतिपादित सिद्धान्त अध्ययन गर्न", "अनुसन्धानका क्रममा भेटिएका महत्वपूर्ण जानकारी", "रणनीति निर्माण" and the line "HelloWokil तपाईंको कानुनी ज्ञान, अनुभव…".

## The "यहाँ के सजिलो?" lines and where they come from

| Line | Seen in the app on 23 December 2026 |
| --- | --- |
| मुद्दा नम्बर राख्नुस्, अदालतमा आफैँ खोजिन्छ | The app's own words under the number box: "नम्बर पूरा भएपछि अदालतमा आफैँ खोजिन्छ" |
| कागजातबाटै नजिर र कानून खोज्ने | Button "नीति AI ले नजिर र कानून खोजोस्" on each case document |
| Client लाई खबर: SMS, WhatsApp, Viber | "सेवाग्राहीलाई पठाउनुहोस्" window |
| निर्णय नं. चाहिँदैन, आफ्नै शब्दमा / अर्थ मिल्ने नजिर | Search result heading "अर्थ मिल्ने नजिर · तपाईंका शब्द नभए पनि…" |
| कसले जित्यो, सूचीमै | "पुनरावेदक केही जित्यो" on the result card |
| सारांश नखोली पढ्नुस् / लामो फैसलाको AI सार | Side preview; "नीति AI को सार" on the judgment page |
| उद्धरण एक थिचाइमा कपी / "मेरो मुद्दामा लाग्छ?" | "उद्धरण कपी" menu; "नीति AI लाई सोध्नुहोस्" |
| १५४ ढाँचा | Count shown in the app's template list |

What was compared: [nkp.gov.np](https://nkp.gov.np) was read (search by number, date, party, judge, word and volume; decision pages without a labelled summary, copy-citation button or notes). The video only says NKP also has the precedents; it does not say NKP lacks anything. **supremecourt.gov.np could not be opened from here**, so the video claims nothing about it beyond "मिति त अदालतको साइटमा पनि हुन्छ". Some courts don't publish their lists online, so automatic dates depend on the court.

## Law shown on screen, checked on 23 December 2026

| Shown in the app | Official source | Result |
| --- | --- | --- |
| नि.नं. १०२००, ने.का.प. २०७६ अङ्क २, highlighted principle and the रु. २७,८८,३६२ outcome | [Nepal Kanoon Patrika](https://nkp.gov.np/full_detail/9252) | Same wording |
| मुलुकी देवानी संहिता २०७४, दफा ५३७(१) (highlighted), ५३५, ५४४ | [Nepal Law Commission, Civil Code](https://lawcommission.gov.np/content/13455/civil-code-2074/) | Same rule |
| मुलुकी देवानी संहिता २०७४, दफा ४७४(२), quoted in the draft | same | Same rule |
| अदालती शुल्क on रु. ५,००,०००: रु. ११,५०० (दफा ६९), plus फिराद दस्तुर रु. २०० (दफा ९७) | [Nepal Law Commission, Civil Procedure Code](https://lawcommission.gov.np/content/13456/civil-code-procedure-2074/) | Same rates and sum |
| 21 days for a written reply | same, दफा १०१ and ११९ | Same period; travel time is extra, as the app says |

"दस हजारभन्दा बढी नजिर" is HelloWokil's own figure (hellowokil.com says about 10,554 ने.का.प. decisions). The search on screen really returned १७०३ decisions.

## Music and sound

The bed (soft pulse, bass, plucked glass), the glass chimes and every click, key and paper sound were synthesized by `sound.py`. Nothing needs a licence. No wind or wave sounds. Loudness −15 LUFS, true peak below −1 dBTP.

## Things noticed in the app (nothing was changed)

- While a draft is being written, raw codes like `{{cite:…}}` flash for a moment.
- While Niti AI is answering, `**` marks show for a moment before the heading is formatted.
- In the answer table the narrow first column breaks the word "आवश्यक" across two lines.
- The company documents say "ढाँचा: अधिवक्ताको समीक्षा बाँकी" and the court-fee page says "कानूनी जाँच बाँकी". Both are visible in the video.
- **Please check with the developer:** the deadline tool (म्याद गणना) counts the starting day as day 1. From पुस ८ it gives पुस २८ for 21 days. मुलुकी देवानी कार्यविधि संहिता २०७४, दफा ६२(२) says a हदम्याद given in days is counted from the day after it begins ([official text](https://lawcommission.gov.np/content/13456/civil-code-procedure-2074/)), which would give पुस २९. That section is about हदम्याद; no equally clear line was found for a served म्याद. The app's date is the earlier, safer one, and it is on screen for about one second (1:45).
- In the same tool the year and day boxes are too narrow at this window width, so their numbers are cut off.

## Before it goes into the app

- The developer checks the म्याद गणना point above.
- Use `HelloWokil-Introduction-Web.mp4` (720p for slow connections), the poster as the still picture and the `.vtt` for subtitles.
- The owner says when it goes in. Approving the video did not publish it.
