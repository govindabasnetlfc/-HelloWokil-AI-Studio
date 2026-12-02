# ‘प्रत्येक व्यक्ति’ र ‘प्रत्येक नागरिक’ (v2): review draft

- Video: `exports/constitution-rights-reel.mp4` (1080×1920, 30 fps, H.264, 57.3 s; last 180 frames = CTA, no spoken CTA)
- Cover: `exports/constitution-rights-cover.png`
- Composition: `remotion/src/reels/constitution-rights/ConstitutionReel.tsx` (Remotion id `ConstitutionReel`)
- Script: the owner's v2 script, used word for word.
- Voice: ElevenLabs "Ram – Clear", eleven_v4, Starter plan, 817 characters (about 817 credits). eleven_v4 ignored the `speed: 1.1` setting, so the saved audio was sped up 1.08× afterwards with ffmpeg rubberband (pitch kept); silences longer than 0.26 s were shortened and a 0.5 s beat kept after the two questions. Speech: 51.0 s.

## Caption (draft)

संविधानमा ‘प्रत्येक व्यक्ति’ र ‘प्रत्येक नागरिक’, एउटै शब्दले हक कसलाई भन्ने छुट्याउँछ।
पक्राउ परेको व्यक्तिलाई कारण नबताई थुनामा राख्न पाइँदैन (धारा २०(१)), यो हक विदेशी पर्यटकलाई पनि छ।
सार्वजनिक सरोकारको सूचना माग्ने हक (धारा २७) ‘प्रत्येक नागरिकलाई’ दिइएको छ।
यस्तै कानुनी कुरा बुझ्न HelloWokil फलो गर्नुस्।

## Hashtags (draft)

#नेपालकोसंविधान #मौलिकहक #सूचनाकोहक #कानुनीचेतना #HelloWokil #NepalLaw #LegalAwareness

## Sources

नेपालको संविधान (unicode, भाद्र २०८१), नेपाल कानून आयोग: https://lawcommission.gov.np/content/13437/nepal-s-constitution/ (PDF on giwmscdnone.gov.np). Checked 2026-12-02.

| On screen | Official text | PDF page |
| --- | --- | --- |
| धारा २९(१), highlight "प्रत्येक व्यक्तिलाई" (example of ‘प्रत्येक व्यक्ति’) | २९. शोषण विरुद्धको हकः (१) प्रत्येक व्यक्तिलाई शोषण विरुद्धको हक हुनेछ । | 14 |
| धारा २७, highlight "प्रत्येक नागरिकलाई" (example of ‘प्रत्येक नागरिक’, and again in the ward example) | २७. सूचनाको हकः प्रत्येक नागरिकलाई आफ्नो वा सार्वजनिक सरोकारको कुनै पनि विषयको सूचना माग्ने र पाउने हक हुनेछ । तर कानून बमोजिम गोप्य राख्नु पर्ने सूचनाको जानकारी दिन कसैलाई बाध्य पारिने छैन । | 14 |
| धारा २०(१), highlight "कुनै पनि व्यक्तिलाई" | २०. न्याय सम्बन्धी हकः (१) कुनै पनि व्यक्तिलाई पक्राउ भएको कारण सहितको सूचना नदिई थुनामा राखिने छैन । | 10 |

All three are current constitutional text (not proposed changes or court interpretations). Article 20(1) says "कुनै पनि व्यक्तिलाई", not "प्रत्येक व्यक्ति"; the reel shows that wording as it is, and uses Article 29(1) for the "प्रत्येक व्यक्ति" example.

## Points to check before publishing

- Listen for the pronunciation of "धारा बीसअनुसार" and "धारा सत्ताइसअनुसार", and whether the 1.08× read still sounds natural.
- The HelloWokil "ऐन र नियमावली" section is behind login, which is still pending, so the constitution text is shown from the official Law Commission PDF inside the same device frame (after the real HelloWokil search field). Replace it with a real recording of the HelloWokil law section once the demo login works.
- No 6 s split-motion outro exists in the project, so the CTA uses the split-panel fallback (text only, no voice).
