# HelloWokil app: settings and features to set up or check before starting (evidence inventory)

How to read the evidence tags:
- **[screen]** = seen on screen in the real app captures (demo account, 23 Dec 2026).
- **[code 9 Dec]** = in the app code saved on 9 Dec 2026 only; it may have changed since.
- **[code 31 Dec]** = in the app's current public JavaScript files, downloaded on 31 Dec 2026 from app.hellowokil.com/assets (static files, no login, no token). This is code, not a screen: a string being there does not prove the screen shows it to every firm.
- **[public]** = public web page or public text, no login.
- No settings page (`/settings`, firm security, members) was ever captured on screen. Every settings item below is therefore code-only until it is recorded with a fresh token.
- The account holder's name shows in the faint watermark of every capture; it is called "account name" here and is not copied.

Main sources (local paths):
- 9 Dec code: `/tmp/claude-0/s/446629060149/scratchpad/appjs/index.js` and `/tmp/claude-0/s/446629060149/scratchpad/appjs/c/*.js` (FirmSettings-BLWCtew3.js, SettingsPage-BaS7OjIC.js, ShareDialog-B6hQGcRd.js, CaseDialogs-B8sc5Z3N.js, caseExtras-DMwUuUrK.js, UploadToFileDialog-By9iF80L.js, caseWorkspace-ut_Jlc_9.js).
- 31 Dec code: `/tmp/claude-0/s/446629060149/scratchpad/livejs/` (index.js = https://app.hellowokil.com/assets/index-Bh9OoaU5.js; Settings-CtM-NMXY.js; securityModel-jjl-tVkW.js; TeamPage-Dtb_QX54.js; FirmSupportCard-DMSPU8nv.js; SettingsPage-C8Zs8VT5.js).
- Legal pages: https://app.hellowokil.com/api/v1/legal/terms and https://app.hellowokil.com/api/v1/legal/privacy (public JSON behind https://app.hellowokil.com/terms and /privacy; saved copies in `/tmp/claude-0/s/446629060149/scratchpad/legalfetch/`).
- Screens: `/home/user/-HelloWokil-AI-Studio/remotion/public/tutorial-capture/` (t_login, t_cases, t_home, t_deep).

---

## Who can change what: the three levels (user, firm admin, HelloWokil platform staff)

### Takeaway
The app has three clear levels: every user has "सेटिङ" (profile, preferences, own security); a firm admin (permission `users.manage`) also gets the firm area (firm details, members, roles, firm security rules, activity log, plan); HelloWokil staff (permission `administration.manage`, "Super Admin") set the platform-wide "सुरक्षा मानक" (security standard) that applies to every firm until the firm sets its own rules, and only some plans may set their own rules.

### Cited Findings
- [code 9 Dec] Footer menu "सेटिङ" (`/settings`, subtitle "खाता र रोजाइ" / "Account and preferences") is for everyone; its second tab "गतिविधि इतिहास" (`/audit`) is hidden for firm admins (`hideFor: users.manage`) — [index.js 9 Dec](/tmp/claude-0/s/446629060149/scratchpad/appjs/index.js)
- [code 9 Dec] Footer menu "फर्म व्यवस्थापन" requires `users.manage` and is hidden for platform staff; its tabs: "मेरो फर्म" (`/firm`), "फर्मको विवरण" (`/firm/settings`), "योजना र भुक्तानी" (`/billing`), "सदस्य र भूमिका" (`/admin/users`), "सुरक्षा" (`/firm/security`), "गतिविधि इतिहास" (`/firm/activity`), "मस्यौदा सूची" (`/admin/drafting`), "मेरो फर्मको उपयोग" (`/admin/usage`). The `/firm/security` page subtitle: "तपाईंको 2FA, साइन इन भएका उपकरण, फर्मका नियम र सुरक्षा लग" ("Your 2FA, signed-in devices, firm rules and the security log") — [index.js 9 Dec](/tmp/claude-0/s/446629060149/scratchpad/appjs/index.js)
- [code 31 Dec] These firm pages now redirect into one Settings page: `/firm/settings` → `/settings#team-firm`, `/firm/security` → `/settings#team-security` (or `#security`), `/firm/activity` → `#team-log`, `/billing` → `#plan` — [index.js 31 Dec](https://app.hellowokil.com/assets/index-Bh9OoaU5.js)
- [code 31 Dec] Settings groups: "मेरो" → "प्रोफाइल र रोजाइ"; for a firm admin (not a solo lawyer) a "फर्म" group with "फर्मको विवरण", "सदस्य", "भूमिका र अनुमति", "गतिविधि लग" (if allowed) and "सुरक्षा". A solo lawyer sees "फर्मको विवरण" only if letterhead is shown to them — [index.js 31 Dec](https://app.hellowokil.com/assets/index-Bh9OoaU5.js)
- [code 31 Dec] Settings sections with their notes: "प्रोफाइल" (नाम, लाइसेन्स नं. र ठेगाना); "रोजाइ" (भाषा, रूपरङ र नेपाली टाइपिङ); "क्रेडिट र उपयोग" (firm members); "योजना र क्रेडिट" (solo only); "लेटरहेड" (solo only); "सुरक्षा" (पासवर्ड र लगइन भएका डिभाइस); and three marked `staffOnly` (shown only with `administration.manage`, i.e. HelloWokil staff for now): "मस्यौदा लेखन", "AI र गोपनीयता", "AI गतिविधि" — [index.js 31 Dec](https://app.hellowokil.com/assets/index-Bh9OoaU5.js)
- [code 9 Dec] Platform page "सुरक्षा मानक" (HelloWokil Super Admin, `/admin/settings`): "हरेक फर्मको सुरक्षा नियमको मानक। फर्मले आफ्नै नियम नराखेसम्म यही लागू हुन्छ।" ("The standard for every firm's security rules. It applies until a firm sets its own."); "कुन योजनाले आफ्नै नियम राख्न पाउने:" ("Which plans may set their own rules:"); "फर्मले आफ्नो सङ्ख्या यही दायराभित्र राख्न सक्छ।" — [SettingsPage-BaS7OjIC.js](/tmp/claude-0/s/446629060149/scratchpad/appjs/c/SettingsPage-BaS7OjIC.js)
- [code 31 Dec] Roles: "भूमिकाको पहुँच Hello Wokil ले मिलाउँछ। एक जनाको पहुँच घटाउन उहाँको नाम खोल्नुहोस्:" ("Hello Wokil sets what a role grants. To narrow one person's access, open their name") and "भूमिकाले दिएभन्दा बढी दिन मिल्दैन, घटाउन मात्र मिल्छ।" — [TeamPage-Dtb_QX54.js](https://app.hellowokil.com/assets/TeamPage-Dtb_QX54.js)
- [code 9 Dec] Firm-level messages: "यो फर्मको प्रशासकले मात्र बदल्न सक्छ।" ("Only the firm admin can change this.") on firm details and on "मुद्दा कसले देख्ने" — [FirmSettings-BLWCtew3.js](/tmp/claude-0/s/446629060149/scratchpad/appjs/c/FirmSettings-BLWCtew3.js)

### Inferences
- For the video: "आफैँ गर्ने" (each lawyer) = profile, language, own 2FA/passkey, password, devices, reminders, calendar link. "फर्मको प्रशासकले गर्ने" = firm details/letterhead, members and roles, case visibility, firm security rules, data export, support access, plan. "HelloWokil टिमको" = platform security standard, which plans get own rules, role definitions.
- Because the 31 Dec code moved the firm pages into Settings, any screen recorded for the video must be recorded fresh; 9 Dec menu names ("फर्म व्यवस्थापन") may no longer be what users see.

### Gaps
- The names of the roles a firm can give (e.g. admin, lawyer, assistant) were not found as readable labels in the saved code.
- Which plans may set their own security rules: the list is filled from data at run time, not in the code.
- No screenshot of any settings page exists.

---

## Account security: 2FA, passkey, password rules, new-device email, auto sign-out, WhatsApp login link

### Takeaway
Each user turns on his own 2FA (Authenticator app code, with recovery codes) and can add a passkey; the firm admin can make 2FA compulsory for all members, turn on the new-device email, and set auto sign-out; "चुहिएका पासवर्ड रोक्ने", recovery-code count, code wait time and wrong-password lockout numbers appear only in the HelloWokil platform standard. The WhatsApp "Login Link" is only for Free Trial requests, not an ordinary sign-in method.

### Cited Findings
- [code 9 Dec] Sign-in 2FA step: label "२-चरणीय सुरक्षा कोड (2FA)" "· 6-digit or Recovery Code", placeholder "१२३४५६ वा रिकभरी कोड", button "प्रमाणित गरी लगइन गर्नुहोस्"; error "यो कोड मिलेन। Authenticator एपको ६-अंकको कोड वा रिकभरी कोड हाल्नुहोस्।"; time-out "२-चरणीय समय सकियो। कृपया फेरि पासवर्ड हालेर लगइन गर्नुहोस्।" — [index.js 9 Dec](/tmp/claude-0/s/446629060149/scratchpad/appjs/index.js)
- [code 31 Dec] User Settings › सुरक्षा rows: "पासवर्ड" ("बलियो पासवर्ड राख्नुहोस्"), "खुला भएका यन्त्र", "दुई चरणको लगइन" with states "चालु: खाता सुरक्षित" / "बन्द: चालु गर्नुहोस्" — [Settings-CtM-NMXY.js](https://app.hellowokil.com/assets/Settings-CtM-NMXY.js)
- [code 31 Dec] Passkey: section "पासकी", text "पासवर्ड नटाइपी, यही फोन वा कम्प्युटरको औँठाछाप, अनुहार वा PIN ले साइन इन गर्नुहोस्। पासकी अनुमान गर्न वा नक्कली पानाले चोर्न मिल्दैन।", button "यो उपकरणमा पासकी थप्नुहोस्", "यो ब्राउजरमा पासकी चल्दैन।" — [Settings-CtM-NMXY.js](https://app.hellowokil.com/assets/Settings-CtM-NMXY.js)
- [code 9 Dec and 31 Dec] If the firm rule requires 2FA and the user has not set it up, the app sends the user to `/settings#security` (current code also checks `required_by_firm`) — [index.js 9 Dec](/tmp/claude-0/s/446629060149/scratchpad/appjs/index.js); [index.js 31 Dec](https://app.hellowokil.com/assets/index-Bh9OoaU5.js)
- [code 31 Dec] Firm security rules (firm admin, `#team-security`), exact labels and hints: "सबै सदस्यलाई 2FA अनिवार्य" — "नराखेका सदस्यले अर्को पटक साइन इन गर्दा सुरु गर्नुपर्छ।"; "नयाँ उपकरणमा साइन इन हुँदा इमेल" — "सदस्यलाई इमेल जान्छ। "म होइन" थिचे सबै ठाउँबाट साइन आउट हुन्छ र तपाईंलाई चेतावनी आउँछ।"; "केही नचलाए आफैँ साइन आउट" (minutes) — "साझा कम्प्युटरमा छोडिएको खाता अरूले नचलाऊन्।" — [securityModel-jjl-tVkW.js](https://app.hellowokil.com/assets/securityModel-jjl-tVkW.js)
- [code 9 Dec] Platform-standard-only items (not in the firm rule list): "चुहिएका पासवर्ड रोक्ने" — "नयाँ पासवर्ड चुहिएका पासवर्डको सूचीमा भए राख्न दिँदैन। पासवर्ड आफैँ कतै पठाइँदैन।"; "रिकभरी कोड कतिवटा" (allowed range 6–20); "साइन इन कोड कति मिनेट पर्खने" (2–15); "गलत कोड कति पटकसम्म" (3–10); "गलत पासवर्ड कति पटकपछि रोक्ने" (3–20); "गलत पासवर्डपछि कति मिनेट रोक्ने" (1–1440); ""म होइन" लिङ्क कति घण्टा चल्ने" (1–720). Summary chips "2FA सबैलाई अनिवार्य" / "2FA आफ्नो इच्छामा". Warning: "सुरक्षित गरेपछि आफ्नै नियम नराखेका फर्मका सबैले अर्को पटक 2FA सुरु गर्नुपर्छ, तपाईं पनि।" — [SettingsPage-BaS7OjIC.js](/tmp/claude-0/s/446629060149/scratchpad/appjs/c/SettingsPage-BaS7OjIC.js)
- [code 9 Dec] Sign-in messages: "धेरै पटक गलत पासवर्ड हालियो। {n} मिनेटपछि फेरि प्रयास गर्नुहोस्।"; "केही समय नचलाएकाले खाता आफैँ साइन आउट भयो। फेरि लगइन गर्नुहोस्।"; "पासवर्ड बिर्सनुभयो? फर्मको प्रशासकले तपाईंलाई नयाँ लिङ्क पठाउन सक्छ।"; "यो खाता बन्द गरिएको छ। आफ्नो फर्मको प्रशासकसँग सम्पर्क गर्नुहोस्।" — [index.js 9 Dec](/tmp/claude-0/s/446629060149/scratchpad/appjs/index.js)
- [screen] Login page: fields "इमेल · Email", "पासवर्ड · Password", link "पासवर्ड बिर्सनुभयो?", buttons "लगइन गर्नुहोस्" and "Free Trial १० दिन" — [t_login/capture.json](/home/user/-HelloWokil-AI-Studio/remotion/public/tutorial-capture/t_login/capture.json)
- [code 9 Dec] WhatsApp link is part of the Free Trial request: after the form, "बधाई छ! तपाईंको Trial Request दर्ता भयो" / "हाम्रो Team ले केही मिनेटमै तपाईंको WhatsApp मा Direct Login Link पठाउनेछ।" and button "WhatsApp मा Login Link माग्नुहोस्" (opens wa.me/9779861516631, a different number from the 9823946988 used on the website and in the terms) — [index.js 9 Dec](/tmp/claude-0/s/446629060149/scratchpad/appjs/index.js)
- [public] Terms §1: "एउटा खाता एउटै व्यक्तिको हो; फर्मभित्र पनि पासवर्ड बाँड्न पाइँदैन।" and "खाताबाट भएको काम तपाईंकै मानिन्छ।" — [Terms v1](https://app.hellowokil.com/api/v1/legal/terms)
- [public] Privacy §1 and §8: "तपाईंको खाताको पासवर्ड बिगारेर (hash गरेर) मात्र राखिन्छ, हामी पनि पढ्न सक्दैनौँ।"; "HTTPS, इन्क्रिप्टेड फाइल र दुई-चरण लगइन (2FA) प्रयोग गरिन्छ" — [Privacy v1](https://app.hellowokil.com/api/v1/legal/privacy)

### Inferences
- The UI uses three names for the same thing: "२-चरणीय सुरक्षा कोड (2FA)" (sign-in), "दुई चरणको लगइन" (Settings, 31 Dec) and "2FA" (firm rule). A video should show whichever the current screen shows.
- "Never share the password inside the firm" is a real rule from the terms, not only advice.
- The 2FA code is from an Authenticator app (TOTP), not SMS; no SMS/email OTP option was found.

### Gaps
- The 2FA setup screen (QR code, how many recovery codes the user gets) was not found in saved code or screens; the number depends on the platform setting.
- No ordinary "WhatsApp login" for existing users was found in the 31 Dec main bundle (the trial text was not found there; it may be in another chunk).
- No standard values (e.g. how many minutes before auto sign-out) were found; they come from the server.

---

## Profile, firm details, letterhead, language and office details

### Takeaway
Each lawyer's name, Bar Council licence number and address (Settings › प्रोफाइल) go into the margin note of drafts; the firm's name, logo, registration/PAN, address and contact (फर्मको विवरण, firm admin only) make the letterhead on letters such as legal notices, not on court filings. "कार्यालय समय र ठेगाना" and "फर्मले सम्पर्क गर्ने बाटो" are HelloWokil's own support details set by platform staff, not a firm setting.

### Cited Findings
- [code 9 Dec] Firm details: "फर्मको विवरण" — "कानूनी सूचना जस्ता पत्रको लेटरहेड यहीँबाट आउँछ।"; card: "कानूनी सूचना जस्ता चिठीको माथि लेटरहेडमा जान्छ। अदालतमा बुझाउने कागजमा लेटरहेड राखिँदैन, अदालतको नियमले पाना तोकेको हुन्छ।"; fields "फर्मको नाम", "दर्ता नं. / PAN", "ठेगाना" (e.g. "बबरमहल, काठमाडौं"), "फोन", "इमेल", "वेबसाइट"; logo "PNG, JPEG वा WebP, ५१२ KB सम्म। सेतो पृष्ठभूमिमा राम्रो देखिने।"; preview "लेटरहेड यस्तो देखिन्छ"; "यो फर्मको प्रशासकले मात्र बदल्न सक्छ।" — [FirmSettings-BLWCtew3.js](/tmp/claude-0/s/446629060149/scratchpad/appjs/c/FirmSettings-BLWCtew3.js)
- [code 9 Dec] "तपाईंको नाम, लाइसेन्स नं. र ठेगाना" — "मस्यौदाको किनाराको टिप्पणीमा जाने यी विवरण अब सेटिङ › प्रोफाइलमा मिलाउनुहोस्।" — [FirmSettings-BLWCtew3.js](/tmp/claude-0/s/446629060149/scratchpad/appjs/c/FirmSettings-BLWCtew3.js)
- [code 9 Dec] Menu subtitle for firm details: "लेटरहेड र प्रमाणपत्र नं." ("Letterhead and your licence details") — [index.js 9 Dec](/tmp/claude-0/s/446629060149/scratchpad/appjs/index.js)
- [code 31 Dec] Profile row "बार काउन्सिल लाइसेन्स नं." with empty state "अझै राखिएको छैन"; firm name now in two fields "फर्मको नाम (नेपाली)" and "फर्मको नाम (अंग्रेजी)"; logo "मेनुको माथि र लेटरहेडमा देखिन्छ।" with a crop tool "लोगो मिलाउनुहोस्" — [Settings-CtM-NMXY.js](https://app.hellowokil.com/assets/Settings-CtM-NMXY.js)
- [code 31 Dec] "रोजाइ" / "देखिने तरिका": "भाषा", "गाढा रङ" (राति आँखालाई सजिलो), "अक्षरको साइज" (सामान्य / ठूलो / अझ ठूलो), "माउस राख्दा मेनु खुल्ने", "टाइप गर्ने तरिका" — [Settings-CtM-NMXY.js](https://app.hellowokil.com/assets/Settings-CtM-NMXY.js)
- [screen] Language switch "ने" / "EN" in the top bar and on the login page — [t_login/capture.json](/home/user/-HelloWokil-AI-Studio/remotion/public/tutorial-capture/t_login/capture.json); [t_cases/031-sync-open.png](/home/user/-HelloWokil-AI-Studio/remotion/public/tutorial-capture/t_cases/031-sync-open.png)
- [code 9 Dec] "फर्मले सम्पर्क गर्ने बाटो" (`support_phone`, `support_whatsapp`, `support_email`), "कार्यालय समय र ठेगाना", "तिर्ने तरिका", "रसिदमा जाने विवरण" are on the Super Admin page "सम्पर्क र भुक्तानी विवरण" (`/admin/settings`, "How firms reach you") — [SettingsPage-BaS7OjIC.js](/tmp/claude-0/s/446629060149/scratchpad/appjs/c/SettingsPage-BaS7OjIC.js); [index.js 9 Dec](/tmp/claude-0/s/446629060149/scratchpad/appjs/index.js)
- [public] Terms §1: "साँचो नाम, मोबाइल, इमेल र वकिल नम्बर दिनुपर्छ।"; Privacy §2: details are matched "बार काउन्सिलको सूचीसँग" — [Terms v1](https://app.hellowokil.com/api/v1/legal/terms); [Privacy v1](https://app.hellowokil.com/api/v1/legal/privacy)

### Inferences
- Before drafting, a lawyer should fill profile (name, licence no., address) and the firm admin should fill firm details and logo; otherwise the margin note and letterhead will be blank or wrong.
- Office hours are not a firm setting, so the video should not say "set your office hours".

### Gaps
- Whether the margin note also uses the firm's registration no. was not checked on a real draft.

---

## Team: members, roles, invitations, who sees a case, activity history, support access

### Takeaway
The firm admin adds members ("सदस्य थप्नुहोस्" / "निम्तो पठाउनुहोस्", login link by email), sets each member's role and can only narrow it, can set a monthly credit limit per member, can switch an account off, and chooses "केसमा तोकिएकाले मात्र देख्ने" so only people on a case (and admins) see it. HelloWokil support can look inside a firm only for the hours the firm allows, read-only.

### Cited Findings
- [code 31 Dec] Team page: "सदस्य थप्नुहोस्", "नयाँ सदस्य", "भूमिका", "निम्तो पठाउनुहोस्", "खाता बन्यो। लगइन लिङ्क इमेलमा पठाइयो।" (or "इमेल पठाउन मिलेन, यो लिङ्क आफैँ पठाउनुहोस्:"), "लगइन लिङ्क फेरि पठाउनुहोस्", "सिट थप्नुहोस्", "भूमिका र अनुमति" — "हरेक भूमिकाले के हेर्न र बदल्न पाउँछ", "आफ्नै भूमिका यहाँबाट बदलिँदैन।", "यो महिना {used} क्रेडिट प्रयोग भयो। सीमा पुगेपछि यो सदस्यको AI काम रोकिन्छ।", "खाता बन्द गर्नुहोस्" — "यो सदस्यले लगइन गर्न सक्दैन। मुद्दा र मस्यौदा फर्ममै रहन्छन्। पक्का?" — [TeamPage-Dtb_QX54.js](https://app.hellowokil.com/assets/TeamPage-Dtb_QX54.js)
- [code 9 Dec] Members list subtitle: "तपाईंको फर्मका खाता, भूमिका र पासवर्ड लिङ्क"; "2FA छ" / "2FA छैन" badges per member — [index.js 9 Dec](/tmp/claude-0/s/446629060149/scratchpad/appjs/index.js)
- [code 9 Dec and 31 Dec] "मुद्दा कसले देख्ने" — toggle "केसमा तोकिएकाले मात्र देख्ने"; on: "खुला: मुद्दा, यसका मस्यौदा र टिप्पणी त्यस मुद्दामा तोकिएका सदस्य र फर्मका प्रशासकले मात्र देख्छन्।"; off: "बन्द: फर्मका सबैले सबै मुद्दा र मस्यौदा देख्छन्।"; "यो फर्मको प्रशासकले मात्र बदल्न सक्छ।" — [FirmSettings-BLWCtew3.js](/tmp/claude-0/s/446629060149/scratchpad/appjs/c/FirmSettings-BLWCtew3.js); [Settings-CtM-NMXY.js](https://app.hellowokil.com/assets/Settings-CtM-NMXY.js)
- [code 9 Dec] Case list hints: "तपाईं सदस्य भएका मुद्दा मात्र: आफ्नो काम एकै ठाउँमा।"; "फर्म प्रशासन वा सिनियर वकिलले तपाईंलाई मुद्दाको जिम्मेवारी दिएपछि यहाँ देखिनेछ।"; "यो मुद्दा भेटिएन, वा तपाईं यसको सदस्य हुनुहुन्न।" — [caseWorkspace-ut_Jlc_9.js](/tmp/claude-0/s/446629060149/scratchpad/appjs/c/caseWorkspace-ut_Jlc_9.js)
- [screen] Case list filter "मेरा" / "फर्मका सबै" — [t_cases/capture.json](/home/user/-HelloWokil-AI-Studio/remotion/public/tutorial-capture/t_cases/capture.json)
- [code 9 Dec] Activity: "गतिविधि इतिहास"; "मेरो फर्मको उपयोग" — "फर्मका सदस्यले कति समय, कुन काममा, कहिले चलाए"; the app sends usage "beats" (idle after 180 s, reading idle 600 s) — [index.js 9 Dec](/tmp/claude-0/s/446629060149/scratchpad/appjs/index.js)
- [code 31 Dec] "AI गतिविधि" — "मुद्दा सहायक वा मुद्दाको पेजबाट तपाईंको हुन्छ पछि सुरक्षित भएका काम: कसले, के, कहिले, कहाँबाट, र के बदलियो। पछिल्लो ९० दिन।" (section is `staffOnly` for now) — [Settings-CtM-NMXY.js](https://app.hellowokil.com/assets/Settings-CtM-NMXY.js)
- [code 31 Dec] Support access card "Hello Wokil सहयोग पहुँच": "बन्द छ। तपाईंले नदिएसम्म Hello Wokil ले पनि फर्मभित्र हेर्न सक्दैन। समस्या पर्दा मात्र खोल्नुहोस्।"; "{h} घण्टा खोल्नुहोस्"; request "Hello Wokil ले हेर्न अनुमति मागेको छ।" with "{h} घण्टा दिनुहोस्" / "दिन्न"; "Hello Wokil को सहयोग टोलीले तपाईंको फर्म हेर्न सक्छ, केही बदल्न सक्दैन।"; "अहिले नै बन्द गर्नुहोस्"; "उहाँहरूले के हेरे गतिविधि इतिहासमा हेर्नुहोस्" — [FirmSupportCard-DMSPU8nv.js](https://app.hellowokil.com/assets/FirmSupportCard-DMSPU8nv.js)
- [code 9 Dec] Bell notice "Hello Wokil ले फर्म हेर्ने अनुमति माग्यो"; platform range for support access 1–168 hours ("फर्मले सहयोग टोलीलाई दिने पहुँच कति घण्टा चल्ने") — [index.js 9 Dec](/tmp/claude-0/s/446629060149/scratchpad/appjs/index.js); [SettingsPage-BaS7OjIC.js](/tmp/claude-0/s/446629060149/scratchpad/appjs/c/SettingsPage-BaS7OjIC.js)
- [public] Privacy §3: staff open documents only "(क) तपाईंको फर्मले सहायताका लागि समय तोकेर अनुमति दिएमा (पढ्न मात्र मिल्छ; तोकेको समय सकिएपछि आफैँ बन्द हुन्छ, र फर्मलाई सूचना जान्छ), (ख) अदालतको आदेश वा कानूनबमोजिम अनुसन्धान अधिकारीको लिखित माग भएमा, (ग) खाता चोरी वा सेवा अवरोध हुनबाट रोक्न अति आवश्यक भएमा।" — [Privacy v1](https://app.hellowokil.com/api/v1/legal/privacy)

### Inferences
- A good pre-onboarding checklist item: decide "मुद्दा कसले देख्ने" before adding cases, and give juniors only the role they need.
- Members should know that usage time and actions are logged (activity log, usage page, privacy §1 "लगइन समय, IP र प्रयोगको रेकर्ड").

### Gaps
- Default value of "केसमा तोकिएकाले मात्र देख्ने" (on or off for a new firm) is not in the code.
- Role names and their exact permissions are set by HelloWokil on the server; not visible in code.

---

## Confidential documents: watermark, strict guard, screenshot and download logs, daily limit

### Takeaway
These are firm security rules (firm admin, under the platform standard), not personal settings: a faint name-and-date stamp on confidential pages, a strict guard that covers the screen on screenshot and blocks copy, print and inspect tools, logs for screenshot attempts and many downloads, and a daily limit on full documents per member. The watermark is visibly on in the demo firm's captures.

### Cited Findings
- [code 31 Dec] Firm rule list (label — hint): "गोप्य पानामा नाम र मितिको छाप" — "हेर्ने व्यक्तिको नाम, इमेल र मिति पानामा मधुरो देखिन्छ।"; "कडा सुरक्षा चलाउने" — "गोप्य पानामा यी रोक चल्छन्: स्क्रिनसट गर्दा पाना ढाक्ने, कपी, प्रिन्ट र ब्राउजरको जाँच उपकरण।"; "स्क्रिनसट प्रयास लगमा राख्ने" — "PrintScreen वा प्रिन्ट थिच्दा सुरक्षा लगमा आउँछ।"; "धेरै डाउनलोड लगमा राख्ने" — "छोटो समयमा धेरै फाइल डाउनलोड भए सुरक्षा लगमा आउँछ।"; "एक जनाले दिनमा पूरा खोल्ने कागजात" — "नाघेपछि त्यो दिन पहिलो पाना मात्र देखिन्छ, र त्यो खाता राति १२ बजेसम्म रोकिन्छ। सदस्यको पानाबाट तपाईं अघि नै खोल्न सक्नुहुन्छ।"; "कति डाउनलोडलाई धेरै मान्ने", "कति मिनेटभित्र" — [securityModel-jjl-tVkW.js](https://app.hellowokil.com/assets/securityModel-jjl-tVkW.js)
- [code 9 Dec] Older labels on the platform standard: "गोप्य पानामा वाटरमार्क", "कडा सुरक्षा: कपी र प्रिन्ट रोक्ने", "स्क्रिनसट प्रयास लगमा राख्ने", "धेरै डाउनलोड लगमा राख्ने", "एक दिनमा पूरा खोल्न मिल्ने कागजात" — [SettingsPage-BaS7OjIC.js](/tmp/claude-0/s/446629060149/scratchpad/appjs/c/SettingsPage-BaS7OjIC.js)
- [code 9 Dec] Guard cover text: "गोप्य कागजात सुरक्षा मोड सक्रिय छ" / "स्क्रिनसट वा विन्डो बाहिर जाँदा गोप्य विवरण सुरक्षित राख्न स्क्रिन ढाकिएको छ। फर्कन यहाँ थिच्नुहोस्।"; the stamp text is "name · email · date"; the guard runs only on pages in the firm's `confidential_areas` (areas by route, e.g. cases, drafts, firm, settings, dashboard); Ctrl/Cmd+P is blocked and logged as `security.print_blocked`, PrintScreen as `security.screenshot_attempt`, copy as `security.copy_blocked` — [index.js 9 Dec](/tmp/claude-0/s/446629060149/scratchpad/appjs/index.js)
- [code 9 Dec] Daily limit message to a member: "आज धेरै फैसला र कानून खोलिएकाले यो खाता आज राति १२ बजेसम्म रोकिएको छ। फर्मको प्रशासकले अहिले नै खोल्न सक्नुहुन्छ।" — [index.js 9 Dec](/tmp/claude-0/s/446629060149/scratchpad/appjs/index.js)
- [screen] The 23 Dec captures show a faint diagonal stamp "account name · 2026-12-23" across the page (e.g. calendar and case pages) — [t_cases/031-sync-open.png](/home/user/-HelloWokil-AI-Studio/remotion/public/tutorial-capture/t_cases/031-sync-open.png); [t_cases/028-send-open.png](/home/user/-HelloWokil-AI-Studio/remotion/public/tutorial-capture/t_cases/028-send-open.png)
- [public] Terms §5 forbids bots/scrapers and "एकै पटक धेरै डाउनलोड गर्न"; "हामी असामान्य प्रयोग स्वचालित रूपमा पत्ता लगाउँछौँ र रेकर्ड राख्छौँ।" — [Terms v1](https://app.hellowokil.com/api/v1/legal/terms)

### Inferences
- The guard cannot stop a phone camera; the video should say it "covers the screen and logs attempts", not "prevents all screenshots".
- The watermark carries the viewer's email (CLAUDE.md notes the email was removed from captures afterwards), so any footage of confidential pages needs that blur.

### Gaps
- Which areas are confidential by default, and the default values of the rules, come from the server.
- No capture of the strict-guard cover or the security log screen exists.

---

## Data: export, deletion, archive, plan and credits

### Takeaway
A firm admin can make one ZIP of "फर्मको सबै डाटा" (clients, cases with dates, parties and notes, all drafts as Word, case files, member list and security log); members' own notes and Niti AI chats are not in it. Deleted or archived cases are kept 15 days. The current code adds a "delete all firm data" request that goes to HelloWokil. When a plan ends, AI work stops but cases, papers and drafts stay readable and downloadable.

### Cited Findings
- [code 9 Dec and 31 Dec] "फर्मको सबै डाटा" — "एउटै ZIP मा: सेवाग्राही, मुद्दा र तिनका मिति, पक्ष र नोट, सबै मस्यौदा (Word मा), मुद्दाका कागजात, सदस्यको सूची र सुरक्षा लग।"; "डाटा फर्मकै हो। हरेक सदस्यको आफ्नै नोट्स र नीति AI सँगको कुराकानी यसमा पर्दैनन्।"; "निकालेको कुरा सुरक्षा लगमा लेखिन्छ।"; buttons "ZIP बनाउनुहोस्" → "ZIP लिनुहोस्"; "अर्को प्रशासकले अहिले नै बनाउँदै हुनुहुन्छ।"; "पछिल्लो पटक ${n} मा ${i}ले निकाल्नुभयो" — [FirmSettings-BLWCtew3.js](/tmp/claude-0/s/446629060149/scratchpad/appjs/c/FirmSettings-BLWCtew3.js); [Settings-CtM-NMXY.js](https://app.hellowokil.com/assets/Settings-CtM-NMXY.js)
- [code 31 Dec] "फर्मको डाटा मेटाउन अनुरोध गर्नुहोस्" — "यो अनुरोध Hello Wokil मा जान्छ। हामी तपाईंसँग पक्का गरेपछि फर्मका मुद्दा, सेवाग्राही, मस्यौदा, फाइल र सदस्यका खाता मेटिन्छन्, र फर्काउन मिल्दैन। पहिले माथिबाट ZIP लिनुहोस्।" — [Settings-CtM-NMXY.js](https://app.hellowokil.com/assets/Settings-CtM-NMXY.js)
- [screen] Case list button "मेटाइएका मुद्दा (१५ दिनसम्म राखिन्छ)" — [t_cases/capture.json](/home/user/-HelloWokil-AI-Studio/remotion/public/tutorial-capture/t_cases/capture.json)
- [code 9 Dec] Archive: "१५ दिनभित्र "आर्काइभ" बाट फिर्ता ल्याउन मिल्छ; त्यसपछि यसका नोट, मिति, पक्ष र कागजात स्थायी रूपमा हटाइन्छ। मस्यौदाहरू भने रहन्छन्।" — [caseExtras-DMwUuUrK.js](/tmp/claude-0/s/446629060149/scratchpad/appjs/c/caseExtras-DMwUuUrK.js)
- [code 9 Dec] Plan ended: "तपाईंको योजना सकियो"; "AI को काम (मस्यौदा, अनुसन्धान, नीति AI) अहिले रोकिएको छ"; "मुद्दा, पात्रो, कागजात, मस्यौदा र नोट हेर्न, सम्पादन गर्न र डाउनलोड गर्न मिल्छ"; for members: "फर्मका प्रशासकले योजना छानेपछि सबै फेरि खुल्छ।" Credits: "मेरो क्रेडिट", "फर्मको क्रेडिट", "क्रेडिट कसरी चल्छ"; before AI work "यो मस्यौदामा बढीमा {n} क्रेडिट लाग्छ। जति काम भयो त्यति मात्र काटिन्छ। बनाउने?" — [index.js 9 Dec](/tmp/claude-0/s/446629060149/scratchpad/appjs/index.js)
- [screen] Top bar shows a credit counter ("२८ प्रयोग") — [t_cases/031-sync-open.png](/home/user/-HelloWokil-AI-Studio/remotion/public/tutorial-capture/t_cases/031-sync-open.png)
- [public] Terms §6: "परीक्षण ७ दिनको हुन्छ"; "योजनाको क्रेडिट महिनाभित्र प्रयोग नभए सकिन्छ; किनेको क्रेडिट किनेको मितिले ३० दिनसम्म चल्छ; AI को काम असफल भए क्रेडिट फर्किन्छ। योजना सकिएपछि नयाँ काम रोकिन्छ, तर आफ्नो कागज हेर्न र डाउनलोड गर्न मिल्छ।" — [Terms v1](https://app.hellowokil.com/api/v1/legal/terms); contradicted by the login button "Free Trial १० दिन" [screen, 23 Dec] — [t_login/capture.json](/home/user/-HelloWokil-AI-Studio/remotion/public/tutorial-capture/t_login/capture.json)
- [public] Privacy §5 and §7: on account closure all details are deleted "ब्याकअपबाट पनि" except legally required records (payment, tax); users may "हेर्न, सच्याउन, डाउनलोड गर्न, खाता बन्द गर्न र मेटाउन माग गर्न" and withdraw consent — [Privacy v1](https://app.hellowokil.com/api/v1/legal/privacy)

### Inferences
- Good checklist item: the admin should know where "ZIP बनाउनुहोस्" is, and individual lawyers should know their own notes and Niti AI chats are not part of the firm ZIP.
- The trial length is inconsistent (7 days in terms, 10 days on the login button); the video should not state a number until HelloWokil confirms.

### Gaps
- The exact permission check for export (firm admin vs any member) was not isolated in code; the card's messages refer to "प्रशासक".
- How a single member downloads his own notes and Niti AI chats was not found (the homepage says drafts and notes download as Word).

---

## Calendar sync, reminders, push notifications and courts without automatic पेशी

### Takeaway
On screen, "पेशी पात्रो" has a "Google / फोन पात्रो" button that links all upcoming पेशी, तारेख and म्याद to Google or the phone calendar once, or downloads a one-time .ics file. The current Settings adds three reminder switches. Push needs the browser's permission (and on iPhone, Add to Home Screen first). For some courts the पेशी does not come by itself, and the lawyer must type the date from the notice or slip.

### Cited Findings
- [screen] Dialog "पेशी फोनको पात्रोमा (Google / फोन)": "पेशी आफैँ पात्रोमा आउने" — "तपाईंका मुद्दाका सबै आउने पेशी, तारेख र म्याद Google Calendar वा फोनको पात्रोमा आफैँ अपडेट भइरहन्छन्। एकपटक जोडे पुग्छ।" button "पात्रोमा जोड्नुहोस्"; "एकपटकको .ics फाइल डाउनलोड" — "नजोडी पनि आउने १ वर्षका पेशीको फाइल डाउनलोड गरेर कुनै पनि पात्रोमा हाल्न सक्नुहुन्छ।" button ".ics फाइल डाउनलोड गर्नुहोस्" — [t_cases/031-sync-open.png](/home/user/-HelloWokil-AI-Studio/remotion/public/tutorial-capture/t_cases/031-sync-open.png)
- [code 31 Dec] Settings "मेरो डाटा" › "पात्रो जोड्ने" ("Google, फोनको पात्रो"); reminders "सम्झाउने": "बिहान ७ बजे" — "आज र भोलिका मिति, इमेलमा"; "७ र ३ दिन अघि मितिको सूचना" — "बिहान ७ बजे, घण्टीमा। म्यादको १ दिन अघि पनि"; "पेशीको अघिल्लो दिन" — "साँझ ६ बजे, इमेलमा" — [Settings-CtM-NMXY.js](https://app.hellowokil.com/assets/Settings-CtM-NMXY.js)
- [code 9 Dec] Push (in the bell): "यो फोन वा कम्प्युटरमा पनि सूचना पाउनुहोस्, app बन्द हुँदा पनि।"; "यो browser ले सूचना रोकेको छ। Browser को सेटिङमा यो साइटलाई Notifications अनुमति दिनुहोस्।"; "iPhone मा: Share › Add to Home Screen गरेर त्यहाँबाट app खोल्नुहोस्, अनि यहाँ खोल्नुहोस्।" — [index.js 9 Dec](/tmp/claude-0/s/446629060149/scratchpad/appjs/index.js)
- [code 9 Dec] Add-date dialog "के राख्ने?": "अदालतले तोकेको पेशी" — "यो अदालतको पेशी आफैँ आउँदैन · सूचना वा पर्चामा भएको मिति लेख्नुहोस्" (shown only for courts without automatic hearings); "अदालतले दिएको अर्को तारेख" — "तारेख पर्चामा लेखिएको मिति · पेशी अदालतबाट आफैँ आउँछ"; "म्याद" — [CaseDialogs-B8sc5Z3N.js](/tmp/claude-0/s/446629060149/scratchpad/appjs/c/CaseDialogs-B8sc5Z3N.js)
- [screen] Login page claim: "मुद्दा नं. हाल्नुहोस्; अदालतको पेशी सूचीबाट पेशी, तारेख र म्याद आफैँ आउँछ।" — [t_login/capture.json](/home/user/-HelloWokil-AI-Studio/remotion/public/tutorial-capture/t_login/capture.json); qualified by Terms §2 "पेशी र तारेख अदालतको सूचीबाट आउँछ; म्याद नछुटाउने जिम्मा वकिलकै हो।" — [Terms v1](https://app.hellowokil.com/api/v1/legal/terms)

### Inferences
- Checklist item: connect the calendar once, allow notifications in the browser (iPhone: Add to Home Screen first), and for courts marked "आफैँ आउँदैन" enter the date from the tarikh slip yourself.
- The app's own terms put deadline responsibility on the lawyer, which is a fair line for the video.

### Gaps
- Which courts are without automatic hearings is decided by data at run time; no list found.
- Whether the reminder switches are on by default is not in the code.

---

## Adding cases and clients, and sending messages to clients (consent?)

### Takeaway
Cases can be added one at a time by court and number, by party name if the number is unknown, or many at once. The "सेवाग्राहीलाई पठाउनुहोस्" dialog prepares a message (case no., parties, next date, lawyer's name) and opens SMS, WhatsApp or Viber or copies it; no consent question or notice appears. HelloWokil's terms place client consent and confidentiality on the lawyer.

### Cited Findings
- [screen] Add-case dialog: "एउटा" / "धेरै एकैचोटि", "अदालत छान्नुहोस्", "नम्बर अर्कै ढाँचामा छ? एउटै बाकसमा लेख्न", "नम्बर थाहा छैन? पक्षको नामबाट खोज्नुहोस्", "वादी / निवेदक", "प्रतिवादी / विपक्षी", "बोलेर लेख्नुहोस्", "नेपाली टाइप", "दर्ता मिति: छानिएको छैन", "मुद्दा थप्नुहोस्" — [t_cases/capture.json](/home/user/-HelloWokil-AI-Studio/remotion/public/tutorial-capture/t_cases/capture.json); also t_deep 033–039 screens (case-add, case-bulk, case-byname) in [t_deep](/home/user/-HelloWokil-AI-Studio/remotion/public/tutorial-capture/t_deep)
- [screen] Send dialog "सेवाग्राहीलाई पठाउनुहोस्": "सन्देश तयार छ। चाहे भने सच्याउनुहोस्।" message text with case no., court, parties, "अर्को तारेख" and "— account name"; buttons "SMS", "WhatsApp", "कपी", "Viber". No consent text on the dialog — [t_cases/028-send-open.png](/home/user/-HelloWokil-AI-Studio/remotion/public/tutorial-capture/t_cases/028-send-open.png)
- [code 9 Dec] No string with "सहमति" (consent) was found in any saved app chunk except AI answer text; nothing about client consent in ClientDetail or the send dialog — [strings search over appjs](/tmp/claude-0/s/446629060149/scratchpad/appjs/c/ClientDetail-R9sjnT8o.js)
- [public] Terms §3: "क्लाइन्टको जानकारी राख्ने अधिकार, आवश्यक सहमति र गोपनीयताको जिम्मा वकिलको हो (कानून व्यवसायीको पेसागत आचरणसम्बन्धी नियमावली, २०७९, नियम ७)।" — [Terms v1](https://app.hellowokil.com/api/v1/legal/terms)
- [code 9 Dec] Draft share link (to a client or outsider): "लिङ्क पाउने व्यक्तिले खाता बिना यो मस्यौदा मात्र खोल्न सक्नुहुन्छ। सेवाग्राही, मुद्दा, स्रोत फाइल र फर्मका व्यक्तिका नाम देखिँदैनन्।"; "लिङ्क कति दिन चल्ने"; "गोप्य पिन चाहिने बनाउनुहोस्" — "४ देखि ६ अङ्क। पिन लिङ्कसँगै नपठाउनुहोस्, फोनमा वा छुट्टै भन्नुहोस्।"; "यो लिङ्क अहिले मात्र देखिन्छ। कपी गरेर पठाउनुहोस्।"; "लिङ्क बन्द गर्नुहोस्" / "सबै लिङ्क बन्द गर्नुहोस्" — [ShareDialog-B6hQGcRd.js](/tmp/claude-0/s/446629060149/scratchpad/appjs/c/ShareDialog-B6hQGcRd.js)

### Inferences
- Checklist item: take the client's permission (and agree the channel: Viber, WhatsApp or SMS) before sending case updates from the app, because the app does not ask.
- For drafts sent to clients, use the share link with a PIN and an expiry instead of attaching files.

### Gaps
- The content of rule 7 of the 2079 conduct rules was not verified against an official Nepal Bar Council or Nepal Law Commission source (needs checking before the video quotes it).

---

## AI: disclaimers, training, where data goes and is stored

### Takeaway
The public terms say AI answers and drafts are not legal advice, may be wrong, and must be checked by the lawyer before filing; user content is never used to train AI; the privacy policy says questions and needed parts of documents go to external AI services and that those services and HelloWokil's servers are outside Nepal (in Europe). In the app, the clearest notices are on tools ("अनुमानित परिणाम"), the document reader, case files ("यी AI ले पढ्दैनन्") and a "where documents are sent" notice before AI reads an upload.

### Cited Findings
- [public] Terms §2: "Hello Wokil खोज र मस्यौदाको औजार हो। AI को जवाफ र मस्यौदा कानूनी सल्लाह होइन, र त्यसमा गल्ती हुन सक्छ। अदालतमा पेश गर्नु अघि वकिलले आफैँ जाँच्नुपर्छ।" — [Terms v1](https://app.hellowokil.com/api/v1/legal/terms)
- [public] Terms §3: "तपाईंले राखेका मुद्दा, कागज र AI को सहायताले बनेका मस्यौदा तपाईंकै हुन्। हामी यिनलाई बेच्दैनौँ, अरूलाई देखाउँदैनौँ, र कुनै AI सिकाउन प्रयोग गर्दैनौँ।" — [Terms v1](https://app.hellowokil.com/api/v1/legal/terms)
- [public] Privacy §4 "AI प्रशिक्षण": "जवाफ बनाउन प्रश्न र चाहिने कागजको अंश बाहिरी AI सेवामा जान्छ। ती सेवा र हाम्रो सर्भर नेपालबाहिर (युरोप) छन्। उनीहरूसँगको सर्तअनुसार यो जानकारी AI सिकाउन प्रयोग हुँदैन। प्रदायक र देशको नाम माग्नुभए दिइन्छ। यो नीति स्वीकार गरेर तपाईंले यसमा सहमति दिनुहुन्छ।" — [Privacy v1](https://app.hellowokil.com/api/v1/legal/privacy)
- [public] Privacy §3: "तपाईंका मुद्दा र कागज तपाईंको फर्मभित्र मात्र देखिन्छन्। फाइल र ब्याकअप इन्क्रिप्ट गरेर राखिन्छन्।" — [Privacy v1](https://app.hellowokil.com/api/v1/legal/privacy)
- [code 9 Dec] Upload notice: "कागजात कहाँ पठाइन्छ भन्ने जानकारी पढेपछि मात्र थप्न मिल्छ" and "कागजात कहाँ पठाइन्छ भन्ने जानकारी पढेपछि मात्र AI ले पढ्छ"; reader: "हरेक बुँदा कागजकै शब्दसँग मिलाएर राखिएको छ। प्रश्न सुझाव मात्र हुन्; आफैं हेरेर थप्नुहोस्।" — [UploadToFileDialog-By9iF80L.js](/tmp/claude-0/s/446629060149/scratchpad/appjs/c/UploadToFileDialog-By9iF80L.js)
- [code 9 Dec] Case files: "फैसला, आदेश, निवेदन, प्रमाण: PDF, Word, Excel वा फोटो (५० MB सम्म)। यी AI ले पढ्दैन।" — [caseExtras-DMwUuUrK.js](/tmp/claude-0/s/446629060149/scratchpad/appjs/c/caseExtras-DMwUuUrK.js)
- [code 9 Dec] Tools: "यो अनुमानित परिणाम हो। अदालतमा पेस गर्नुअघि आधिकारिक नियमबाट पुष्टि गर्नुहोस्।"; draft version tag "AI ले लेखेको" — [index.js 9 Dec](/tmp/claude-0/s/446629060149/scratchpad/appjs/index.js)
- [code 31 Dec] Firm AI policy "फर्मको सेवा र गोपनीयता" (section "AI र गोपनीयता", currently `staffOnly`): "अपलोड गरिएका कागजात र मुद्दाको पाठ … मार्फत तलका सेवामा पठाइन्छ।"; "शून्य-भण्डारण मात्र।" — "पाठ केही पनि नराख्ने सर्भरमा मात्र पठाइन्छ।" "त्यस्तो उपलब्ध नभए काम अरूतिर नगई रोकिन्छ।"; "पहिलो अपलोड अघि वकिलले देख्ने सूचना" — "नीति वा सेवा बदलेपछि हरेक वकिलले अर्को अपलोड अघि यो फेरि देख्छन्।"; "वकिलको आफ्नै कुञ्जी चलाउन दिने।"; "फर्मको प्रशासकले मात्र बदल्न सक्छ।" — [Settings-CtM-NMXY.js](https://app.hellowokil.com/assets/Settings-CtM-NMXY.js)
- [screen] Login page: "इन्क्रिप्टेड फर्म गोपनीयता — क्लाइन्टका कागजात र मुद्दा फर्मभित्रै सुरक्षित रहन्छन्।" — [t_login/capture.json](/home/user/-HelloWokil-AI-Studio/remotion/public/tutorial-capture/t_login/capture.json)
- [screen] The captured Niti AI answer (launch/tutorial capture) has "ठीक" / "ठीक छैन" feedback buttons; no "verify this answer" disclaimer was found in its captured text — [niti/capture.json](/home/user/-HelloWokil-AI-Studio/remotion/public/tutorial-capture/niti/capture.json)

### Inferences
- Honest video lines: "AI को जवाफ जाँचेर मात्र प्रयोग गर्नुहोस्" (from the terms), "तपाईंको डाटा AI सिकाउन प्रयोग हुँदैन" (terms and privacy), "डाटा नेपालबाहिर युरोपको सर्भरमा" (privacy). Saying "data stays in Nepal" would be false.
- The zero-retention and firm AI policy settings exist in code but are shown only to HelloWokil staff right now; the video should not present them as a firm setting yet.

### Gaps
- The exact text of the "where documents are sent" notice that users must read was not found (it comes from the server).
- No on-screen AI disclaimer was captured inside Niti AI or drafts.

---

## Public pages: hellowokil.com, terms of use and privacy policy

### Takeaway
Terms of use and privacy policy v1 were published on 28 Dec 2026 and are readable without login; signed-in users must accept new versions before continuing. The homepage repeats "encrypted, only your firm sees it, never used to train AI" but does not link the policies; hellowokil.com/privacy redirects to the app.

### Cited Findings
- [public] `/legal` lists "terms" v1 published 2026-12-28T07:52:35Z and "privacy" v1 published 2026-12-28T07:53:06Z — [legal list](https://app.hellowokil.com/api/v1/legal)
- [public] https://hellowokil.com/privacy returns 302 to https://app.hellowokil.com/privacy, which is an app shell ("Hello Wokil" only) whose text loads from the public API — [hellowokil.com/privacy](https://hellowokil.com/privacy); [app privacy](https://app.hellowokil.com/privacy)
- [code 9 Dec] In-app acceptance card: "अगाडि बढ्नुअघि पढ्नुहोस्" — "Hello Wokil ले तलका पाना नयाँ बनाएको छ। पढेर स्वीकार गरेपछि मात्र काम जारी राख्न मिल्छ।" button "पढेँ, स्वीकार गर्छु"; page names "सेवाका सर्त", "गोपनीयता नीति" — [index.js 9 Dec](/tmp/claude-0/s/446629060149/scratchpad/appjs/index.js); Terms §10 "नियम बदलिए लगइनमा फेरि सोधिन्छ।" — [Terms v1](https://app.hellowokil.com/api/v1/legal/terms)
- [public] Homepage (English rendering): "Your firm's data stays private. Everything is locked (encrypted), and no other firm can see your cases."; "Stored encrypted, seen only by your firm, and never used to train AI."; "Nothing goes out by itself: A draft is shared only when you share it."; FAQ "Does Niti AI send or file anything on its own?" — "No. It works only when you click, and every draft is yours to check and use."; sign-up checkbox "म Hello Wokil को प्रयोगका नियम र गोपनीयता नीति मान्छु।"; no server location, no 2FA mention, no link to the policy pages — [hellowokil.com](https://hellowokil.com)
- [public] Privacy policy heading: "संस्करण १ · वैयक्तिक गोपनीयता सम्बन्धी ऐन, २०७५ अनुसार"; §6 breach: affected users and "राष्ट्रिय साइबर सुरक्षा केन्द्र" are informed; §7 complaint "वैयक्तिक गोपनीयता सम्बन्धी ऐन, २०७५ को दफा ३० अनुसार ३ महिनाभित्र जिल्ला अदालतमा"; §8 "लगइनका लागि आवश्यक कुकी मात्र प्रयोग हुन्छ र प्रणालीमा विज्ञापन ट्र्याकर छैन।"; §9 complaints WhatsApp +977 9823946988, reply within 48 hours on working days — [Privacy v1](https://app.hellowokil.com/api/v1/legal/privacy)
- [public] Terms §5 cites "विद्युतीय कारोबार ऐन, २०६३ को दफा ४५"; §7 refunds; §8 liability capped at the amount paid in the last 12 months; §9 complaint answered in writing within 15 days, else to "वाणिज्य, आपूर्ति तथा उपभोक्ता संरक्षण विभाग"; §10 Nepal law and courts — [Terms v1](https://app.hellowokil.com/api/v1/legal/terms)

### Inferences
- A natural first checklist item for the video: read and accept "सेवाका सर्त" and "गोपनीयता नीति" (the app asks for it), especially the AI and confidentiality parts.

### Gaps
- The legal citations inside HelloWokil's own policies (Privacy Act 2075 s.30, Electronic Transactions Act 2063 s.45, conduct rules 2079 rule 7) were not checked against official Nepali sources here; they must be verified before the video repeats them.
- The homepage text was read through an English rendering; the Nepali wording of its security section was not captured.
