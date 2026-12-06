# "बिहेमा ५१ जना?" HelloWokil reel (review draft v2)

**Files**

- Video: `exports/wedding-51-reel.mp4`. Format: 1080×1920, 30 fps, H.264 + AAC, 1555 frames (about 51.8 s). It has about 47 s of voice, then a 4 s end card with no voice.
- Cover: `exports/wedding-51-cover.png` (frame 250, without captions).
- Voiceover only: `exports/wedding-51-voiceover.mp3` (47.2 s). The same file is at `remotion/public/narration/wedding-51/audio.mp3`, with its word timestamps in `alignment.json` beside it.
- Screen recording: `exports/wedding-51-screen-recording.mp4` (390×844, 14.9 s). It is a real browser recording of the public HelloWokil page https://hellowokil.com/acts on a phone-size screen, made on 6 Dec 2026 with no login. It shows typing the Act's name, the search, the result card, opening the Act, and its section list. The phone scenes in the reel use still captures from the same run (`remotion/public/reels/wedding-51/app/`).
- Composition (editable): `remotion/src/reels/wedding-51/Wedding51Reel.tsx`, Remotion id `Wedding51Reel`. The scenes are in the same folder:

| File | What it holds |
| --- | --- |
| `Stage.tsx` | Invitation card, the 51-guest ring and the law split lines |
| `Baja.tsx` | The panche baja player |
| `News.tsx` | Wedding news card and Nagarik headline |
| `Phone.tsx` | HelloWokil search and the window on sections 7–8 |
| `Home.tsx` | Mother, father and the notebook |
| `Share.tsx` | Family-group share sheet |
| `Cta.tsx` | Logo and end card |
| `Captions.tsx` | Captions |

- Every beat is in `layout.ts` (`moments()`) and is timed from the voice's word timestamps.

**Commands**

- Re-render the video:

  ```
  npm run render:reel -- wedding-51
  ```

- Then master the sound:
  1. `npx remotion render Wedding51Reel mix.wav --codec=wav`
  2. Process the mix at 192 kHz with `volume=5.3dB,alimiter=limit=0.78:attack=2:release=80:level=disabled`.
  3. Put it back on the video with `-c:v copy -c:a aac -b:a 192k -movflags +faststart`.
- Result: −13.7 LUFS, peak −2.1 dBFS.
- Music and sound effects are made with `python3 scripts/make-wedding-audio.py public/reels/wedding-51/audio 52`.

## Script

Your script, word for word and in your order. For the voice only, "५१" is read as "एकाउन्न" and "२०३३" as "दुई हजार तेत्तीस". The captions show the digits.

## What changed in v2 (your feedback: add the missing line)

- The second part now reads, as you sent it: "अस्ति गृहमन्त्री सुधन गुरुङको बिहेमा ५१ जना मात्रै बोलाउने खबर आएपछि सायद तपाईंले पनि पहिलोपटक सुन्नुभयो होला। यो हिसाब कहाँबाट आयो त?"
- Only this sentence was voiced again, with the same voice and settings (two takes, 115 characters each). Take 2 was used. ElevenLabs' speech-to-text hears it back as written, including "सुधन" and "एकाउन्न". It is spliced in at the natural pauses before and after; the rest of the voice is unchanged.
- While the new words are spoken, Nagarik's headline stays on screen and slowly comes closer. The captions show it as a third short line.
- To make room, the pauses between sentences are a little shorter. The voice itself is not sped up any more than before.
- The reel is now about 51.8 s, slightly over the 45–50 s you first asked for, because of the added line.

## Wedding video (you asked for video, not a photo)

- I could not get a video clip from here:
  - This environment cannot reach YouTube, Facebook, TikTok, Instagram, X, Dailymotion, Kantipur TV, Setopati or ekantipur.
  - The Onlinekhabar, Kathmandu Post and Onlinekhabar English wedding pages I could open have no video file of their own.
  - There is no video in your Google Drive.
- Until you send a clip, the card on "गृहमन्त्री सुधन गुरुङको बिहेमा" uses Onlinekhabar's own photos of the groom with the janti. It shows three photos in 1.9 s with a slow zoom, credited "तस्बिर: अनलाइनखबर · पुसुडाँडा, गोरखा", above the real headline and byline.
- The video slot is ready. Upload a 2–3 s clip to Google Drive. I will put it in `public/reels/wedding-51/news/`, set `CLIP` in `News.tsx` (file, start second, credit line), and re-render. It plays muted in the same place, with the credit you give.
- Use a clip you have permission for. A news outlet's video belongs to that outlet.

## Facts on screen and their sources

### "अस्ति गृहमन्त्री सुधन गुरुङको बिहेमा…": the wedding card

- Onlinekhabar, 17 Mangsir 2083, 9:35. Title: "मौलिक भेषभूषामा सजिएर जन्तीसहित बेहुली लिन निस्किए गृहमन्त्री सुधन गुरुङ".
- Link: https://www.onlinekhabar.com/2026/12/2069765/home-minister-sudhan-gurung-dressed-in-traditional-attire-went-out-to-pick-up-his-bride-along-with-his-wife
- The headline and byline are real captures of the page; the photos are the article's own.

### "…५१ जना मात्रै बोलाउने खबर आयो": the headline card

- Nagarik, 16 Mangsir 2083. Headline: "मापदण्डअनुसार गृहमन्त्रीको विवाहमा ५१ जनामात्रै पाहुना बोलाइने, आशिकाको टिप्पणी: म नपर्दा एकछिन दुःख लाग्यो".
- Link: https://nagariknews.com/politics/as-per-the-norms-only-51-guests-will-be-invited-to-the-home-ministers-weddi-35-42.html
- The card is a real capture of the page. "५१ जनामात्रै पाहुना" is underlined as it is spoken.

### Other reports seen (not shown)

- Kathmandu Post, 2 Dec 2026: https://kathmandupost.com/national/2026/12/02/home-minister-s-wedding-puts-remote-gorkha-village-in-the-spotlight
- Onlinekhabar English, wedding held: https://english.onlinekhabar.com/gurungs-wedding-held.html
- Reports differ on the bride's name. The reel does not name her.

### The Act: सामाजिक व्यवहार (सुधार) ऐन, २०३३

- **Current law, दफा ७(१):** "बाजावाला लगायत एकाउन्न जनाभन्दा बढी जन्त वा बरियात लान हुँदैन". This is the basis for "जन्ती जाँदा बाजा बजाउनेसहित बढीमा ५१ जना".
- **Current law, दफा ८(१):** at a wedding feast held by the groom's or bride's side, no more than 51 people may be invited from neighbours and friends, apart from close relatives ("…नजिकको नातेदार बाहेक अरु छरछिमेकी इष्टमित्रहरुमध्येबाट एकाउन्न जना भन्दा बढी व्यक्तिलाई आमन्त्रण गर्न हुँदैन"). This is the basis for "भोजमा चाहिँ साथीभाइ र छिमेकी ५१ जनासम्म" and "नजिकका नातेदार त्यो ५१ मा गनिँदैनन्".
- **Where the wording comes from:**
  - The official text is on the Nepal Law Commission site (https://lawcommission.gov.np/content/12904/12904-social-practices-reform-act/) and the Ministry of Law PDF (https://giwmscdnone.gov.np/media/app/public/275/posts/1720428029_40.pdf).
  - This environment could not open the PDF or the Law Commission repository.
  - The wording above comes from search-result extracts of those official documents, not from my own reading of the PDF.
  - **Please check 7(1) and 8(1) in the official PDF before publishing.**
- **On screen:**
  - HelloWokil's real section list for this Act is shown: "7 – जन्त सम्बन्धी नियन्त्रण" and "8 – विवाह भोजमा नियन्त्रण". Each is highlighted when the voice reaches it.
  - The app's own section text (with "बाजावाला लगायत") is not in the reel yet. The public page shows only the list, and the demo-account login has expired (see below).
- **Not current law, not in the reel:**
  - The Rules (सामाजिक व्यवहार (सुधार) नियमावली, २०३३) reportedly cap close relatives at a wedding at 100. I could not open the Rules to confirm.
  - A bill some years ago proposed 150 for the janti. I found nothing showing it became law.
- **Illustrative:** the relations shown one by one under the भोज line (काका, मामा, फुपू, सानिमा) are examples. I have not verified the Act's own definition of "नजिकको नातेदार" (दफा २).

### HelloWokil search (real, public site)

- Captured on https://hellowokil.com/acts, 6 Dec 2026: typing "सामाजिक व्यवहार (सुधार) ऐन", the result "सामाजिक व्यवहार (सुधार) ऐन २०३३ · २१ दफा/खण्ड · वर्ष (वि.सं.): 2033", then the Act's page.
- **Site issues for the team:**
  - Searching with the comma ("…ऐन, २०३३") shows "फेला परेन". Without the comma it works.
  - The section list shows each number twice ("7. 7 – …"). The reel crops the window so that only "7 –" and "8 –" show.

### End card

- The logo and the four features match hellowokil.com: नजिर खोज, कानुनी अनुसन्धान, मस्यौदा तयारी, मुद्दा व्यवस्थापन.
- **"१४ दिने" Free Trial is not stated on hellowokil.com.** The site says Free Trial (no card needed) and Free Demo. Please confirm 14 days, or I will change the button to "Free Trial सुरु गर्नुहोस्".

## Voice

- ElevenLabs "Aswin – Nepali Young Male", eleven_v4, Starter plan. Settings: speed 1.0, stability 0.4, style 0.3, seed 20261206. Silences were trimmed and the take was sped up 4% to fit 45 s.
- Two Nepali voices were tested on the same lines: Aswin and Niraj. Ram – Clear was not the default this time, as you asked.
- The father's line uses ElevenLabs' "[suppressing laughter]" direction before "‘ल, अब मेरो पालो?’". It is performed, not read, and is not in the captions. Music drops further under that line.
- "पचास कट्छन्" was re-voiced in a short separate take and spliced in at a natural pause. ElevenLabs' own speech-to-text heard the first take as "गर्छन्".
- **Credits used:** about 1,330 characters (voice tests 105×2 + 71 + 48, full take 654, re-take 38×3, the added line 115×2), plus short speech-to-text checks.
- **Please listen for:**
  - "सुधन" (speech-to-text heard "सुदन")
  - "कट्छन्" (heard as "काट्छन्")
  - "एकाउन्न" and "दुई हजार तेत्तीस"
  - the light sarcasm on "ल, अब मेरो पालो?"
- I cannot listen to Nepali audio myself. I checked sync from the word timestamps and with phone-size frames.

## Sound

- The voice is in front. Low instrumental wedding groove underneath (soft pad, plucks, madal-like drum).
- Effects:
  - a short panche baja flourish at the opening
  - a pop on the "?"
  - a click on the search
  - a tick on each Act highlight
  - pen scribbles on the two crossed names
  - a paper sound on the page turn
  - a brand sound on the logo
- Everything is synthesised for this reel. There are no samples and no licensed music.

## Checks done (phone size)

- Captions use at most 2 lines and stay clear of the logo, the credit line and the law window.
- The logo stays small (95 px) at the top right until the end card, then springs to the centre.
- The end card is readable at 360 px wide: features from 0.5 s, the Free Trial button and demo line from 1.4 s, static to the end.
- Sections 7 and 8 are about 50 px tall in the window, so they are readable on a phone.

## Caption (draft)

बिहेमा ५१ जना मात्रै? बाजा बजाउने पनि त्यही ५१ मा पर्छन् कि छुट्टै?
सामाजिक व्यवहार (सुधार) ऐन, २०३३ अनुसार जन्तीमा बाजावालासहित बढीमा ५१ जना, अनि भोजमा नजिकका नातेदार बाहेक साथीभाइ र छिमेकी ५१ जनासम्म।
तपाईंको घरको लिस्ट कति पुग्यो? परिवारको ग्रुपमा पठाइदिनुस्।
ऐन र दफा खोज्न: hellowokil.com

## Hashtags (draft)

#HelloWokil #बिहे #५१जना #सामाजिकव्यवहारसुधारऐन #NepalLaw #कानुनीचेतना #NepaliWedding #LegalAwareness
