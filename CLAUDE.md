# Project Instructions

HelloWokil AI Studio makes Nepal legal awareness posts and HelloWokil product demo videos for phones.

## Always

- Guide me in simple Nepali, one small step at a time. Wait for my confirmation after each step.
- Ask before installing software or using paid services. Prepare drafts for my review and let me approve them before publishing.

## 1. Follow my request for the day

- If I ask for one Reel, make that Reel.
- If I ask for “आजको दुवै पोस्ट”, prepare one Nepal legal awareness post and one HelloWokil product demo.
- Speak to me in simple Nepali and guide me through setup one small step at a time.

## 2. Accept my script or write one for me

- If I provide a script, preserve my narration wording. Ask before rewriting it.
- If I say “आजको script आफैँ बनाऊ”, write a natural spoken Nepali script with a strong opening, a practical example and a relevant CTA.
- Send the script for approval before generating paid audio.
- Flag any legal or product claim you cannot verify.

## 3. Use my reference video

- When I provide a reference, study its pacing, framing, typography, cuts and zooms.
- Apply those choices to the HelloWokil footage while keeping the real interface readable on a phone.

## 4. Verify legal awareness content

- For legal awareness videos, verify legal claims using official Nepalese sources and cite them.
- Check current legal claims against official Nepalese sources. Record the source for each important claim.
- Clearly distinguish current law, proposed changes and court interpretations.
- Use the established forest green, ivory and antique gold editorial style.

## 5. Record real dashboard demos (secure login: set up with a short-lived token)

- For HelloWokil demos, show real product features using a demo account and dummy data.
- HelloWokil uses Email and password. Login page: https://app.hellowokil.com/login. Use Playwright to open the dashboard, verify the feature and record the actual clicks and results. Capture screenshots yourself where useful.
- How the login works here: the demo account's login token is a network secret for app.hellowokil.com on the HelloWokil-AI-Studio cloud environment. Use `remotion/scripts/hellowokil-app.cjs` (`openApp()`): the page only holds the placeholder `proxy-injected`, and the proxy puts the real token in the Authorization header. Never type, print or store the token or password.
- The token expires within about an hour. Before each capture, run `node remotion/scripts/hellowokil-app.cjs check`. 200 means signed in. 401 means it expired: ask me for a fresh one, one step at a time:
  1. On my Mac, in Chrome, log in at app.hellowokil.com with the demo account.
  2. Press Cmd+Option+J to open the Console.
  3. Type `copy(localStorage.token)` and press Return. Nothing appears; the token is copied.
  4. You open the secure form (request_credential, host app.hellowokil.com) and I paste it there, never in chat.
  5. Record right after that.
- Never click logout in the app (it may cancel the token).
- Start capture after login and use demo data.
- The menu shows the account holder's name and role, and the आज page shows case names and numbers. Keep them out of footage unless I confirm they are demo data.
- Where things are (phone view 390×844):
  - The ☰ button "मेनु" → कानून (`/laws`). It has the tabs संविधान, ऐन, नियमावली, राजपत्र and अदालत सूचना र फाराम.
  - संविधान (`/laws/constitution`) shows "नेपालको संविधान · प्रचलित पाठ · स्रोत: नेपाल कानून आयोग", with the buttons PDF, नीति AI and थप.
  - Its search box "यस ऐनभित्र: दफा नं. वा शब्द": typing "२०" suggests "धारा २० न्याय सम्बन्धी हक", and Enter sets `#dafa-20`. Only भाग १ is expanded at first. Check how the article then appears before scripting the clicks.
- Keep passwords, session cookies, API keys and private client information out of chat, GitHub, logs and footage.
- If a feature shows an error, report exactly what happened and pause before scripting a successful result.

## 6. Generate Nepali narration and edit to the voice (ElevenLabs: connected, Starter plan)

- Match visuals and subtitles to the supplied narration.
- Once ElevenLabs is connected and I approve the voice and cost, generate Nepali narration automatically from the approved script.
- Listen for pronunciation errors, especially in legal terms.
- Use the actual audio timing to place subtitles, clicks, highlights, zoom-ins and zoom-outs.
- Show the relevant control when the narration mentions it. Give viewers enough time to read the result.

## 7. Deliver a mobile-first draft

- Use Remotion to export vertical 1080×1920, 30 fps, H.264 MP4.
- Check playback, Nepali text rendering, phone readability and audio sync.
- Deliver the review video, cover, caption and hashtags, with sources for legal posts.
- Wait for my approval before publishing.

## 8. Reel style (my preferences)

- Every reel should feel like an interactive product launch, at the level of my reference screen recording, and better than my competitors (@merocase.official, @kanoonisathi). Similar energy, never a copy.
- Glass (frosted) cards, kinetic typography timed to each spoken word, type-on effects, and exact highlights of the facts and legal basis in real text.
- Real HelloWokil UI and real search results only. Never invent results or UI.
- Put the official logo (remotion/public/brand/hello-wokil-logo.png) small (about 95 px wide) at the top-right of every video.
- Clean sound effects under the voice; no meme sounds.
- Full details and workflow: the project skill `.claude/skills/hellowokil-reel-style/SKILL.md`.

## Setup status

| Item | Status |
| --- | --- |
| Secure HelloWokil dashboard login (Email and password) | Set up on 2026-12-03 with the demo account's login token, saved as a network secret for app.hellowokil.com on the HelloWokil-AI-Studio cloud environment (never in code, environment variables, logs or chat). The token is short-lived: it worked at first and returned 401 about 40 minutes later. Run the check in section 5 before each capture and ask me for a fresh token when it fails. |
| ElevenLabs (Nepali narration) | Connected, Starter plan (key "HelloWokil Studio Starter", saved as a network secret for api.elevenlabs.io on the HelloWokil-AI-Studio cloud environment; never in code, environment variables, logs or chat). Approved final voice: Ram – Clear + eleven_v4 (works through the API; used for the constitution reel). The moot-court draft used the premade Brian voice on the old Free account. Ask me to approve the voice and credits before each new generation. |

## Working in several chats

- Each chat works on its own branch. At the start, merge the latest work from `claude/intelligent-wozniak-mt37eu` (the repository's main branch), then read this file and `docs/chat-handoff.md` (what earlier chats learned, the render pipeline and open questions). Helper tools are in `remotion/scripts/tools/`.
- Push when a piece of work is done, so other chats can merge it.
- Two chats should not change the same files at the same time (for example, one chat on the constitution reel, another on a HelloWokil demo).

## Current work (update this when it changes)

- Constitution reel v2 (`remotion/src/reels/constitution-rights/`, export `exports/constitution-rights-reel.mp4`) is rendered with the official Law Commission PDF in the source scenes. It is waiting for my review; don't publish.
- Next: record the real app path कानून → संविधान → "यस ऐनभित्र" search → धारा २० (कुनै पनि व्यक्तिलाई), २७ (प्रत्येक नागरिकलाई) and २९(१) (प्रत्येक व्यक्तिलाई). Then replace the PDF source scenes with that footage, keep highlights on the real words, re-render and send it for my review.
- Foreign-job fraud reel (`remotion/src/reels/foreign-job-fraud/`, export `exports/foreign-job-fraud-reel.mp4`, notes and sources `exports/foreign-job-fraud-post.md`) is at v2 (my feedback on v1: too straightforward). v2 opens with the three Nepali headlines I sent, read aloud with highlights, then "आजकल यस्ता घटनामा…", my hook, evidence, the DoFE complaint portal, a real Niti AI search and a slower Section 43 part. It is waiting for my review (pronunciation, sync, the "उदाहरण" chip, the caption's CDO line); don't publish.
- Cricket fan reaction reel, Nepal v Italy (`remotion/src/reels/cricket-fan-reaction/`, export `exports/cricket-fan-reaction-reel.mp4`, notes and sources `exports/cricket-fan-reaction-post.md`) is at v2 (my feedback on v1: show the photo of Italy's win at the start, use more sources). v2 opens on Onlinekhabar English's report with its photo, adds its ODI-debut line and two Kathmandu Post quotes; the rest as v1 (my script word for word, Ram – Clear take 2, one illustrated fan, Nepal Views headline and ICC result captures). It is waiting for my review (pronunciation, the logo on a fan reel, permission for the Onlinekhabar photo); don't publish.
- HelloWokil "बिहेमा ५१ जना?" reel (`remotion/src/reels/wedding-51/`, export `exports/wedding-51-reel.mp4`, notes and sources `exports/wedding-51-post.md`) is at v2 (my feedback on v1: add the missing line "…खबर आएपछि सायद तपाईंले पनि पहिलोपटक सुन्नुभयो होला।", re-voiced and spliced in; now about 51.8 s): my script word for word, voice Aswin – Nepali Young Male (eleven_v4), Onlinekhabar wedding photos and Nagarik's ५१ headline, the real public hellowokil.com/acts search and section list (दफा ७, ८), the home notebook comedy, share sheet and a 4 s end card. It is waiting for my review; don't publish. Open: a wedding video clip from me (slot `CLIP` in `News.tsx`), a fresh app token to record दफा ७(१) "बाजावाला लगायत" in the app, confirming 7(1)/8(1) in the official PDF, and whether the trial is really "१४ दिने".
- HelloWokil "वीरको फार्मेसी" storytelling reel (`remotion/src/reels/bir-pharmacy/`, export `exports/bir-pharmacy-reel.mp4`, voiceover `exports/bir-pharmacy-voiceover.mp3`, notes and sources `exports/bir-pharmacy-post.md`) is at v3, 64.5 s (my feedback on v2: the hand holding the prescription looked like a middle finger; read the headline aloud, don't stay silent; better animation; no doctor or Bir Hospital presence; sync word by word). v3: the headline read by the same voice (Prince – Warm, Confident Nepali, eleven_v4, its own take in `public/narration/bir-pharmacy/headline/`) with a marker on each spoken word over a symbolic Bir Hospital front (`Headline.tsx`); a doctor writing the prescription in a "वीर अस्पताल · ओपीडी" room and the Bir Hospital pharmacy window with the pharmacist (`Doctor.tsx`); the hand redrawn as four fingertips round the edge; a doctor at the bed and the ward door; a "वीर अस्पताल" gate; word-built c12 card; the c14 flow डाक्टर → वीर अस्पताल १०/१० → बिरामी, "कहिले?" (`Wish.tsx`). The story take is unchanged (no speed or silence edits). It is waiting for my review; don't publish. Open: the length is over my 60 s limit (ask whether to cut), the Kantipur card against the real page, the unsourced "तीन–चार ब्रान्ड" line, "१४ दिने", and the pronunciation of "चहार्ने".
- HelloWokil launch pamphlet A5 (source `print/launch-pamphlet/`, exports `exports/hellowokil-launch-pamphlet-A5.png/.pdf` with "लन्च हुन ७ दिन मात्र बाँकी", and `-A5-print` with "लन्च नजिकै"; Facebook group post, comments, WhatsApp text, slogans and sources in `exports/hellowokil-launch-pamphlet-post.md`) is a review draft from 9 Dec 2026 (launch about 16 Dec). It is a redesign of my earlier pamphlet, which converted well: same hook and feature rows, numbers updated from hellowokil.com, a real demo screen, and a WhatsApp QR (https://wa.me/9779823946988). Don't print or post until I approve. Open: keep the three old phone numbers?, the launch date for the print tile, the trial length, "वकिल नोट्स", and bleed.
- HelloWokil traffic jam reel (`remotion/src/reels/traffic-jam/`, export `exports/HelloWokil-Traffic-Jam-Final.mp4`, notes, sources, licences and QC in `exports/traffic-jam-post.md`, footage log `exports/traffic-jam-footage-log.md`) is a review draft from 9 Dec 2026, 60.3 s: my script with the five cuts I approved (option A, `script-exact-A.txt`), plus my change "Saturday र Sunday बिदा, Monday देखि सबै काम ९ बजेबाट।" (new Aswin line spliced into `take-final2/`, with Monday lit on the calendar and the clock at 9:00), voice Aswin at speed 1.06 with long pauses shortened (nothing sped up), my overhead jam clip at the start (TikTok @ashmi_gaire, TikTok mark cropped, credit kept; needs the creator's permission before posting), Pexels Kathmandu footage, illustrated city and road scenes, the real app.hellowokil.com Section 121 page, an illustrative "सम्भावित समयतालिका" and a 2.5 s CTA. I posted it myself on 9 Dec 2026 and it went viral. CTA offers confirmed; the caption doesn't mention HelloWokil (my choice). Open: permission from @ashmi_gaire for the hook clip (now more urgent), more licensed Kathmandu footage, the app's Enter jump.
- HelloWokil women's-safety reel (blackmail and emergency response; `remotion/src/reels/women-safety/`, export `exports/women-safety-reel.mp4`, voiceover, SRT, sources, flags and caption in `exports/women-safety-post.md`, footage log `exports/women-safety-footage-log.md`) is at v6 from 10 Dec 2026. My locked script word for word, with my new Nepal line ("हाम्रो नेपालमा १०० मा फोन उठ्छ भन्ने ग्यारेन्टी पनि छैन। उठिहाल्यो भने पनि “अर्को चौकीमा फोन गर्नुस्” भन्छन्। अनि यसैलाई हामीले emergency response भन्ने?"), voice Aswin (not sped up). v6 (my feedback on v5: the start was too angry, make it loud and clear like the rest; the ending was only text): one full take (`take-final4`, "[clear, confident, steady]" on the opening paragraph, the rest as v5) and an interactive ending (a year counter that never lands, a stalled "सुरक्षा" loading bar, then the woman's lock holds while the offender's lock springs open), and "Justice for Aakriti Shah" with her photo at the end and on the logo screen (my request). v5 (my feedback on v4: the voice after 1:00 and at 1:16 sounded dramatic, the Nepal line was too fast, the woman vanished at "पछ्याइराको", put my photo at the Garima accused): one full take with no splices (v5 `take-final3`: one "[firm, steady, quietly angry]" tag per paragraph, stability 0.75, style 0, seed 777; never splice separate takes into this voice again, they sound different); my four recordings cut on the spoken words (`hook-rec-1…5`, labelled प्रतीकात्मक), with the woman and the man behind her side by side at "पछ्याइराको"; my photo of Aakriti in the श्रद्धाञ्जलि frame and of the arrested man with his eyes covered; my photo of an accused minor with police at "आरोप लागेका" (his face strongly blurred). v3 kept: five real death cases in the hook, the 911 vs 100 street story, Nirmala, her mother and Garima photos (child victims softly blurred), the stats scene, Home Minister सुधन गुरुङ at "सरकार,". It is waiting for my review; don't publish. Open: that the man in my photo is the arrested man and whether to blur him, the source of my photos (credit "फोटो: सामाजिक सञ्जाल"), the recordings' licence, the 2,800 source (ABC only), age 19 vs 20, "लागिराको", "नाबालक", "सुनौँ न" and "अपराधीहरू पो" pronunciation, and permission for the news photos.
- HelloWokil Emergency Response reel (`remotion/src/reels/emergency-response/`, export `exports/HelloWokil-Emergency-Response-Final.mp4`, voiceover, SRT and cover beside it, notes, sources, flags, caption and QC in `exports/emergency-response-post.md`, footage log `exports/emergency-response-footage-log.md`) is at v2 from 11 Dec 2026, about 93.5 s (my feedback on v1: the SOS lane was only a picture, the team room had one person, "जिम्मेवार को?" was unreadable, make a bolder thumbnail). v2: the SOS galli plays out as a story, the team room has a back operator, a supervisor and a field officer, "जिम्मेवार को?" is full-screen kinetic type, and a new thumbnail `exports/HelloWokil-Emergency-Response-thumbnail.png` (composition ERThumb). My locked script word for word, voice Viraj (eleven_v4, my pick; times spelled "चवन्न, पचपन्न", sample A; calm tags, no drama; one take). After a complaint, no victim photo anywhere; the sister's photo only softly blurred in the background. The notebook (private numbers blurred), illustrated Kathmandu street, galli and night view, the Nepal map with the Himalaya, every proposal labelled "प्रस्तावित", and a soft synthesized music bed. It is waiting for my review; don't publish. Open: the Panic Mode already in the Nepal Police app, the police timeline vs the notebook, pronunciation ("बनाऔँ", "हेर्नुस्", "लापरबाही").
- HelloWokil "सुरक्षित नेपाल कहिले?" reel (`remotion/src/reels/safe-nepal/`, export `exports/HelloWokil-Safe-Nepal-Final.mp4`, voiceover, SRT and thumbnail beside it, notes, sources, flags, caption and QC in `exports/safe-nepal-post.md`, footage log `exports/safe-nepal-footage-log.md`) is at v2.2 from 13 Dec 2026, 120.0 s (my feedback on v1: all fine except the narrator's opening shout; on v2: the chant crackled, and "…अनिवार्य गर।" and "…डर पैदा गर।" sounded blunt, so both now end "गर्नुपर्‍यो।", re-voiced by Viraj and spliced at real pauses). v2 opens on my protest clip with its own chant ("…बलात्कारीलाई / फाँसी दे!"; the Garima Chaudhary protest, her photos, name and the banner blurred frame by frame, the clip enhanced), the narrator's shout left out and the take placed 1.0 s later, logo card 1.6 s. My condensed script (`script-short-v1.txt`) word for word, voice Viraj (eleven_v4, one take, loud opening, slow emotional ending). Real Ministry notice pages highlighted, a fictional blackmail example labelled "काल्पनिक उदाहरण", real HelloWokil app captures of दफा २१९, ४१ and धारा १६, the 1998 globe, family split screen, chalkboard consent lesson, US and Nepal research maps with sources, five panels labelled "नेपालका लागि प्रस्तावित उपाय", power slams and a Kathmandu ending. Pexels footage and Mixkit sound (logged). It is waiting for my review; don't publish. Open: permission and credit from the protest clip's original creator, "नहिँड" and "बनाऔँ न" pronunciation, the 1998 date (secondary sources), non-Nepali stock, the woman walking at night is non-Nepali Pexels stock, crowd sound not checked for English words.
- HelloWokil "Silicon Valley vs Kathmandu Valley" reel ("सरकारको सपना vs जनताको सपना"; `remotion/src/reels/silicon-valley/`, export `exports/HelloWokil-Silicon-Valley-Vs-Kathmandu-Valley.mp4`, voiceover, SRT and thumbnail beside it, notes, sources, flags, licences, caption and QC in `exports/silicon-valley-post.md`, footage log `exports/silicon-valley-footage-log.md`) is at v3.1b from 15 Dec 2026, about 97 s (my feedback on v2: people skip because they don't know "Silicon Valley"; say "server down"; the "हामी खुसी" lines weren't serious enough). v3.1b (my feedback on v3.1: a wave-like sound was still under "सरकारको सपना", and the transition should be more striking): the data-centre hum and air whoosh removed there, and the aisle now glitches, cracks along a gold seam and splits apart to reveal the tuin; a new thumbnail "सरकारको सपना vs जनताको सपना" (data centre / tuin, gold crack, VS) and the caption I picked ("Cloud मा data राख्ने सपना, तुइनमा खोला तर्ने यथार्थ। दुवै एउटै देशका।" + the "सानो सपना" comment CTA, no emoji). v3.1 (my feedback on v3: no tuin clip and no river sound during "सरकारको सपना"; a data-centre video with big type there; the tuin clip shown well on "जनताको सपना"): my hook "सरकारको सपना अर्बौँको Data Center, जनताको सपना खोला तर्न एउटा सानो पुल। बस्!", a full-screen data-centre aisle (AI-generated stock, labelled) with big kinetic type, then a flash cut to my Herne Katha tuin clip full screen (wide shot at 0.85×, credit "स्रोत: हेर्ने कथा (विद्या चापागाईं)", children's faces not blurred), a gold bridge drawn on "पुल", a "बस्!" stamp; "…server down हुन्छ।" with the rack falling over ("फेरि down!"); the खुसी section re-voiced serious. Voice `take-d` = Viraj take B with those three pieces spliced at real pauses (stability 0.6, style 0.1, seed 777; scripts `script-v3-locked.txt`, `tts-v3-*.txt`). Kept from v2: my four clips (pothole, campus, queue, rural with the child blurred), the portal/hotline scene, the chat to "सरकार", the hospital queue, the Online form climax, present = Kathmandu road. It is waiting for my review; don't publish. Open: permission from Herne Katha and my four clips' creators, the children in the tuin clip, the spelling of the credit, length 97 s (CTA could be shortened), "AI Data Center" vs green, साढे तीन vs ३.७ खर्ब, no HelloWokil app capture of धारा ५१ yet (token expired).
- Open items from earlier, never answered: where the logo sting goes, and whether to keep a logo memory file.
