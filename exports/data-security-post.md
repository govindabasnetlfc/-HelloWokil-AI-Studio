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
| Contabo (German company) data-centre infrastructure | Owner confirmed on 28 Dec 2026; site says only "servers in Europe" | Owner's word; not on the public site |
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
