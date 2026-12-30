# HelloWokil | हजुरहरूको डेटा कति सुरक्षित छ? (review notes, not published)

Status: in production, 28 Dec 2026. Script: the owner's brief, narration kept word for word.

## Claim check

| Claim in the script | Source | Status |
| --- | --- | --- |
| Files and backups encrypted | hellowokil.com/en/security, /privacy | Verified (public page) |
| 2FA (authenticator code) | App: सेटिङ → प्रोफाइल → दुई-चरण साइन इन | Verified (app) |
| Passkey (fingerprint, face, PIN) | App: सेटिङ → पासकी | Verified (app) |
| Access Control: who sees, edits, no access | App: भूमिका र अनुमति (छैन / हेर्न मात्र / हेर्ने र बदल्ने per role; per-person reduction) | Verified by role and person; no per-file setting seen, so the diagram shows roles and people |
| Activity log: who, when, what | App: गतिविधि लग (CSV) and सुरक्षा लग ("कसैले मेटाउन सक्दैन") | Verified (app) |
| Screenshot key covers the page | App: "यो पाना ढाकिएको छ", logged in गतिविधि लग; site says a phone camera cannot be stopped | Verified (app) |
| Watermark with viewer name and date | App case pages | Verified (app); real name and email replaced by demo values in footage |
| Not used for AI training; up to 30 days retention by some services | hellowokil.com/en/security | Verified (public page) |
| "Keep this case away from AI" | App case details: "यो मुद्दा AI लाई नदेखाउने" | Verified (app) |
| "विश्वभर प्रयोग हुने, सुरक्षित र भरपर्दो Data Center पूर्वाधार" (provider not named, at the owner's request in v2) | Owner confirmed the provider on 28 Dec 2026; site says "servers in Europe" | Owner's word; wording kept general, no "best" claim |
| Cloudflare protection | Owner confirmed on 28 Dec 2026; not visible in public headers from here | Owner's word; not on the public site |
| Kathmandu data infrastructure, local AI model | Owner's plan | Shown only as "विकासको क्रममा" (dotted lines) |

Not claimed: end-to-end encryption for HelloWokil, a named encryption standard, 100% security, server country.

## Production (v1, 28 Dec 2026)

- Format: landscape 1920×1080, 30 fps, H.264 (the owner asked for landscape mid-production; the brief said 9:16).
- Voice: Viraj – Energetic, Clear Narrator (`FmBhnvP58BK0vz65OOj7`), eleven_v4, one take, the owner's narration word for word, one tone tag `[warm, sincere, calm, conversational]`; 1,047 credits on the ElevenLabs connector account; 135.5 s. Owner approved the take.
- Source: `remotion/src/reels/data-security/` (composition `DataSecurityVideo`, thumbnail `DataSecurityThumb`).
- Real app footage: `remotion/scripts/data-security/record.cjs` replays the real app from the demo account's saved answers (kept outside the repo in `/home/user/hw-private/`); the account holder's name, email and IP addresses are replaced by "Demo Advocate", demo@example.com and dots. Screens: भूमिका र अनुमति, गतिविधि लग, watermarked case page + screenshot cover, sign-in page, 2FA + passkey panel, "यो मुद्दा AI लाई नदेखाउने" switch with the app's own notice.
- Drawn (labelled where they could look real): the law office, the chat-app example ("परिचित उदाहरणका लागि बनाइएको दृश्य"), the upload card ("प्रतीकात्मक दृश्य"), the permission diagram, the infrastructure diagram ("प्रतीकात्मक चित्र मात्र"), server racks, Nepal map (Natural Earth, public domain), future pieces ("विकासको क्रममा", dotted lines).
- Fonts: Noto Sans Devanagari for Nepali; Manrope for English labels (Inter is not in the project; not installed without asking).
- Logos: Contabo, Cloudflare and WhatsApp are named as text only, no logos (trademark use not cleared).
- Sound: short clean effects from `public/sfx/data-security/` under the voice, no music.

## Open questions for the owner

1. The brief asked for 9:16; this is landscape as asked later. A vertical version can be made from the same scenes.
2. Real office footage of a Nepali lawyer was not available; the opening is illustrated.
3. "हजुरको ल फर्ममा दस जना… फाइल दुई जनालाई मात्रै": the app sets access by role and by person (not per file); the diagram shows people, the note says so.
4. Contabo and Cloudflare: the owner's word; not on hellowokil.com. Consider adding them to the public security page.
5. Official logos of Contabo, Cloudflare, WhatsApp: not used; ask before adding.

## Caption draft (for posting; not posted)

हजुरहरूको क्लाइन्टले सुम्पिएको गोप्य कागजात HelloWokil भित्र कसरी सुरक्षित रहन्छ? Encryption, Access Control, Activity Log, 2FA र Passkey, अनि "यो मुद्दा AI लाई नदेखाउने" विकल्प: एउटै कागजातको यात्रा, सरल भाषामा।

थप: hellowokil.com/security

#HelloWokil #LegalTech #NepalLaw #DataSecurity #AdvocateNepal #LawFirmNepal

## v2 (30 Dec 2026), the owner's feedback on v1: "video ta thik xa"

1. 2FA explained step by step. New narration after "…विकल्पहरू राखेका छौँ।" (owner approved): "Two-Factor Authentication खोलेपछि Password हालेर मात्र पुग्दैन। हजुरको फोनको Authenticator App मा केही सेकेन्डमै फेरिरहने ६ अङ्कको कोड पनि हाल्नुपर्छ। त्यसैले Password अरूले थाहा पाए पनि, हजुरको फोनबिना खाता खुल्दैन। र Passkey ले त Password नै टाइप नगरी, फोनको Fingerprint, Face Lock वा PIN बाट सुरक्षित रूपमा Login गर्न मिल्छ।" On screen: sign-in card → the phone's Authenticator with a countdown ring and the code changing → the code typed → signed in; "अरू कोही" with only the password stopped at the code; passkey fingerprint scan with the real पासकी panel. Codes are sample codes.
2. No provider name or country for the data centre: "हाल हामीले विश्वभर प्रयोग हुने, सुरक्षित र भरपर्दो Data Center पूर्वाधार प्रयोग गरिरहेका छौँ।"; on screen "Data Center · विश्वस्तरीय पूर्वाधार". Cloudflare kept.
- Voice: the two paragraphs from "अब कसैले" to "…Cloudflare … छौँ।" re-voiced in the same voice and tag (take-b, 369 credits) and spliced at the pauses before and after (`public/narration/data-security/take-final/`, later recordings shifted by 23.43 s). Length now 2:42.

## v2.1 (30 Dec 2026), the owner's feedback on v2

- "नटाइपी" → "टाइप नगरी"; "फेरिने" → "फेरिरहने"; "औँठाछाप, अनुहार" → "Fingerprint, Face Lock" (the owner prefers the common words, not pure Nepali). Same paragraphs re-voiced again in the same voice (take-c, 375 credits) and spliced at the same pauses (later recordings shifted by 21.51 s). On screen: "Password नै टाइप नगरी", "Fingerprint · Face Lock · PIN", "कोड केही सेकेन्डमै फेरिरहन्छ". Length 2:40.
