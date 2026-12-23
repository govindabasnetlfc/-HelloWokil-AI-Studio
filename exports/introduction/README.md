# HelloWokil introduction (first-time user onboarding video)

Landscape 16:9, 1920×1080, 30 fps, 1:59.5. Review draft of 23 December 2026. Not published, not embedded, nothing changed in the production app.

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
| `recordings/*.mp4` | The clean 4K screen recordings, one per feature, without cursor, zoom or text |

### Editing it again

The editable project is `remotion/src/intro/` (composition `HelloWokilIntroduction`; scenes in `Intro.tsx`, camera, cursor and marker parts in `components/`). The logo is `remotion/public/brand/hello-wokil-logo-clear.png`: transparent, without the white sticker edge.

1. From `remotion/`, run `bash scripts/introduction/prepare.sh`. It makes the editing copies of the recordings, the stills and the sound again (they are too large for git).
2. Change what you want, then render and package with `scripts/introduction/deliver.sh` (the two render commands are written at its top).

Other scripts in `remotion/scripts/introduction/`: `sound.py` (music, effects, master), `captions.py` (subtitles), `replay.cjs` and `record.cjs` (the recordings; they need the saved app answers, which hold account data and are not in the repository), `logo.py` (the transparent logo).

## What is on screen

Everything inside the window is the real app at app.hellowokil.com, signed in to the demo account. Each answer, search result, draft and document came from the live app on 23 December 2026. The app's own code was then run again with those saved answers and filmed frame by frame in 4K, so the waiting time is gone but the content is untouched. The zoom, cursor, click ring, yellow marker, labels and the two layered papers were added in the edit; the papers show the full text the app wrote.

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

Voice: Pramisha (ElevenLabs, female, Nepali), model eleven_v4, one full take, never sped up. Only the pauses between sentences were shortened. The brand name was written हेलोवकिल for the voice. Credits: about 920 for tests and 1,647 for the full take; about 920 are left until 1 January 2027.

The original script was too long for two minutes at a natural speed, so it was shortened. All nine features, the purpose, the call to action and the closing line are kept. Taken out:

- "एउटा कानुन व्यवसायीको रूपमा", "विशेष रूपमा तयार गरिएको", "विभिन्न", "प्रकाशित" and similar qualifiers.
- The line "आउनुहोस्, HelloWokil मार्फत तपाईंले के–के गर्न सक्नुहुन्छ, छोटकरीमा बुझौँ।"
- In नीति AI: "मुद्दाको विश्लेषण गर्न". In मस्यौदा: "सम्झौतापत्र". In नजिर: "प्रतिपादित सिद्धान्त अध्ययन गर्न" (shown with the marker instead). In नोट्स: "अनुसन्धानका क्रममा भेटिएका महत्वपूर्ण जानकारी". In the purpose line: "रणनीति निर्माण".
- The line "HelloWokil तपाईंको कानुनी ज्ञान, अनुभव र व्यावसायिक विवेकलाई प्रविधिको शक्तिसँग जोड्ने एउटा प्रयास हो।"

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

The piano bed and every click, key and marker sound were synthesized by `sound.py`. Nothing needs a licence. Loudness −15 LUFS, true peak below −1 dBTP.

## Things noticed in the app (nothing was changed)

- While a draft is being written, raw codes like `{{cite:…}}` flash for a moment.
- While Niti AI is answering, `**` marks show for a moment before the heading is formatted.
- In the answer table the narrow first column breaks the word "आवश्यक" across two lines.
- The company documents say "ढाँचा: अधिवक्ताको समीक्षा बाँकी" and the court-fee page says "कानूनी जाँच बाँकी". Both are visible in the video.

## Waiting for the owner

- Listen to the pronunciation once (हेलोवकिल, प्रतिउत्तरपत्र, प्रबन्धपत्र); it was checked by speech-to-text and word timing, not by ear.
- Approve the shortened script.
- Approve before it goes into the app.
