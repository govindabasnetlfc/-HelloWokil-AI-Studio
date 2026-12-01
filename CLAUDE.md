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

## 5. Record real dashboard demos (secure login: pending setup)

- For HelloWokil demos, show real product features using a demo account and dummy data.
- HelloWokil uses Email and password. Login page: https://app.hellowokil.com/login. Once secure login is configured, use Playwright to open the dashboard, verify the feature and record the actual clicks and results. Capture screenshots yourself where useful.
- Start capture after login and use demo data.
- Keep passwords, session cookies, API keys and private client information out of chat, GitHub, logs and footage.
- If a feature shows an error, report exactly what happened and pause before scripting a successful result.

## 6. Generate Nepali narration and edit to the voice (ElevenLabs: connected, Free plan)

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
| Secure HelloWokil dashboard login (Email and password) | Pending setup. Not configured yet. Don't log in to or record the dashboard until it is. |
| ElevenLabs (Nepali narration) | Connected, Free plan. The API key ("HelloWokil Studio") is saved as a network secret for api.elevenlabs.io on the HelloWokil-AI-Studio cloud environment; it is never in code, environment variables, logs or chat. Approved final voice: Ram – Clear + eleven_v4, but the Free plan cannot use library voices via the API (needs a paid plan, which also covers commercial use). For the moot-court draft I approved the premade Brian voice on the Free plan. Ask me to approve the voice and credits before each new generation. |
