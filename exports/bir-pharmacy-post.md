# "वीरको फार्मेसी" HelloWokil storytelling reel (review draft v1)

**Files**

- Video: `exports/bir-pharmacy-reel.mp4`, 1080×1920, 30 fps, H.264 + AAC, 1787 frames (59.6 s).
  - 0–2.2 s: the headline, with no voice.
  - Then 53.6 s of voice.
  - Then a 3.5 s end card, with no voice.
- Cover: `exports/bir-pharmacy-cover.png` (frame 245: the prescription with "१०", "२ पाइयो" and the two ticks, no captions).
- Voiceover only: `exports/bir-pharmacy-voiceover.mp3` (53.6 s, ElevenLabs as generated). The same file and its word timestamps are in `remotion/public/narration/bir-pharmacy/` (`audio.mp3`, `alignment.json`).
- Screen recording: `exports/bir-pharmacy-screen-recording.mp4` (390×844).
  - What it is: the real HelloWokil app (app.hellowokil.com) on a phone-size screen, signed in with the demo account, recorded on 8 Dec 2026.
  - What it shows: कानून → typing "नेपालको संविधान" → the suggestion → नेपालको संविधान → typing "३५" in "यस संविधानभित्र" → धारा ३५ स्वास्थ्य सम्बन्धी हक.
  - The ☰ menu was never opened, so the account name is not in the footage. Logout was never pressed.
  - The reel uses still captures from the same run (`remotion/public/reels/bir-pharmacy/app/`, with the measured position of each line in `capture.json`).
  - Script: `remotion/scripts/capture-app-constitution.cjs`.
- Composition (editable): `remotion/src/reels/bir-pharmacy/BirPharmacyReel.tsx`, Remotion id `BirPharmacyReel`. To open it in Remotion Studio, run `npx remotion studio` from `remotion/`.

| File | What it holds |
| --- | --- |
| `Opening.tsx` | Kantipur headline card, the yellow stroke that becomes line 1, the prescription scene ("१०", "२", ticks, the blank space) |
| `Paper.tsx` | The one prescription used everywhere (ten unreadable pen lines; no names, doses or patient details) |
| `World.tsx` | Illustrated hospital (symbolic): ward bed with the wife, bench, 'फार्मेसी' window, empty tray, the husband; the camera for each beat; "आजै" |
| `AppScene.tsx` | HelloWokil app capture, zoom and highlight on धारा ३५(१); the prescription with only a "?"; the price tag |
| `Packets.tsx` | Four nameless packets outside; match cut to the tray; "खरिद र आपूर्तिमा समस्या" |
| `Cta.tsx` | Logo (top right from the first frame, to the centre at the end) and the end card |
| `Captions.tsx` | Captions (at most two lines, whole words) |
| `layout.ts` | `moments()`: every beat in frames, from the voice's word timestamps |

**Commands**

- Re-render the video (run from `remotion/`):

  ```
  npm run render:reel -- bir-pharmacy
  ```

- Then master the sound:
  1. `npx remotion render BirPharmacyReel mix.wav --codec=wav`
  2. Process the mix at 192 kHz with `volume=6.8dB,alimiter=limit=0.78:attack=2:release=80:level=disabled`. The mix measures −20.6 LUFS before and −14.0 LUFS after (true peak −2.1 dBFS).
  3. Put it back on the video with `-c:v copy -c:a aac -b:a 192k -movflags +faststart`.
- Music, ambience and the paper swipe are made from scratch with `python3 scripts/make-bir-audio.py public/reels/bir-pharmacy/audio 61`.

## Script and voice

- **Script:** your script, word for word and in your order.
  - "धारा ३५ ले" is spoken as "धारा पैँतीसले"; the captions show "३५".
  - "तीन–चार" is sent to the voice as "तीन चार". With the dash, all three voices read it as "तीनदेखि चार". The captions keep "तीन–चार".
  - The headline and the end card are on screen only.
- **Voice:** Prince – Warm, Confident Nepali (ElevenLabs, eleven_v4, seed 20261222). Ram and Ram – Clear were not used.
- **How I chose:**
  1. I tested Prince, Aswin and Niraj Bhattarai on "पर्चामा त्यो चाहिँ लेखिएको थिएन" and "तर औषधि त बिरामीलाई आजै चाहिन्छ". All three pronounced both lines correctly.
  2. I generated the full script once with each voice.
  3. I generated three more Prince takes.
  4. I kept the take that fits naturally at 53.6 s.
- **Speech-to-text check:** ElevenLabs Scribe hears the take back as the script. The only differences are spellings such as दश/दस and खरीद/खरिद.
- **No timing changes:** I did not speed up, stretch or trim the voice. Every pause is as generated.
  - About 0.4 s after "दसवटा।" and after "दुईटा।".
  - A short beat inside "पर्चामा … त्यो चाहिँ लेखिएको थिएन".
  - 0.2 s after "छेउमा फर्किन" before "हामीले कहिले पाउने?".
- **Tone:** delivery hints [sarcastic] before "पर्चामा त्यो चाहिँ…" and [concerned] before "श्रीमतीको औषधि…". They are not spoken.
- **Credits:** about 5,000 used for the tests and takes; 22,941 left on the Starter plan.

## How the picture follows the voice

1. **0–2.2 s:** Kantipur's headline, outlet, date and author, readable from the first frame. One yellow stroke is drawn under "टाँका लगाउने धागोसमेत छैन". With a paper swipe, the stroke flies down and becomes line 1 of the prescription.
2. **"दसवटा":** ten pen lines and a big "१०". **"दुईटा":** two ticks (two soft pops) and a big "२"; the other eight stay. "रु ?" and "पसल ?" come on "कति पैसा" and "कति पसल". On "पर्चामा त्यो चाहिँ लेखिएको थिएन" the camera settles on the empty space under line 10 and holds still. "स्रोत: The Kathmandu Post, ७ डिसेम्बर २०२६" is at the bottom.
3. **"श्रीमतीको औषधि लिन…":** the prescription shrinks into the husband's hand, then the camera pulls out to the illustrated hospital ("सांकेतिक दृश्य"). On "एक जना बेडमा हुन्छ" the focus moves to the wife; on "अर्को हातमा पर्चा…" it moves back to the husband, in the same frame. The faces, clothes and prescription are the same in every shot.
4. **"संविधानको धारा ३५…":** the real HelloWokil app search, with a soft click when धारा ३५ opens. Then a zoom so the real text is readable, with "आधारभूत" and "स्वास्थ्य सेवा निःशुल्क" marked on the spoken words, at their measured places. On "ती दसवटै औषधि…" only that card from the app stays; the same prescription comes under it with just a "?". Nothing is written or ticked on its lines.
5. **"मूल्यभन्दा पहिलाकै":** a price tag drops off the prescription. **"बाहिर… तीन–चार ब्रान्ड":** four same-size packets with no names or logos, marked "सांकेतिक". **"अस्पतालभित्र चाहिँ…":** one packet grows to the exact size and place of the empty tray at the pharmacy counter, and the picture cuts to it. **"खरिद र आपूर्तिमा समस्या":** small text with "वीर अस्पताल प्रशासन · स्रोत: The Kathmandu Post", without quotation marks.
6. **"तर औषधि त बिरामीलाई आजै चाहिन्छ":** the music goes lower, and "आजै" is the third emphasis. The camera rises from the prescription in his hand to his face; he turns toward the bed. The camera pulls back until the wife's bed is in the frame and holds there until "कहिले पाउने?" ends.
7. **End card:** only after the question ends. The logo moves from the top right to the centre with a soft pop. The two feature lines appear within 1 s, then "१४ दिने Free Trial सुरु गर्नुहोस्" and "निःशुल्क Demo बुक गर्नुहोस् · hellowokil.com". Nothing moves after that, and there is no voice.

**Sound:** voice in front; a low piano and pad (D minor); light hospital ambience in the hospital scenes; paper swipe, two soft pops, two soft app clicks, and a short logo sound.

## Sources

| Claim on screen or in the voice | Source | Status |
| --- | --- | --- |
| Headline "सरकारलाई गिज्याइरहेको वीरको फार्मेसी, अत्यावश्यक औषधि मात्र होइन टाँका लगाउने धागोसमेत छैन", अर्जुन पौडेल, २१ मंसिर २०८३ | Kantipur: https://ekantipur.com/news/2026/12/07/veers-pharmacy-is-annoying-the-government-where-not-only-essential-medicines-but-also-sutures-are-not-available-25-20.html | **Not checked by me.** ekantipur.com cannot be opened from this environment, and a web search did not find the headline. The card is my own editorial card with the exact text, author and date you sent ("शीर्षक जस्ताको तस्तै · स्रोत: ekantipur.com"). Please compare it with the page once. |
| 10 medicines on the prescription, 2 found at Bir Hospital's subsidised pharmacy; the husband went for his wife's medicines | The Kathmandu Post, 7 Dec 2026 (Arjun Poudel): https://kathmandupost.com/health/2026/12/07/at-nepal-s-oldest-hospital-patients-queue-for-medicines-they-cannot-get ("The prescription listed 10 medicines. But when Puja Magar's husband reached Bir Hospital's subsidised pharmacy, he could find only two.") | Checked. The report does not list the 10 medicines, which matches "खबरले खुलाएको छैन". |
| Hospital administration pointed to procurement and supply problems | Same Kathmandu Post report: Dr Bikash Nepal, director of Bir Hospital, "acknowledged the shortage of essential medicines and medical supplies"; "According to hospital officials, procurement has become increasingly difficult"; the NAMS vice-chancellor said tendering became "extremely complicated" after a complaint | Checked. On screen it is a short paraphrase, not a quote. |
| धारा ३५(१): "प्रत्येक नागरिकलाई राज्यबाट आधारभूत स्वास्थ्य सेवा निःशुल्क प्राप्त गर्ने हक हुनेछ …" | Constitution of Nepal, current text: HelloWokil app (constitution page, source line "नेपाल कानून आयोग"), and the official Nepal Law Commission PDF (भाद्र २०८१ unicode edition), page 16 | Checked in both. Current law. |
| "बाहिर कहिलेकाहीँ उही औषधिका तीन–चार ब्रान्ड रोज्न पाइन्छन्" | Your script | **Not in either report.** It is a general statement, so the packets are labelled "सांकेतिक" and have no names. |
| "१४ दिने Free Trial" | Your end-card text | Not checked by me (hellowokil.com does not state the trial length). |

The hospital and packet scenes are original illustrations, marked "सांकेतिक दृश्य" / "सांकेतिक". No real medicine names, doses, brands, patient details or photos of people are used.

## Caption draft (for your approval)

डाक्टरको पर्चामा १० औषधि, वीर अस्पतालको फार्मेसीमा भेटियो २ वटा। बाँकी ८ का लागि बिरामीका आफन्त पसल-पसल चहार्छन्।
संविधानको धारा ३५ ले हरेक नागरिकलाई आधारभूत स्वास्थ्य सेवा निःशुल्क पाउने हक दिएको छ। अस्पतालभित्रै पूरा पर्चाको औषधि कहिले पाइएला?

स्रोत: कान्तिपुर (अर्जुन पौडेल, २१ मंसिर २०८३) · The Kathmandu Post (७ डिसेम्बर २०२६) · नेपालको संविधान, धारा ३५(१), नेपाल कानून आयोग
कानुन र नजिर एकै ठाउँमा: hellowokil.com

#वीरअस्पताल #स्वास्थ्यसेवा #धारा३५ #नेपालकोसंविधान #कानुनीसचेतना #HelloWokil #NepalLaw #BirHospital

## Please check

- Pronunciation: "चहार्ने" (Scribe heard "चाहार्ने"), "सहुलियत" and "फार्मेसी".
- The Kantipur card against the real page.
- Whether the "तीन–चार ब्रान्ड" line can stay without a source.
- "१४ दिने" trial length.
- The cover frame.

## Checks done before delivery

- Final file: 59.57 s, 1080×1920, 30 fps, H.264 + AAC 192k, −14.0 LUFS.
- Watched at phone width (390 px) from frames of the final MP4:
  - The headline, outlet, date and author are readable from frame 0, and the logo does not cover them.
  - धारा ३५(१): "आधारभूत" and "स्वास्थ्य सेवा निःशुल्क" are readable with their highlights.
  - The logo is at the top right from frame 0 and moves to the centre at 56.1 s (frame 1682), after "कहिले पाउने?" ends.
  - The end card is readable: both feature lines, the button and "निःशुल्क Demo बुक गर्नुहोस् · hellowokil.com".
- Fixed after that check:
  - The caption box is darker, so the app text no longer shows through it.
  - The app zoom sits higher, so the logo no longer covers the app's "धारा १ मा फर्क" button.
- Sync: every beat is placed from the voice's word timestamps (`layout.ts`). I cannot listen to Nepali audio, so please check the sync by ear.

Status: review draft only. Not published.
