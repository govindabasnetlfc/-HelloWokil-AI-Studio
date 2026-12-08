# HelloWokil launch reel 1: नजिर खोज (draft v4, for review; not published)

v4 (owner's feedback on v3: the logo part didn't match the voice, "helllooo wokil"): the reel now ends with the shared BrandEnding used by every video: the logo sting while the voice says "नजिरदेखि मस्यौदासम्म, एकै ठाउँमा।", "HelloWokil" typing on exactly as the voice says "हेलो वकिल" (soft, confident), then the CTA. The reel's own take is cut in the silence before its old closing line. Length 59.97 s.

v3 (owner's feedback on v2): the voice is now Ananta – authentic Nepali Narrator (eleven_v4, one take, 56.2 s, about 733 credits; the owner chose it and wants it for every video); the tabs deck no longer shows the app's blue sidebar, each card has a glass rim and the deck folds away; the end uses the logo sting (lawyer at his laptop → H and W → "HelloWokil" types on) in 3 s instead of the logo on a white box. Length about 58.7 s.

v2 (owner's feedback on v1: the voice sounded thin and not loud; colours must match the logo; the app looked like one TV frame with motion only inside): colours now come from the official logo (navy, red, white; no gold); every screen is its own card with its own entrance and exit (rise, zoom-in, swing, slide, push; zoom-through, whip, drop); key parts of the real screens lift out magnified on glass cards; the mix is mastered warmer and louder (low-mid warmth, presence, gentle compression, about -13 LUFS). The voice take is the same Prince take; a new voice is waiting for the owner's approval of the credits.

- Video: `exports/launch-najir-reel.mp4` (1080×1920, 30 fps, H.264, about 55 s, re-encoded for phone upload). Post it as a Reel, not a feed post.
- Cover: `exports/launch-najir-cover.png`.
- Composition: `remotion/src/reels/launch-najir/LaunchNajirReel.tsx` (`LaunchNajirReel`).
- Voice: ElevenLabs "Ananta – authentic Nepali Narrator" (`eiNWvXoXBHpg1oOt2CG5`), eleven_v4, Nepali, speed 1.0, stability 0.4, style 0.35; one take as generated (733 characters), no speed or silence edits. (v1–v2 used Prince.) Audio and timestamps: `remotion/public/narration/launch-najir/`.
- Footage: the real HelloWokil app with the demo account, recorded 8 Dec 2026 (`remotion/public/launch-capture/najir`, `najir2`), and the owner's script v2 (`exports/launch-feature-scripts.md`, script 2).

## Caption (draft)

नजिर खोज्न अझै ने.का.प.का भोल्युम पल्टाउँदै हुनुहुन्छ? 📚

HelloWokil मा आफ्नै शब्दमा लेख्नुहोस्, Romanized मा पनि हुन्छ। सर्वोच्च अदालतका ११,००० भन्दा बढी नजिर, बुलेटिनका फैसला र नजिर रत्न एकै खोजमा। नजिर खोल्नासाथ नीति AI को सार, दुई नजिरको तुलना, अनि एक थिचाइमा उद्धरण।

✅ आजै Free Trial सुरु गर्नुहोस्
✅ निःशुल्क Demo बुक गर्नुहोस्: hellowokil.com

#HelloWokil #नजिर #NajirKhoj #NepalLaw #LegalTech #NepalKanoonPatrika #Advocate #LawFirmNepal #NitiAI

## What is shown, and where it comes from

| Claim in the voice | Shown in the app (8 Dec 2026) |
| --- | --- |
| Romanized typing turns into Nepali | Typing "jagga khichola" in the नजिर search becomes "जग्गा खिचोला" as it is typed (`najir/002`–`008`). |
| बोलेरै सोध्नुहोस् | The search box's mic button "बोलेर खोज्नुहोस्" (not used in the recording; the ring only points to it). |
| सर्वोच्च अदालतका एघार हजारभन्दा बढी नजिर | The list says "११०६७ फैसला भेटिए" in सर्वोच्च नजिर (`najir/001-list`). |
| बुलेटिनका फैसला र नजिर रत्न | The tabs बुलेटिन and नजिर रत्न (`najir/028`, `027`). |
| नीति AI ले प्रश्न, ठहर र सिद्धान्त | A judgment's "नीति AI को सार" with the tabs "प्रश्न र ठहर", "सिद्धान्त र कानून" and the ठहर line (`najir/022`). |
| कुन कानून र नजिर उल्लेख भएका छन् | The preview's "उल्लेख भएका कानून र नजिर" (`najir/001-list`). |
| दुई नजिर टिक लगाएर नीति AI मा तुलना | Two judgments ticked (ने.का.प. नि.नं. ८४०० and ८४७६), "नीति AI मा तुलना गर्नुहोस्", and Niti AI reading 15 sources (`najir2/010`–`028`). |
| उद्धरण एक थिचाइमा कपी | The "उद्धरण कपी" button in the preview (`najir2/012`); the click is drawn as a cursor tap. |

The old-way scenes (shelf of NKP volumes, an index page, the "भेटिएन" stamp, the pile, the clock) are illustrations. The index rows on the illustrated page are generic subject words, not a real NKP index.

## To check before publishing

1. Pronunciation (Ananta take): the transcript heard "नेकाबका" for "नेकापका" (the screen shows "ने.का.प.का") and "थिचाईमा"; please listen.
2. The screen shows the demo account's name and the email watermark; the owner said this is fine (demo account).
3. Music bed: reused `public/reels/bir-pharmacy/audio/bed.wav` at a low level.
4. Free Trial: no number of days is said or shown.
