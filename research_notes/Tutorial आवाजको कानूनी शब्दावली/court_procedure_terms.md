# Court procedure and case-management vocabulary for the HelloWokil tutorial voice (take-2 आज, take-3 मस्यौदा, take-4 मुद्दा, take-5 उपकरण)

Method note (applies to every question below):
- Main law text: मुलुकी देवानी कार्यविधि संहिता, २०७४ (CPC), Law Commission copy that includes the amendments of 2075 and 2080 — [Law Commission page](https://lawcommission.gov.np/content/13456/civil-code-procedure-2074/). The PDF is in the Preeti font. I converted it to Unicode with a small script (`/tmp/claude-0/s/446629060149/scratchpad/tools/preeti.py`), so a few letters come out wrong (for example "सम्भंनु" for सम्झनु). Section numbers and wording are otherwise reliable.
- जिल्ला अदालत नियमावली, २०७५ (DCR), Law Commission copy that includes the fourth amendment of 2083-06-19, so it is current for December 2026 — [Law Commission page](https://lawcommission.gov.np/content/12617/district-court-rules--2075/). Its text layer garbles some letters ("ताररख" = तारिख, "भयाद" = म्याद, "िभबर" = नम्बर, "इिलास" = इजलास), and a few rule numbers are half-garbled ("4४" = ४४, "१10" = ११०).
- I did not read these: सर्वोच्च अदालत नियमावली, २०७४; उच्च अदालत नियमावली; मुलुकी फौजदारी कार्यविधि संहिता, २०७४ (the ag.gov.np download failed); and supremecourt.gov.np (not tried this run). See Gaps.
- The app's real template and draft text comes from captures in the repository: `/home/user/-HelloWokil-AI-Studio/remotion/public/launch-capture/draft-v2/tpl-capture.json`, `form-capture.json`, `final-capture.json`.

## Q1. What does the law call the parts of a plaint and a case (तथ्य, दाबी, माग, हकदैया, हदम्याद, बिगो, प्रमाण, कानूनी आधार)? How should "मुद्दाको कुरा लेख्नुस्: को, के भयो, के माग्ने" be said in lawyer language?

### Takeaway
The CPC builds a plaint from the parties (बादी, विरुद्ध, प्रतिबादी), the case title (मुद्दा), and numbered प्रकरण covering "फिरादको विषयवस्तु, दाबी गर्ने आधार र फिराद दाबी". These are followed by अधिकारक्षेत्र, हदम्याद, the dues paid (दस्तुर), प्रमाण and साक्षी. "मुद्दाको कुरा" should become "मुद्दाको तथ्य", and "के माग्ने" should become "के दाबी गर्ने" (or "दाबी/माग").

### Cited Findings
- CPC दफा ९५: a plaint must follow the format in अनुसूची–१ ("फिरादपत्र दिँदा अनुसूची–१ बमोजिमको ढाँचामा तयार गरी दिनु पर्नेछ") — [CPC](https://lawcommission.gov.np/content/13456/civil-code-procedure-2074/)
- CPC दफा ९६(१): "बादीले कुन विषयमा के कस्तो दाबी गरेको हो र त्यस्तो दाबी कुन कुन आधार र प्रमाण बमोजिम गरिएको हो सो कुरा किटानीसाथ फिरादपत्रमा खुलाउनु पर्नेछ"; दफा ९६(२): a plaint with an unclear claim is not registered — [CPC](https://lawcommission.gov.np/content/13456/civil-code-procedure-2074/)
- CPC अनुसूची–१ (फिरादपत्रको ढाँचा) has these headings: "मुद्दा दर्ता नं.", "दर्ता मिति", plaintiff details "… बादी", "विरुद्ध", "… प्रतिबादी", "मुद्दा ः–", then (१) "म/हामी फिरादपत्रवाला निम्न प्रकरणहरूमा लेखिए बमोजिम फिराद गर्दछु" with the instruction "(फिरादको विषयवस्तु दाबी गर्ने आधार र फिराद दाबी उल्लेख गर्ने)", (२) the ऐन and दफा under which the case falls in this court's अधिकारक्षेत्र, (३) "फिराद गर्न … कानून बमोजिम हदम्याद रहेको छ", (४) whether a case was filed elsewhere, (५) म्याद तामेल, (६) कानून व्यवसायी details, (७) दस्तुर paid, (८) "फिरादको दाबीलाई पुष्टि गर्ने प्रमाण", (९) साक्षी, (१०) तायदाती, "यसमा लेखिएको व्यहोरा ठीक साँचो छ…" — [CPC](https://lawcommission.gov.np/content/13456/civil-code-procedure-2074/)
- CPC दफा १०: "फिराद दाबी गर्न हकदैया हुनु पर्ने". The plaintiff must state in the plaint the right, or the lawful interest or concern, that gives हकदैया — [CPC](https://lawcommission.gov.np/content/13456/civil-code-procedure-2074/)
- CPC दफा ४७(१): a time limit fixed by law for filing a plaint is हदम्याद. दफा ९०(२): the plaint must say under which law's हदम्याद it is filed — [CPC](https://lawcommission.gov.np/content/13456/civil-code-procedure-2074/)
- CPC दफा २ definitions: "फिरादपत्र" = a उजुरी, नालिस, दाबी or निवेदन filed asking to establish one's हक, हित वा सरोकार or to enforce a दाबी; "प्रतिउत्तरपत्र" = a written answer that admits or denies the plaint's दाबी; "प्रतिदाबी" = the defendant's counter-claim; "मिसिल" = the court's case file (plaint, answer, evidence and other papers); "बादी" = the person who files a plaint; "प्रतिबादी" = the person who files the answer — [CPC](https://lawcommission.gov.np/content/13456/civil-code-procedure-2074/)
- बिगो: CPC दफा ६८–६९ base the court fee on the "दाबी गरेको … मूल्य वा बिगोको अङ्क". The दायरी किताब (अनुसूची–२) has a column "बिगो अङ्क" — [CPC](https://lawcommission.gov.np/content/13456/civil-code-procedure-2074/)
- The app already uses "तथ्य" and "पक्ष" in its own draft screens: "यी तथ्य मेरो पक्षले दिएका हुन्…", "तथ्य पुष्टि गरेपछि…", "कागजात थपेर तिनका तथ्य पुष्टि गर्नुहोस्" (form-capture.json). Its finished draft has a "…दिने हकदैया:" section and "दस्तुरको रकम" (final-capture.json). The plaint screen cites "…संहिता, २०७४ · दफा ९५, अनुसूची-१" — [App capture](/home/user/-HelloWokil-AI-Studio/remotion/public/launch-capture/draft-v2/form-capture.json)

### Inferences
- The law itself writes "विषयवस्तु / दाबी गर्ने आधार / फिराद दाबी" and "आधार र प्रमाण". Lawyers say these aloud as तथ्य (what happened), दाबी (what is claimed), आधार / कानूनी आधार (which law), and प्रमाण. "माग" is also everyday lawyer speech ("माग दाबी", "निवेदनमा माग गरेको विषय", DCR नियम १०६(१)(ख)). "दाबी" is the term for a plaint.
- Proposed replacement for take-3 line 33: "सुरु गर्नुहोस् मा click गरेर मुद्दाको तथ्य आफ्नै शब्दमा लेख्नुस्: पक्ष को हुन्, के भएको हो, अनि के दाबी गर्ने।" A more lawyerly alternative: "…: वादी–प्रतिवादी को, घटना के, र फिराद दाबी के।"
- "विवरण" (take-3 line 35, "विवरण आफैँ भर्न चाहनेलाई") is fine. The law uses "विवरण" for party details in अनुसूची–१.
- "मस्यौदाको खाका मा कुन कानून र अनुसूचीअनुसार बन्दैछ देखिन्छ" (take-3 line 35) is legally accurate: a plaint is दफा ९५ / अनुसूची–१, and a general निवेदन is DCR नियम १०६ / अनुसूची–९. No change is needed. It could optionally say "जस्तै फिरादपत्र देवानी कार्यविधि संहिताको दफा ९५, अनुसूची–१ अनुसार".

### Gaps
- I did not check the Supreme Court or High Court rules, which give the formats for पुनरावेदनपत्र and writ petitions (for example the parts of a रिट निवेदन).
- I found no official source on the spoken habit of saying "तथ्य, दाबी, आधार" in that order. It is an inference from the law's wording and the app's own screens.

## Q2. पेशी, तारेख/तारिख, म्याद: which spelling does the law use, which verbs are standard, and what are पेशी सूची, इजलास and आदेश?

### Takeaway
The current law spells तारिख (the CPC has 170 "तारिख" and 2 "तारेख"). The DCR writes both पेशी and पेसी, and NKP writes पेसी. The standard verbs in the law are तारिख तोक्नु, तारिख/म्याद गुजार्नु (गुज्रनु), थमाउनु/थामिदिनु, हाजिर हुनु, दाखिला गर्नु, पेश/दायर गर्नु, पेशी (सूचीमा) चढ्नु and पेशी/सुनुवाई स्थगित हुनु. There are two official cause lists, the साप्ताहिक मुद्दा पेशी सूची and the दैनिक मुद्दा पेशी सूची. The word म्याद has a narrow legal meaning (a court notice or summons), but it is also used for a time limit.

### Cited Findings
- Spelling: परिच्छेद–१२ of the CPC is titled "तारिख सम्बन्धी व्यवस्था" and परिच्छेद–२१ "म्याद तथा तारिख थमाउने सम्बन्धी व्यवस्था". A count over the converted CPC text gives 170 "तारिख" and 2 "तारेख" — [CPC](https://lawcommission.gov.np/content/13456/civil-code-procedure-2074/)
- The app's own templates also spell तारिख: "गुज्रेको तारिख थामिपाऊँ", "अनलाइन तारिखमा रहन पाउँ" — [App capture](/home/user/-HelloWokil-AI-Studio/remotion/public/launch-capture/draft-v2/tpl-capture.json)
- CPC दफा १३६ "एकै दिनको तारिख तोक्नु पर्ने"; दफा १३७ "तारिख तोक्दा प्रयोजन उल्लेख गर्नु पर्ने". The reason goes in the "तारिख पर्चा र तारिख किताब" — [CPC](https://lawcommission.gov.np/content/13456/civil-code-procedure-2074/)
- CPC दफा १३९: if a तारिख falls on a public holiday, the तारिख is taken to be the day after the holiday ends. दफा १४०: "तारिख तोकिएको दिन अदालतमा हाजिर हुनु पर्ने व्यक्ति…". दफा १४१: "तारिख गुजारेमा पनि कारबाही नरोकिने" (the plaint can be dismissed, डिसमिस) — [CPC](https://lawcommission.gov.np/content/13456/civil-code-procedure-2074/)
- CPC दफा २२२ "म्याद वा तारिख गुजार्न नहुने". दफा २२३ "गुज्रेको म्याद वा तारिख थमाउन सक्ने": a lapsed म्याद can be restored once, for up to 15 days; a lapsed तारिख at most twice, for up to 21 days. दफा २२५ "गुज्रिएको म्याद वा तारिख थामिने अवस्था" (death in the family, childbirth, blocked road and similar, with a निवेदन). दफा २२६ "मुद्दा सकार गर्ने" — [CPC](https://lawcommission.gov.np/content/13456/civil-code-procedure-2074/)
- CPC दफा २(ड): "म्याद" = "मुद्दाको रोहमा कुनै व्यक्तिको नाममा अदालतबाट जारी गरिने सूचना वा इतलायनामा". The Code also uses म्याद for time ("म्यादभित्र", "बाटाको म्याद", "म्याद तामेल") — [CPC](https://lawcommission.gov.np/content/13456/civil-code-procedure-2074/)
- दाखिला: CPC दफा ६४ "अदालती शुल्क दाखिला नगरी मुद्दाको कारबाही हुन नसक्ने"; दफा ९८(२) copies of the plaint and evidence "दाखिला गर्नु पर्नेछ"; DCR नियम ४७ missing evidence "मुद्दा पेशी सूचीमा चढ्नु अगावै दाखिल गर्नु पर्नेछ" — [CPC](https://lawcommission.gov.np/content/13456/civil-code-procedure-2074/); [DCR](https://lawcommission.gov.np/content/12617/district-court-rules--2075/)
- DCR नियम ४४ "साप्ताहिक मुद्दा पेशी सूची": prepared by Wednesday and posted by Friday. Under उपनियम (२) it lists "मुद्दाका पक्ष विपक्षहरूको नाम, मुद्दाको नाम र नम्बर, मार्गसमूह, मुद्दा पेशी हुने दिन" and the कानून व्यवसायी's name. DCR नियम ४५ "दैनिक मुद्दा पेशी सूची" is made from the weekly list, with judges and benches assigned by गोला प्रक्रिया. It also mentions a "पूरक पेशी सूची" and "पुनः अर्को पेशीमा चढाई" — [DCR](https://lawcommission.gov.np/content/12617/district-court-rules--2075/)
- DCR नियम १०९(२): the court website must carry the "साप्ताहिक तथा दैनिक पेशी सूची, मुद्दाको कारबाहीको स्थिति, अदालतका फैसला, सामान्य प्रकृतिका निवेदनका ढाँचाहरू (टेम्प्लेट)" — [DCR](https://lawcommission.gov.np/content/12617/district-court-rules--2075/)
- DCR नियम ११०(१): the court may tell parties by email or mobile about "साधारण तारिख तोकिएको मिति, पेशी तारिख तोकिएको मिति, पेशी चढेको मुद्दामा इजलासबाट मुद्दा स्थगित भएको, हेर्न नभ्याएको वा आदेश भएको वा फैसला भएको" — [DCR](https://lawcommission.gov.np/content/12617/district-court-rules--2075/)
- Under the DCR's hearing rules, the court may adjourn ("सुनुवाई स्थगित गर्न") at most twice on a सकारण निवेदन. Some cases cannot be adjourned, for example "दुई पटक पेशी स्थगित भइसकेको मुद्दा" and "हेर्दाहेर्दैको मुद्दा". The petition "मुद्दा स्थगित गरिपाउँ" must be filed before the bench sits. The rule number was garbled in the text — [DCR](https://lawcommission.gov.np/content/12617/district-court-rules--2075/)
- इजलास: CPC दफा ५ "सुनुवाई खुला इजलासमा हुने"; DCR "इजलास समक्ष पेस". NKP decision headers name the bench ("सर्वोच्च अदालत, संयुक्त इजलास") — [CPC](https://lawcommission.gov.np/content/13456/civil-code-procedure-2074/); [NKP निर्णय नं. १०४४६](https://nkp.gov.np/full_detail/9512)
- Spelling elsewhere: NKP writes "दैनिक पेसी सूचीमा" and "वादी" — [NKP निर्णय नं. १०४४६](https://nkp.gov.np/full_detail/9512). The DCR text has about 33 "पेशी" and about 23 "पेसी" — [DCR](https://lawcommission.gov.np/content/12617/district-court-rules--2075/)

### Inferences
- तारेख vs तारिख: the law says तारिख. Spoken Nepali and the app's narration use तारेख, which most lawyers also say aloud (my inference; no source found). Both are understood. **But the script mixes them**: take-3 line 37 has "तारिख, म्याद जस्ता…" while take-2 and take-4 say "तारेख". Because the voice reads what is written, pick one spelling for all takes. "तारेख" matches the other takes and common speech; "तारिख" matches the law and the app's template names.
- पेशी vs पेसी: both are official. The TTS will say them the same way. Keep पेशी.
- The verbs to use in narration: "पेशी चढेका मुद्दा" (not "आजका पेशी" alone), "म्याद/तारेख गुजार्न नहुने" or "म्याद गुज्रियो" (not "नाघ्न नहुने"), "तारेख/म्याद थाम्ने (थमाउने)", "कागज दाखिला गर्ने", "अदालतमा पेश गर्ने", "पेशी स्थगित भयो / हेर्न भ्याइएन".
- The outcome of a पेशी in lawyer and court words (DCR नियम ११०): स्थगित, हेर्न नभ्याएको, आदेश, फैसला. These fit the app's "अपडेट बाँकी" section better than "नतिजा".
- "आजको पेशी सूची" (a UI label) is in law terms the दैनिक पेशी सूची. The narration around it can say "दैनिक पेशी सूची".

### Gaps
- I could not check how the Supreme Court and High Court rules spell तारेख/तारिख (supremecourt.gov.np was not reached). Supreme Court notices may use तारेख.
- I found no written source on which spelling lawyers prefer when speaking. The claim that "तारेख" is the common spoken form is unverified.
- I did not find whether "पेशी स्थगित" in district courts is now a rule-defined outcome code in the court software, or the exact rule number for the adjournment rule (garbled text).

## Q3. Parties: वादी, प्रतिवादी, पुनरावेदक, प्रत्यर्थी, निवेदक, विपक्षी, सेवाग्राही, पक्ष, क्लाइन्ट. What do lawyers call their own client and "our side"?

### Takeaway
Use वादी/प्रतिवादी at first instance, पुनरावेदक/प्रत्यर्थी on appeal, and निवेदक/विपक्षी in writ and other petitions. The CPC writes बादी/प्रतिबादी, while the DCR and NKP write वादी/प्रतिवादी; they sound the same aloud. For their own client, lawyers in court say "मेरो/हाम्रो पक्ष". In the office they say "सेवाग्राही" (the app's tab name) or "client". So "हामी वादी" should become "हाम्रो पक्ष वादी".

### Cited Findings
- CPC दफा २(ण) "बादी" = the person who files the plaint; दफा २(झ) "प्रतिबादी" = the person who files the answer. The code has about 319 "बादी" and 4 "वादी" — [CPC](https://lawcommission.gov.np/content/13456/civil-code-procedure-2074/)
- CPC दफा २१५(१) "पुनरावेदनको सुनुवाई गर्नु पर्ने" (appeal chapter, परिच्छेद–१९) uses "प्रत्यर्थी उपस्थित भई पुनरावेदक तथा प्रत्यर्थी दुवै तारिखमा रहेको भए सुनुवाईको लागि पेशी…" — [CPC](https://lawcommission.gov.np/content/13456/civil-code-procedure-2074/)
- An NKP header for a criminal (cheque) appeal reads "पुनरावेदक / प्रतिवादी : …" and "प्रत्यर्थी / वादी : गणेशकुमार रावलको जाहेरीले नेपाल सरकार". Lawyers are listed as "पुनरावेदक / प्रतिवादीका तर्फबाट : विद्वान् अधिवक्ता श्री …" — [NKP निर्णय नं. १०४४६](https://nkp.gov.np/full_detail/9512)
- A writ case (075-WO-0274) lists the petitioner (निवेदक) and the respondent (विपक्षी, here a High Court). Seen in a search-result summary only — [NKP 10145](https://nkp.gov.np/full_detail/10145)
- DCR नियम ४४(२): the पेशी सूची lists "पक्ष विपक्षहरूको नाम" — [DCR](https://lawcommission.gov.np/content/12617/district-court-rules--2075/)
- The CPC uses "पक्ष" for the parties throughout (दफा ९ "पक्षहरूको हैसियत समान रहने") and "पक्ष र विपक्ष" (दफा १४७ proviso) — [CPC](https://lawcommission.gov.np/content/13456/civil-code-procedure-2074/)
- A 2025 bill to amend the Nepal Bar Council Act describes misconduct as a lawyer colluding with "आफ्नो पक्ष बाहेक अर्को पक्ष", so "पक्ष" means the lawyer's client. Seen in a search summary of the article, not read in full — [Kantipur, 2 June 2025](https://ekantipur.com/news/2025/06/02/a-bill-was-introduced-to-stop-undisciplined-work-by-legal-professionals-minister-chaurasia-29-43.html)
- The court staff code of conduct (2075) speaks of "मुद्दाका पक्ष, साक्षी र कानून व्यवसायीलगायत सबै सेवाग्राही". There "सेवाग्राही" means anyone the court serves, not specifically a lawyer's client. Seen in a search summary only — [सर्वोच्च अदालत कर्मचारी संहिता २०७५](https://supremecourt.gov.np/web/index.php/../assets/downloads/कर्मचारी-संहिता-२०७५.pdf)
- The app itself writes "मेरो पक्ष" in its draft screen ("यी तथ्य मेरो पक्षले दिएका हुन्…") — [App capture](/home/user/-HelloWokil-AI-Studio/remotion/public/launch-capture/draft-v2/form-capture.json)

### Inferences
- "विपक्षी" in the take-3 example ("विपक्षीले दिएको पाँच लाखको चेक…") is fine as everyday speech for the other side. In a civil plaint the formal word is प्रतिवादी. The sentence is typed on screen, so leave it.
- take-4 line 7 "अनि हामी वादी कि प्रतिवादी छान्नुस्" → "अनि हाम्रो पक्ष वादी हो कि प्रतिवादी, छान्नुस्". This matches the same take's UI filter "हाम्रो पक्ष" and the earlier review's proposal.
- take-3 line 35 "तपाईं वादी कि प्रतिवादी छान्नुस्" → "तपाईंको पक्ष वादी हो कि प्रतिवादी, छान्नुस्". A lawyer is not personally the वादी.
- "सेवाग्राही" (a UI tab and filter) is acceptable in narration for the client. Keep it where the UI uses it.

### Gaps
- I did not read the Nepal Bar Council code of conduct, so I could not confirm whether it uses "पक्ष", "सेवाग्राही" or "मुवक्किल" for client.
- Whether the app's appeal and writ cases offer पुनरावेदक/प्रत्यर्थी or निवेदक/विपक्षी, rather than only वादी/प्रतिवादी, was not checked.

## Q4. How is a Nepali case number written and spoken (साल, किसिम/कोड, नम्बर; मुद्दा नं. vs दर्ता नं.)?

### Takeaway
Supreme Court numbers are written as साल (the last three digits of the BS year) – an English type code – a serial number, for example ०७५-RB-०५६४ and 075-WO-0274. The law speaks of "मुद्दा परेको साल, मुद्दाको नम्बर" and the plaint form has "मुद्दा दर्ता नं.". So "साल, प्रकार र नम्बर" is fine, and "साल, मुद्दाको किसिम र नम्बर" is closer to court wording.

### Cited Findings
- NKP header for निर्णय नं. १०४४६ (बैंकिङ कसुर, चेक अनादर) shows the case number "०७५-RB-०५६४" — [NKP](https://nkp.gov.np/full_detail/9512)
- A Supreme Court writ case has number 075-WO-0274 (search-result summary) — [NKP 10145](https://nkp.gov.np/full_detail/10145)
- DCR नियम १०६(१)(घ): a निवेदन about a case must state "मुद्दा परेको साल, मुद्दाको नम्बर र मुद्दा रहेको अदालत" — [DCR](https://lawcommission.gov.np/content/12617/district-court-rules--2075/)
- CPC अनुसूची–१ starts with "मुद्दा दर्ता नं.ः …… दर्ता मितिः ……". The दायरी किताब (अनुसूची–२) has the column "मुद्दा नं." — [CPC](https://lawcommission.gov.np/content/13456/civil-code-procedure-2074/)
- NKP judgments carry a separate "निर्णय नं." (decision number in the law report, for example १०४४६) apart from the case number — [NKP](https://nkp.gov.np/full_detail/9512)

### Inferences
- take-4 line 7 "मुद्दा नम्बरमा साल, प्रकार र नम्बर लेख्नुस्" is acceptable. A better version: "मुद्दा नम्बरमा साल, मुद्दाको किसिम र नम्बर लेख्नुस्, जस्तै शून्य पचहत्तर, WO, शून्य दुई सय चौहत्तर". If the app's field is labelled "प्रकार", keep "प्रकार" so the narration matches the screen.
- take-2's नजिर line "निर्णय नम्बर वा मुद्दा नम्बर" correctly separates the two numbers.

### Gaps
- I did not confirm the full code list (CI, CR, WO, WH, RB, RV, RC and so on) or what each stands for, nor the district and High Court numbering formats. Only RB and WO were seen on official pages.
- I found no source on how lawyers read a number aloud ("शून्य पचहत्तर डब्लु ओ…" or another way).

## Q5. अदालती शुल्क: its legal name, the law that sets it, and the right words for फिराद, पुनरावेदन, पुनरावलोकन, निवेदन, दाबी रकम/बिगो

### Takeaway
The legal name is "अदालती शुल्क (कोर्ट फी)" (CPC परिच्छेद–६, दफा ६३–८४). It is charged on the फिरादपत्र, पुनरावेदनपत्र and प्रतिदाबी, and on a पुनरावलोकन or दोहोर्‍याउने निवेदन only once that review is granted. It is based on the "दाबी गरेको मूल्य वा बिगो". "दस्तुर" is a different, flat charge: the फिराद दस्तुर is रु. २०० (दफा ९७). Lawyers say a plaint is दायर गर्नु (filed); the court does the दर्ता (registration).

### Cited Findings
- CPC दफा ६३(१): "अदालतमा फिरादपत्र वा पुनरावेदनपत्र दिँदा वा अदालतमा कुनै प्रतिदाबी लिँदा अदालती शुल्क (कोर्ट फी) लाग्नेछ". दफा ६३(२): for a पुनरावलोकन or "मुद्दा दोहोर्‍याई पाउँ" निवेदन, the fee is due only "पुनरावलोकन गर्ने वा दोहोर्‍याउने आदेश भएमा". दफा ६३(३): no fee where the Nepal, provincial or local government is plaintiff — [CPC](https://lawcommission.gov.np/content/13456/civil-code-procedure-2074/)
- CPC दफा ६८ "अदालती शुल्क लिँदा आधार लिइने मूल्य वा बिगो". दफा ६९ "अदालती शुल्कको दर": it is charged on "दाबी गरेको वा दाबी छुटाई पाउँ भनेको मूल्य वा बिगोको अङ्क", for example "पहिलो पच्चीस हजार रुपैयाँसम्मको लागि पाँच सय रुपैयाँ", then percentage slabs up to and above २५ लाख. दफा ७० एकमुष्ट रु. ५०० for listed matters. Where no value or बिगो is stated, रु. १,००० — [CPC](https://lawcommission.gov.np/content/13456/civil-code-procedure-2074/)
- CPC दफा ७३ "पुनरावेदन गर्दा लाग्ने अदालती शुल्क"; दफा ७४ "पुनरावलोकन वा मुद्दा दोहोर्‍याई हेर्दा लाग्ने अदालती शुल्क"; दफा ७७ "नपुग अदालती शुल्क दाखिला गर्न लगाउने"; दफा ७८ "बढी अदालती शुल्क फिर्ता गर्नु पर्ने"; दफा ८२ (मुद्दा मिलापत्र, डिसमिस वा खारेज भएमा); दफा ८३ "अदालती शुल्क भराई दिने" (the winning party recovers the fee) — [CPC](https://lawcommission.gov.np/content/13456/civil-code-procedure-2074/)
- CPC दफा ९७ "फिराद दस्तुर ः फिरादपत्र दिँदा दुई सय रुपैयाँ फिराद दस्तुर लाग्नेछ". अनुसूची–१ item ७ "देहायको दस्तुर यसैसाथ बुझाउन ल्याएको छु" — [CPC](https://lawcommission.gov.np/content/13456/civil-code-procedure-2074/)
- Filing verbs: CPC दफा १० "फिरादपत्र दायर गर्न चाहने व्यक्ति"; दफा ४७(२) "हदम्यादभित्र अदालतमा फिरादपत्र दायर गर्नु पर्नेछ"; दफा ९८ "फिरादपत्रको दर्ता" (staff register it in the दायरी किताब) — [CPC](https://lawcommission.gov.np/content/13456/civil-code-procedure-2074/)
- The app's templates include "अदालती शुल्क फिर्ता पाउँ", "अदालती शुल्क भराई पाउँ" and "अदालती शुल्क पछि बुझाउने गरी…", which match दफा ७८/८२ and ८३ — [App capture](/home/user/-HelloWokil-AI-Studio/remotion/public/launch-capture/draft-v2/tpl-capture.json)

### Inferences
- take-5 line 3 "फिराद, पुनरावेदन, पुनरावलोकन वा निवेदन, के दर्ता गर्दै हुनुहुन्छ छान्नुस्" is acceptable. In lawyer wording: "…के दायर गर्दै हुनुहुन्छ, छान्नुस्". The option names are UI labels and stay.
- take-5 line 3 "अनि दाबी रकम लेख्नुस्" → "अनि दाबीको बिगो, अर्थात् दाबी रकम, लेख्नुस्". If "दाबी रकम" is the field label, keep it and add "बिगो" before it.
- "हरेक हरफमा कुन दफा अनुसार" is correct in substance, since the slabs are in दफा ६९–७४. The earlier review's "कुन ऐनको कुन दफाअनुसार लाग्यो" is fine.
- Product check (not narration): a "निवेदन" usually pays a दस्तुर, not अदालती शुल्क. A पुनरावलोकन pays अदालती शुल्क only after review is granted. The calculator should not present the दस्तुर as अदालती शुल्क. I did not test the tool.
- take-3 line 11 "अदालतमा लैजानुअघि source आफैँ जाँच्नुस्" → "अदालतमा पेश गर्नुअघि…" (the law's verb: प्रतिउत्तरपत्र "अदालतमा पेश गरेको", दफा २(छ), ११९). This supports the earlier review.

### Gaps
- I did not check the fees for writ petitions, निवेदन दस्तुर amounts or High and Supreme Court fees (other rules), nor whether the app's court-fee figures match दफा ६९.

## Q6. म्याद गणना: how lawyers say "last day of the deadline", and the terms हदम्याद and म्याद थप

### Takeaway
"म्यादको अन्तिम दिन" is right; the law itself says "हदम्याद पुग्ने अन्तिम दिन" (CPC दफा ५१). हदम्याद is the time limit for filing a case (दफा ४७). म्याद is a time limit or summons the court gives within a case. The law's word for getting a lapsed limit back is "थमाउने/थामिने" (दफा २२३–२२५), not "म्याद थप".

### Cited Findings
- CPC दफा ५१ "बिदापछि फिरादपत्र दर्ता हुन सक्ने": "हदम्याद पुग्ने अन्तिम दिन सार्वजनिक बिदा परेमा त्यस्तो बिदापछि लगत्तै अदालत खुलेको पहिलो दिन फिरादपत्र दर्ता गर्न…" — [CPC](https://lawcommission.gov.np/content/13456/civil-code-procedure-2074/)
- CPC दफा ६२ "हदम्याद सम्बन्धी अवधिको गणना": days are counted "हदम्याद प्रारम्भ भएको भोलिपल्टदेखि"; months "सङ्क्रान्तिको हिसाबले"; a year is twelve months — [CPC](https://lawcommission.gov.np/content/13456/civil-code-procedure-2074/)
- CPC दफा २२४(२): to restore a lapsed म्याद or तारिख, days are counted from "म्याद वा तारिख गुज्रेको दिनको भोलिपल्टदेखि". दफा ११९(१): the प्रतिउत्तरपत्र is due within "बाटोको म्याद बाहेक एक्काईस दिनभित्र" of service of summons. दफा २२७ "बाटाको म्याद हिसाब गर्ने" — [CPC](https://lawcommission.gov.np/content/13456/civil-code-procedure-2074/)
- CPC परिच्छेद–५ is titled "हदम्याद सम्बन्धी व्यवस्था". दफा ४७(१) defines हदम्याद as a time limit fixed by law for filing a plaint. दफा ४७(३): a plaint filed outside it is not registered, and if registered is खारेज — [CPC](https://lawcommission.gov.np/content/13456/civil-code-procedure-2074/)

### Inferences
- take-4 line 9 "म्याद गणना गर्नुहोस् ले अन्तिम दिन निकाल्छ" → "‘म्याद गणना गर्नुहोस्’ ले म्यादको अन्तिम दिन निकाल्छ" (same as the earlier review; supported by दफा ५१).
- take-5 line 7 "अन्तिम दिन र कानूनी आधार आउँछ" → "म्याद वा हदम्यादको अन्तिम दिन, र त्यसको कानूनी आधार आउँछ". Use "हदम्याद" only if the tool really covers limitation periods.
- take-2 line 17 "तल नाघ्न नहुने म्याद" → "तल गुजार्न नहुने म्याद र आउँदा तारेख छन्". This is the CPC दफा २२२ wording. The earlier review's "गुज्रन नहुने" is also fine.
- Product check for the deadline tool (not narration): count from the next day (दफा ६२(२), २२४(२)); move to the next open day if the last day is a public holiday (दफा ५१, १३९); exclude travel days, बाटाको म्याद (दफा ११९, २२७).
- "म्याद थप" is not the CPC's term for restoring a lapsed limit. Use "म्याद थाम्ने/थमाउने". I did not check whether "म्याद थप" appears in other laws (for example as a court-granted extension).

### Gaps
- I did not check मुलुकी फौजदारी कार्यविधि संहिता's limitation and summons terms (for example हाजिर जमानी, म्याद तामेल in criminal cases), as the download failed.

## Q7. Names of routine petitions (तारेख थाम्ने, म्याद थाम्ने, हाजिर हुन पाउँ, अदालती शुल्क फिर्ता पाउँ) as used in court forms

### Takeaway
Court petitions are titled "… पाउँ" or "… गरिपाउँ". The app's real templates include "गुज्रेको तारिख थामिपाऊँ", "गुज्रेको म्याद थामी पाउँ", "१५ दिने म्यादमा हाजिर हुन पाउँ", "अनलाइन तारिखमा रहन पाउँ", "अदालती शुल्क फिर्ता पाउँ", "अदालती शुल्क भराई पाउँ" and "अदालती शुल्क पछि बुझाउने गरी…". Each rests on a CPC section, and courts must publish ready templates for common petitions.

### Cited Findings
- App template names (captured 9 Dec 2026): "अदालती शुल्क पछि बुझाउने गरी स…", "अदालती शुल्क फिर्ता पाउँ", "अदालती शुल्क भराई पाउँ", "अनलाइन तारिखमा रहन पाउँ", "गुज्रको म्याद थामी पाउँ" (sic, typo for गुज्रेको), "गुज्रेको तारिख थामिपाऊँ", "१५ दिने म्यादमा हाजिर हुन पाउँ" — [App capture](/home/user/-HelloWokil-AI-Studio/remotion/public/launch-capture/draft-v2/tpl-capture.json)
- Legal bases: CPC दफा २२३/२२५ (गुज्रेको म्याद वा तारिख थमाउने निवेदन, with evidence of the circumstances, दफा २२५(२)); दफा ७८ and ८२ (fee refund); दफा ८३ (अदालती शुल्क भराई दिने) — [CPC](https://lawcommission.gov.np/content/13456/civil-code-procedure-2074/)
- The DCR's district-court petition texts include "म्याद तारिख थामी पाउँ…" and "मुद्दा स्थगित गरिपाउँ भन्ने निवेदनपत्र". DCR नियम १०६ sets the general निवेदनपत्र contents (अनुसूची–९). DCR नियम १०९(२) requires court websites to carry "सामान्य प्रकृतिका निवेदनका ढाँचाहरू (टेम्प्लेट)" — [DCR](https://lawcommission.gov.np/content/12617/district-court-rules--2075/)
- DCR नियम ४६ lists special petitions: "अधिकृत वारेसनामा प्रमाणित गर्न दिइने निवेदन", "संरक्षक नियुक्तिको लागि…", "मृत्युको न्यायिक घोषणा सम्बन्धी निवेदन" and others — [DCR](https://lawcommission.gov.np/content/12617/district-court-rules--2075/)

### Inferences
- take-3 line 37 "तेस्रो, तयार ढाँचा भरेर बनाउनुहोस्, तारिख, म्याद जस्ता नियमित निवेदनका लागि" → "तेस्रो, तयार ढाँचा भरेर बनाउनुहोस्: गुज्रेको तारेख थाम्ने, म्याद थाम्ने, वा म्यादमा हाजिर हुन पाउँ जस्ता नियमित निवेदनका लागि". Also fix the तारिख/तारेख mix (Q2). The earlier review's "म्यादमा हाजिर हुन पाउँ वा अदालती शुल्क फिर्ता पाउँ" is also correct; these are real templates with legal bases.
- Lawyers say these aloud as "तारेख थाम्ने निवेदन", "म्याद थाम्ने निवेदन" and "शुल्क फिर्ताको निवेदन" (my inference from the titles; no spoken-usage source).

### Gaps
- I did not check the Supreme Court's or Judicial Council's official form collection, and supremecourt.gov.np was not reached this run. The exact official titles may differ slightly from the app's.

## Q8. Words in this scope that a Nepali lawyer would find wrong, odd or too plain, with a line-by-line verdict and replacements (and a check of the earlier review)

### Takeaway
Most of the vocabulary is already right (पेशी, तारेख, म्याद, फिराद, अदालती शुल्क, अनुसूची, सेवाग्राही, वादी/प्रतिवादी). The lines to change are these. The plain "मुद्दाको कुरा / के माग्ने" should become "तथ्य / दाबी". "नाघ्न नहुने" should become "गुजार्न नहुने". "हामी/तपाईं वादी" should become "हाम्रो/तपाईंको पक्ष वादी". "नतिजा नलेखिएका" should name the real outcomes (स्थगित, हेर्न नभ्याएको, आदेश, फैसला). "लैजानु" should become "पेश गर्नु", and "दर्ता गर्दै" should become "दायर गर्दै". The तारिख/तारेख spelling mix must be fixed. There are also two content flags: a पेशी सूची claim and the cheque example.

### Cited Findings
- पेशी सूची contents are only parties, case name and number, मार्गसमूह, hearing day and lawyer (DCR नियम ४४(२)). They do not include साधारण तारिख or म्याद — [DCR](https://lawcommission.gov.np/content/12617/district-court-rules--2075/)
- Cheque dishonour: the Supreme Court describes it as "सरकारवादी भई चल्ने फौजदारी प्रकृतिको" offence under बैंकिङ कसुर तथा सजाय ऐन, २०६४ (the page cites "दफा ३ (ग)"), begun by the creditor's जाहेरी, with the बिगो recovered in that case. It also mentions a civil remedy under the Negotiable Instruments Act (recovering the amount with interest, citing "दफा १०७(क)") — [NKP निर्णय नं. १०४४६](https://nkp.gov.np/full_detail/9512)
- The app's draft for this example was titled "लेनदेन बिगो भराउ" — [App capture](/home/user/-HelloWokil-AI-Studio/remotion/public/launch-capture/draft-v2/form-capture.json)
- "मिसिल" is the court's case file (CPC दफा २(ट)). It is not the lawyer's own file — [CPC](https://lawcommission.gov.np/content/13456/civil-code-procedure-2074/)
- Court wording for a finished case: "कारबाही, सुनुवाई र किनारा" (CPC दफा ४). Judgment outcome wording at NKP: "उल्टी भई … अभियोग दाबी खारेज हुने ठहर्छ" — [CPC](https://lawcommission.gov.np/content/13456/civil-code-procedure-2074/); [NKP](https://nkp.gov.np/full_detail/9512)

### Inferences

#### Line-by-line (R = right, A = acceptable, C = change). Quoted UI labels stay as they are.

take-2 (आज page)
| Line | Now | Verdict | Proposed narration | Basis |
| --- | --- | --- | --- | --- |
| 13 | आफ्नो अंश मुद्दा र अर्को तारेख तुरुन्तै आउँछ | A | "तपाईंको अंश मुद्दा र त्यसको अर्को तारेख…" (earlier review) | style only |
| 17 | कुन दिन बिदा, कुन दिन कति पेशी | R | keep | CPC दफा १३९ (holidays matter) |
| 17 | आज अदालतमा मा आजका पेशी छन् | C | "‘आज अदालतमा’ मा आज पेशी चढेका मुद्दा छन्।" | DCR नियम ४७, ११० "पेशी चढेको मुद्दा" |
| 17 | अपडेट बाँकी मा पेशी सकिएर नतिजा नलेखिएका मुद्दा छन् | C | "दायाँको ‘अपडेट बाँकी’ मा पेशी चढेर पनि स्थगित भयो, हेर्न भ्याइएन, आदेश भयो कि फैसला, त्यो लेख्न बाँकी मुद्दा छन्। ‘अपडेट’ मा click गरेर लेख्नुस्।" (shorter: "…पेशी चढेर पनि के भयो भनेर लेख्न बाँकी मुद्दा…") | DCR नियम ११०(१) |
| 17 | तल नाघ्न नहुने म्याद र आउँदा तारेख छन् | C | "तल गुजार्न नहुने म्याद र आउँदा तारेख छन्।" | CPC दफा २२२ heading |
| 19 | आजको पेशी सूची … आधिकारिक पेशी सूची खुल्छ | R | optional: "हरेक अदालतको दैनिक पेशी सूची खोज्न…" | DCR नियम ४५, १०९(२) |

take-3 (नीति AI step and मस्यौदा)
| Line | Now | Verdict | Proposed narration | Basis |
| --- | --- | --- | --- | --- |
| 11 | अदालतमा लैजानुअघि source आफैँ जाँच्नुस् | C | "अदालतमा पेश गर्नुअघि दफा र नजिर आफैँ एकपटक भिडाउनुस्।" (earlier review) | CPC दफा २(छ), ११९ "पेश गर्नु" |
| 33 | मुद्दाको कुरा आफ्नै भाषामा लेख्नुस्: को, के भयो, के माग्ने | C | "मुद्दाको तथ्य आफ्नै शब्दमा लेख्नुस्: पक्ष को हुन्, के भएको हो, अनि के दाबी गर्ने।" | CPC दफा ९६, अनुसूची–१ |
| 33 | विपक्षीले दिएको पाँच लाखको चेक … फिरादपत्र चाहियो | Flag (on screen) | keep the audio (it is typed on screen). Ask the owner: cheque dishonour is normally a जाहेरी / सरकारवादी बैंकिङ कसुर case; a फिराद fits only a civil लेनदेन / बिगो भराउ claim (which is what the app drafted). Changing it needs a new screen recording. | NKP १०४४६; app capture |
| 33 | तमसुक वा फैसलाको फोटो … नाम, ठेगाना र मिति आफैँ भरिन्छ | A | optional "पक्षको नाम, ठेगाना र मिति…" | — |
| 35 | विवरण आफैँ भर्न चाहनेलाई | R | keep | अनुसूची–१ "विवरण" |
| 35 | कागजात, अदालत, र तपाईं वादी कि प्रतिवादी छान्नुस् | C | "कागजातको किसिम, अदालत, र तपाईंको पक्ष वादी हो कि प्रतिवादी, छान्नुस्।" | CPC दफा २(ण), २(झ) |
| 35 | मस्यौदाको खाका मा कुन कानून र अनुसूचीअनुसार बन्दैछ देखिन्छ | R | keep (optional example "जस्तै दफा ९५, अनुसूची–१") | CPC दफा ९५; app capture |
| 37 | तारिख, म्याद जस्ता नियमित निवेदनका लागि | C | "गुज्रेको तारेख थाम्ने, म्याद थाम्ने, वा म्यादमा हाजिर हुन पाउँ जस्ता नियमित निवेदनका लागि" + one spelling (तारेख) across all takes | CPC दफा २२३–२२५; app templates |
| 37 | अदालती निवेदन फाराम, फिराद, लिखत र सूचना | R | UI categories, keep | — |
| 41 | किसिम वा सेवाग्राहीले छुट्याउनुस् | A | "मस्यौदाको किसिम वा सेवाग्राहीअनुसार…" (earlier review) | — |

take-4 (मुद्दा)
| Line | Now | Verdict | Proposed narration | Basis |
| --- | --- | --- | --- | --- |
| 3 | मुद्दाको अवस्था अदालतको website मा पनि हेर्न मिल्छ | A | optional "मुद्दाको कारबाहीको स्थिति…" | DCR नियम १०९(२) |
| 3 | अदालतको पेशी सूचीबाट पेशी, तारेख र म्याद आफैँ आउँछ | Flag (product claim) | Confirm in the app. A पेशी सूची carries only the पेशी day. Safer: "…अदालतको पेशी सूचीबाट पेशी आफैँ आउँछ, अनि तारेख र म्याद पनि एकै ठाउँमा राख्न मिल्छ।" | DCR नियम ४४(२) |
| 7 | मुद्दा नम्बरमा साल, प्रकार र नम्बर | A | "साल, मुद्दाको किसिम र नम्बर" (keep "प्रकार" if that is the field label); optional example "शून्य पचहत्तर, WO, शून्य दुई सय चौहत्तर" | DCR नियम १०६(१)(घ); NKP |
| 7 | पक्षको नाम लेख्नुस्, अदालतको पेशी सूचीमा खोजेर अदालत, नम्बर र पक्ष आफैँ भरिन्छ | R | keep (it works only if the case is on a published पेशी सूची) | DCR नियम ४४(२) |
| 7 | अनि हामी वादी कि प्रतिवादी छान्नुस् | C | "अनि हाम्रो पक्ष वादी हो कि प्रतिवादी, छान्नुस्" (earlier review) | CPC; app "मेरो पक्ष" |
| 9 | अर्को तारेख, म्याद, वा दाखिला र अरू काम | C | "अर्को तारेख, म्याद, वा कागज दाखिला गर्ने जस्ता काम…" (earlier review) | CPC दफा ६४, ९८(२) "दाखिला" |
| 9 | म्याद गणना गर्नुहोस् ले अन्तिम दिन निकाल्छ | C | "…ले म्यादको अन्तिम दिन निकाल्छ" | CPC दफा ५१ |
| 9 | कागजात अपलोड ले कागज त्यही file मा राख्छ | A | "…त्यही मुद्दाको फाइलमा राख्छ" (don't call it मिसिल, which is the court's file) | CPC दफा २(ट) |
| 11 | तारेखको message आफैँ बन्छ | A | "अर्को तारेखको जानकारी आफैँ लेखिन्छ" | DCR नियम ११० "कारबाहीको जानकारी" |
| 13 | अदालत, हाम्रो पक्ष, सेवाग्राही वा वर्षले छान्नुस् | A | "…वा सालअनुसार छान्नुस्" | DCR नियम १०६ "मुद्दा परेको साल" |
| 13 | चलिरहेका … टुङ्गिएका | R (UI) | keep; the legal word for finished is "किनारा लागेका / फैसला भएका" but this is a UI label | CPC दफा ४ |
| 15 | महिनाभरिका तारेख र म्याद | R | keep | — |

take-5 (उपकरण)
| Line | Now | Verdict | Proposed narration | Basis |
| --- | --- | --- | --- | --- |
| 3 | फिराद, पुनरावेदन, पुनरावलोकन वा निवेदन, के दर्ता गर्दै हुनुहुन्छ | A | "…के दायर गर्दै हुनुहुन्छ, छान्नुस्" | CPC दफा १०, ४७(२) "दायर"; दफा ९८ "दर्ता" |
| 3 | अनि दाबी रकम लेख्नुस् | C (small) | "अनि दाबीको बिगो, अर्थात् दाबी रकम, लेख्नुस्" | CPC दफा ६८–६९ "मूल्य वा बिगो" |
| 3 | हरेक हरफमा कुन दफा अनुसार | R | keep or "कुन ऐनको कुन दफाअनुसार" (earlier review) | CPC दफा ६९–७४ |
| 7 | म्यादको किसिम … अन्तिम दिन र कानूनी आधार | C (small) | "…म्यादको अन्तिम दिन र त्यसको कानूनी आधार आउँछ" | CPC दफा ५१, ६२ |
| 9 | देवानी, फौजदारी, जग्गा वा रिटमा चाहिने कागजको list | A | optional "मुद्दा दायर गर्दा संलग्न गर्नुपर्ने कागज र प्रमाणको list" | CPC दफा ९८(१)–(२), अनुसूची–१ item ८ |
| 11 | शब्दकोश … जस्तै हदम्याद | R | keep | CPC दफा ४७(१) |

#### Check of the earlier review (language-review-v7.md) against the law
- "गुज्रन नहुने म्याद": supported; the CPC's exact wording is "गुजार्न नहुने" (दफा २२२). Either is fine.
- "पेशी भइसकेको तर के भयो भनेर लेख्न बाँकी": acceptable. It is better to name the outcomes in DCR नियम ११० (स्थगित, हेर्न नभ्याएको, आदेश, फैसला).
- "म्यादमा हाजिर हुन पाउँ वा अदालती शुल्क फिर्ता पाउँ": confirmed as real app templates with legal bases (CPC दफा २२३–२२५; ७८, ८२).
- "हाम्रो पक्ष वादी हो कि प्रतिवादी", "कागज दाखिला गर्ने", "म्यादको अन्तिम दिन", "अदालतमा पेश गर्नुअघि", "सालअनुसार": all consistent with the law's wording.
- Cheque example flag: supported. The Supreme Court treats cheque dishonour as a सरकारवादी बैंकिङ कसुर begun by जाहेरी (NKP १०४४६).
- Not covered by the earlier review: the तारिख/तारेख spelling mix (take-3 line 37 vs the rest), the पेशी सूची → "तारेख र म्याद" product claim (take-4 line 3), "मुद्दाको कुरा … के माग्ने" → "तथ्य … दाबी", "तपाईं वादी" → "तपाईंको पक्ष वादी", and "दर्ता" → "दायर".

#### Optional, outside this scope (नजिर part of take-2)
- "कसले जित्यो कसले हार्‍यो" (take-2 line 35) is plain. Lawyers speak of the फैसलाको ठहर, such as सदर, उल्टी or खारेज (NKP wording "उल्टी भई … खारेज हुने ठहर्छ"). That line belongs to another researcher's area; noted only.

### Gaps
- I could not verify what the app actually shows in its "मिति / म्याद", "दाखिला", court-fee and deadline-tool fields (no fresh token in this run). The replacements assume those labels.
- The Supreme Court Rules 2074, the High Court rules, the criminal procedure code and the Nepal Bar Council code of conduct were not read. Spoken-usage claims ("तारेख" aloud, how case numbers are read) have no written source.
