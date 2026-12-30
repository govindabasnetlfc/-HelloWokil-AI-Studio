# Precedent (नजिर) and statute vocabulary for the tutorial voiceover (take-2 नजिर part, take-3 नीति AI and कानून parts)

Scope: `exports/tutorial-v6-tts/take-2.txt` lines 21–41 (नजिर) and `take-3.txt` lines 1–29 (नीति AI, कानून). Checked 30 Dec 2026.

Main sources used (all reachable from here):
- Nepal Law Commission, **कानूनी शब्दकोश** (first edition, published असार २०८२, 841 pages, "कानूनी शब्द र प्रचलित नेपाल कानूनमा प्रयोग भएका शब्द तथा पदावलीको अर्थ सहित"): [page](https://lawcommission.gov.np/content/13529/law-dictionary/), [PDF](https://giwmscdnone.gov.np/media/pdf_upload/%E0%A4%95%E0%A4%BE%E0%A4%A8%E0%A5%82%E0%A4%A8%E0%A5%80%20%E0%A4%B6%E0%A4%AC%E0%A5%8D%E0%A4%A6%E0%A4%95%E0%A5%8B%E0%A4%B6_hsclzr0.pdf). This is the strongest official source for "the right word". Below it is cited as "LC dictionary".
- Supreme Court's Nepal Kanoon Patrika site nkp.gov.np (it was reachable): [home](https://nkp.gov.np/), [advanced search](https://nkp.gov.np/advance_search), decisions [3221](https://nkp.gov.np/full_detail/3221) and [8224](https://nkp.gov.np/full_detail/8224).
- Nepal Law Commission site: [home](https://lawcommission.gov.np/), [मुलुकी अपराध संहिता, २०७४ page](https://lawcommission.gov.np/content/13454/criminal-code-2074/) and its [PDF](https://giwmscdnone.gov.np/media/pdf_upload/%E0%A4%AE%E0%A5%81%E0%A4%B2%E0%A5%81%E0%A4%95%E0%A5%80%20%E0%A4%85%E0%A4%AA%E0%A4%B0%E0%A4%BE%E0%A4%A7%20%E0%A4%B8%E0%A4%82%E0%A4%B9%E0%A4%BF%E0%A4%A4%E0%A4%BE%2C%20%E0%A5%A8%E0%A5%A6%E0%A5%AD%E0%A5%AA_it7vg66.pdf).
- The real HelloWokil screen (24 Dec capture, demo account): `remotion/public/tutorial-capture/t_najir/017-cite-done.png` and `t_najir/capture.json`. It shows what the narration describes.
- Blocked here: repository.lawcommission.gov.np (proxy 403). supremecourt.gov.np redirected (302) and was not used.

## 1. Precedent vocabulary: which terms are official, which do lawyers say, and is the script right?

### Takeaway
The script's core precedent words are correct and official: नजिर, कानूनी सिद्धान्त, फैसला, इजलास (एकल, संयुक्त, पूर्ण, विशेष), निर्णय नम्बर, अङ्क, उद्धृत/उद्धरण, बुलेटिन. Two things are not official. "हेडनोट" is the app's own label; nkp.gov.np marks headnotes with § and "प्रकरण नं.". "नजिर रत्न" appears in no official source. The words lawyers use for a decision's result are ठहर, सदर, उल्टी, केही उल्टी, खारेज, जारी and बदर, not "जित्यो/हार्‍यो".

### Cited Findings
- **नजिर** is defined as "कुनै मुद्दाका सिलसिलामा सर्वोच्च अदालतबाट प्रतिपादित कानूनी सिद्धान्त वा प्रतिमान; पछि नियम वा दृष्टान्तका रूपमा प्रस्तुत गरिने सर्वोच्च अदालतको पूर्वनिर्णय" (Precedent). — [LC dictionary](https://lawcommission.gov.np/content/13529/law-dictionary/)
- Constitution, धारा १२८(४): "मुद्दा मामिलाका रोहमा सर्वोच्च अदालतले गरेको संविधान र कानूनको व्याख्या वा प्रतिपादन गरेको कानूनी सिद्धान्त सबैले पालन गर्नु पर्नेछ". This is the constitutional basis for "कानूनी सिद्धान्त". I read it on a secondary copy only; the Law Commission constitution PDF did not load here. — [nepallaws.com, धारा १२८](https://nepallaws.com/?p=39435)
- An NKP decision page uses the labels "निर्णय नं. ७६८६ - सरकारी कागज किर्ते", "भाग: ४८", "साल: २०६३", "महिना: श्रावण", "अंक: ४", "प्रकाशन सन्दर्भ: ने.का.प.२०६३ अङ्क ४", "इजलास: सर्वोच्च अदालत संयुक्त इजलास", "फैसला मिति", "पुनरावेदक (प्रतिवादी)", "प्रत्यर्थी (वादी)", "अवलम्बित नजीर", and "प्रतिपादित सिद्धान्त" in the text. Each headnote starts with **§** and is tied to a "प्रकरण नं." (for example प्रकरण नं. ३९). The closing order section is called "तपसिल". — [nkp.gov.np/full_detail/3221](https://nkp.gov.np/full_detail/3221)
- The NKP search form's fields are: "मुद्दा नं", "फैसला मिति", "मुद्दाको किसिम", "मुद्दाको नाम", "पक्ष", "विपक्ष", "न्यायाधीश", "इजलासको नाम", "निर्णय नं", "फैसलाको किसिम", "शब्दबाट", "ने.का.प विवरण" (भाग, साल, महिना, अंक). Its menu includes "बुलेटिन", "महत्त्वपूर्ण आदेशहरू", "भर्खरै प्रकाशित नजिरहरू" and "धेरै हेरिएका नजिरहरु". "हेडनोट", "सारांश" and "नजिर रत्न" do not appear. — [nkp.gov.np](https://nkp.gov.np/)
- NKP's **"फैसलाको किसिम"** list includes: जारी, खारेज, सदर, उल्टी, बदर, केही उल्टी, सुरू सदर, निर्देशन जारी, पुनरावेदन अदालतमा फिर्ता, सुरू जिल्ला अदालतमा फिर्ता, रूलिङ कायम and more. **"इजलासको नाम"** has old and new forms: एकल इजलास, संयुक्त इजलास, पूर्ण इजलास, विशेष इजलास, वृहद पूर्ण इजलास, and older ones such as सिङ्गल बेञ्च, डिभिजन वेन्च, फूल बेन्च, स्पेशल बेञ्च. **"मुद्दाको किसिम"**: दुनियावादी/सरकारवादी देवानी, दुनियावादी/सरकारवादी फौजदारी, रिट निवेदन, विविध. — [nkp.gov.np/advance_search](https://nkp.gov.np/advance_search)
- Benches as the LC dictionary defines them: **एकल इजलास** has one judge. **संयुक्त इजलास** has two ([हे. सर्वोच्च अदालत नियमावली, २०७४ को नियम २४(१)]). **पूर्ण इजलास** has three ("संयुक्त इजलासभन्दा ठूलो"; [नियम २३(१)]). **बृहत् पूर्ण इजलास** has five or more. **संवैधानिक इजलास** is a standing constitutional bench. "विशेष इजलास" has no entry in the dictionary, but NKP lists it as a bench name. — [LC dictionary](https://lawcommission.gov.np/content/13529/law-dictionary/); [NKP advanced search](https://nkp.gov.np/advance_search)
- **फैसला**: "मुद्दाको छानबिन गरेर अदालतले दिने निर्णय; वादी प्रतिवादीको उजुरी उपर अदालतले गरेको ठहर, निर्णय; …अन्तिम आदेश". **आदेश**: "अदालतमा विचाराधीन मुद्दाका विषयमा न्यायाधीशले यसमा यसो गर्नू वा यसो नगर्नू भनी दिने कार्यमूलक वा निषेधक कार्यअह्रोट". **ठहर**: "मुद्दा मामिलामा न्यायाधीश वा इजलासद्वारा गरिएको निर्णय; फैसला; ठम्याइ". **सदर**: "…निर्णयलाई माथिल्लो निकाय…द्वारा यथावत रूपमै समर्थन गर्ने काम" (तु. बदर). **बदर**: "सदर नभएको; साँचो नठहरिएको; …खारिज; रद्द". **खारिज/खारेज**: "Repealed, dismissed, rejected". **इन्साफ**: "अड्डा अदालतबाट वादी, प्रतिवादीको पक्ष वा विपक्षमा दिइने न्याय, निर्णय वा फैसला". **तपसिल**: "फैसलाको ठहरभन्दा पछिको उपान्त खण्ड". — [LC dictionary](https://lawcommission.gov.np/content/13529/law-dictionary/)
- Real judgments use these words to state the result: "पुनरावेदन अदालत पाटनको इन्साफ सम्म नमिलेको हुँदा **उल्टी हुने ठहर्छ**"; "पुनरावेदन अदालत पाटनको फैसला **सदर हुने**" ([8224](https://nkp.gov.np/full_detail/8224)); "पुनरावेदकले अभियोग दावीबाट **सफाई समेत पाउने ठहर्छ**" ([3221](https://nkp.gov.np/full_detail/3221)). The HelloWokil headnote reads "…इन्साफ मनासिब ठहर्ने" (`t_najir/capture.json`).
- How a judgment cites an earlier precedent: "दर्ता श्रेस्तानै हकको मूल श्रोत हो भनी ने. का. प. २०२१ नि. नं. २६१ को …मुद्दामा…" and "ने.का.प. २०३० अंक १, नि.नं. ७१९". — [nkp.gov.np/full_detail/8224](https://nkp.gov.np/full_detail/8224)
- How the LC dictionary itself writes a citation: "[हे. ने.का.प. २०५८, अङ्क ११/१२, निर्णय नं. ७०४७, ने.का.प. २०६८, अङ्क ०४, निर्णय नं. ८६०१।]". So the written form is **ने.का.प. [साल], अङ्क [n], निर्णय नं. [n]**, with नि.नं. as the short form. — [LC dictionary](https://lawcommission.gov.np/content/13529/law-dictionary/)
- **उद्धरण** (Citation, quotation): "प्रमाण वा व्याख्याको निमित्त लिइने कुनै लेख वा विषयको केही अंश". — [LC dictionary](https://lawcommission.gov.np/content/13529/law-dictionary/). NKP's label for precedents a judgment relies on is **"अवलम्बित नजीर"**. — [nkp.gov.np/full_detail/3221](https://nkp.gov.np/full_detail/3221)
- "नजिर रत्न" / "नजीर रत्न": web searches found nothing, nkp.gov.np has no such label, and the LC dictionary has no entry. It appears only in HelloWokil's own filter ("नजिर रत्न मात्र"). — [search attempt via nkp.gov.np listing](https://nkp.gov.np/nkppdf)
- On the real HelloWokil preview, the app itself labels the headnote **"ने.का.प. सारांश (हेडनोट)"**. Each headnote ends with "(प्र.नं. १७)" or "(प्रकरण नं. १४)". Under it is a box labelled **"AI ठहर"**. — `remotion/public/tutorial-capture/t_najir/017-cite-done.png`

### Inferences
- "हेडनोट" is acceptable. Lawyers use the English loanword, and the app shows "ने.का.प. सारांश (हेडनोट)", so the narration matches the screen. The official layout is "§ … (प्रकरण नं. X)". Leave "हेडनोट" in the script.
- "फैसला" works as the general word for every result, since NKP itself says "फैसला मिति" and "शब्दबाट फैसला खोज्नुहोस्", even though a writ ends in an "आदेश" (जारी/खारेज). Keep "फैसला".
- For the result, lawyers would say "ठहर" or "फैसला कसको पक्षमा भयो", or the disposition word (सदर/उल्टी/खारेज/जारी). The app's badges "वादी हार्‍यो / प्रतिवादी जित्यो / पुनरावेदक जित्यो" are an app simplification. In speech, "मुद्दा जित्यो/हार्‍यो" is common and fine for a tutorial (this is my judgment; I found no source for spoken use).
- Spoken in full, the citation (the owner's rule) would be "नेपाल कानून पत्रिका, दुई हजार बाउन्न, अङ्क चार, निर्णय नम्बर पाँच हजार असी". Write "नि.नं." as "निर्णय नम्बर" too, never the letters.

### Gaps
- I could not confirm whether the printed Nepal Kanoon Patrika or its editorial guidelines use the word "हेडनोट" or "सारांश". The NKP web pages use only § and "प्रकरण नं.".
- "नजिर रत्न": I found no official or published meaning. The owner must say what it is (HelloWokil's own curated list? a published compilation?) before the narration explains it.
- I found no source for how lawyers read a citation aloud in court. The full spoken form above is an inference from the written format.
- I read Supreme Court Rules 2074 rules 23 and 24 (bench size) only through the LC dictionary's references. The rules' text (repository.lawcommission.gov.np) was blocked.

## 2. How should the narration describe what the preview shows (अङ्क, इजलास, न्यायाधीश, जित/हार, सारांश/तथ्य/कानून)?

### Takeaway
The preview's top line is the full citation "ने.का.प. २०५२, अङ्क ४, नि.नं. ५०८०", not just an "अङ्क". It then shows the bench, the decision date, the justices, a वादी card marked हार्‍यो and a प्रतिवादी card marked जित्यो, the tabs सारांश/तथ्य/कानून, and an "AI ठहर" box. The narration should name the citation in full and put the result as "वादी र प्रतिवादीमध्ये को जित्यो, को हार्‍यो" (plain, matches the screen) or "फैसला कसको पक्षमा भयो" (formal).

### Cited Findings
- Preview contents: "ने.का.प. २०५२, अङ्क ४, नि.नं. ५०८०", "जग्गा खिचोला", "पूर्ण इजलास", "फैसला २०५२/०३/०८", "न्या. गोविन्द बहादुर श्रेष्ठ · न्या. इन्द्रराज पाण्डे", card "वादी … हार्‍यो" and card "प्रतिवादी … जित्यो", tabs "सारांश", "तथ्य", "कानून", the heading "ने.का.प. सारांश (हेडनोट)", the box "AI ठहर". Result cards show "वादी हार्‍यो" and "पुनरावेदक जित्यो". — `remotion/public/tutorial-capture/t_najir/017-cite-done.png`
- **तथ्य** (Fact): "सत्य र वास्तविक सूचना; घटना वा क्रियाकलापको तद्रूप यथार्थ…". — [LC dictionary](https://lawcommission.gov.np/content/13529/law-dictionary/)
- **ठहर** = "मुद्दा मामिलामा न्यायाधीश वा इजलासद्वारा गरिएको निर्णय". **इन्साफ** = "वादी, प्रतिवादीको पक्ष वा विपक्षमा दिइने न्याय, निर्णय वा फैसला". — [LC dictionary](https://lawcommission.gov.np/content/13529/law-dictionary/)
- A full bench has three judges (सर्वोच्च अदालत नियमावली, २०७४ नियम २३(१), cited in the dictionary). The demo preview of a "पूर्ण इजलास" decision lists only two justices. — [LC dictionary](https://lawcommission.gov.np/content/13529/law-dictionary/); `017-cite-done.png`

### Inferences
- "अङ्क" alone undersells the preview and confuses lawyers, because अङ्क is only the issue number. Say "नेपाल कानून पत्रिकाको साल, अङ्क र निर्णय नम्बर".
- "छिटो बुझ्नुस्" is too vague. Saying "सारांशमा हेडनोट र ठहर" matches the screen. Describe तथ्य and कानून only as far as their screens show (see Gaps).
- Data flag for the owner (not the voice): a पूर्ण इजलास showing two justices may mean a name is missing in the app data. Don't zoom the camera onto the justice line until it is checked.

### Gaps
- I did not open the screenshots of the तथ्य and कानून tabs (`t_najir/009-tab-तथ्य-done.png`, `011-tab-कानून-done.png`). Check them before the narration says what each tab holds (for example "तथ्यमा मुद्दाको तथ्य, कानूनमा लागेका ऐन र दफा").

## 3. Citing a precedent: what should "उद्धरण कपी ले citation copy गर्छ" say?

### Takeaway
The button copies exactly the NKP citation ("उद्धरण कपी भयो: ने.का.प. २०५२, अङ्क ४, नि.नं. ५०८०"). Lawyers put that in a बहसनोट (also written बहस नोट), a निवेदन or a फिराद. The narration should say what is copied and where it goes, not repeat "उद्धरण … citation".

### Cited Findings
- On-screen toast after clicking: "उद्धरण कपी भयो: ने.का.प. २०५२, अङ्क ४, नि.नं. ५०८०". — `remotion/public/tutorial-capture/t_najir/017-cite-done.png`
- **बहसनोट** (Pleading note): "मुद्दामा सम्बन्धित पक्षका कानून व्यवसायीले आफ्ना पक्षका हितमा निर्णय हुनुपर्ने विषयलाई पुष्टि गरी लेखेको लिखित बहस; बहसबुँदा". The dictionary's definition of a document also lists "फिरादपत्र, प्रतिउत्तरपत्र, पुनरावेदनपत्र, …, निवेदनपत्र, लिखित जवाफ, बहसनोट". — [LC dictionary](https://lawcommission.gov.np/content/13529/law-dictionary/)
- NKP's label for cited precedents is "अवलम्बित नजीर", and judgments write "…ने.का.प. २०२१ नि.नं. २६१ को … मुद्दामा…". — [3221](https://nkp.gov.np/full_detail/3221), [8224](https://nkp.gov.np/full_detail/8224)

### Inferences
- Proposed line: "‘उद्धरण कपी’ थिचे नेपाल कानून पत्रिकाको साल, अङ्क र निर्णय नम्बरसहितको उद्धरण कपी हुन्छ, बहसनोट वा निवेदनमा सिधै टाँस्न मिल्छ।" This improves on v7 ("बहस नोट वा निवेदनमा टाँस्ने उद्धरण कपी हुन्छ") by saying what is copied.
- "धेरै उद्धृत पहिले" (UI) and "धेरै फैसलामा उद्धृत भएको नजिर" are correct. "अवलम्बन गरिएको" is the more formal word, but it would not match the button, so keep "उद्धृत".

### Gaps
- I found no published style guide for citing a precedent inside a बहसनोट (for example whether the party names go before the citation).

## 4. Statute vocabulary, and how the Nepal Law Commission presents acts

### Takeaway
The hierarchy is official: ऐन/संहिता → दफा → उपदफा → खण्ड → उपखण्ड; a नियमावली uses नियम → उपनियम; the constitution uses धारा → उपधारा; "तर" starts the प्रतिबन्धात्मक वाक्यांश (proviso); "स्पष्टीकरण" is an explanation clause. On its site the Law Commission groups laws under **"मौजुदा कानून"** (not "प्रचलित कानून"), with "खण्ड अनुसार" (volumes), "हालसालैका ऐन" and "खारेज भएका कानून". Each act is a PDF that starts with "प्रमाणीकरण र प्रकाशन मिति" and a list of "संशोधन गर्ने ऐन".

### Cited Findings
- Law Commission menu: "मौजुदा कानून" → "संविधान", "ऐन" ("हालसालैका ऐन", "खण्ड अनुसार", "खण्ड बाहेकका ऐन", "वर्णानुक्रम अनुसारको सूची"), "अध्यादेश", "नियमावली" ("खण्ड अनुसार"), "(गठन) आदेश"; also "खारेज भएका कानून". "प्रचलित कानून", "निर्देशिका" and "नेपाल राजपत्र" are not menu labels. — [lawcommission.gov.np](https://lawcommission.gov.np/)
- The act page for मुलुकी अपराध संहिता, २०७४ embeds the act as a PDF. The PDF starts with "प्रमाणीकरण र प्रकाशन मिति २०७४।०६।३०", then a "संशोधन गर्ने ऐन" list with dates (for example "मुलुकी संहिता सम्बन्धी केही नेपाल ऐनलाई संशोधन गर्ने ऐन, २०७५ … २०७६।०१।०२", up to ones from २०८०), then "सम्वत् २०७४ सालको ऐन नं. ३६" and "प्रस्तावना". — [Law Commission page](https://lawcommission.gov.np/content/13454/criminal-code-2074/), [PDF](https://giwmscdnone.gov.np/media/pdf_upload/%E0%A4%AE%E0%A5%81%E0%A4%B2%E0%A5%81%E0%A4%95%E0%A5%80%20%E0%A4%85%E0%A4%AA%E0%A4%B0%E0%A4%BE%E0%A4%A7%20%E0%A4%B8%E0%A4%82%E0%A4%B9%E0%A4%BF%E0%A4%A4%E0%A4%BE%2C%20%E0%A5%A8%E0%A5%A6%E0%A5%AD%E0%A5%AA_it7vg66.pdf)
- Definitions in the LC dictionary:
  - **दफा** (Section): "ऐनभित्र रहने कथनको एक अंश वा बुँदा…; उपदफाहरूको संयुक्त रूप".
  - **उपदफा** (Sub-section): "…दफा अन्तर्गतको बुँदा".
  - **खण्ड** (Clause): "कानूनी धारा वा दफाको उपभाग; उपधारा वा उपदफाका अंश".
  - **उपखण्ड** (Sub-clause): "खण्डअन्तर्गतको बुँदा".
  - **धारा** (Article): "संविधान वा विधानको दफा".
  - **उपधारा**: "धाराको अङ्गिक एकाइ".
  - **अनुसूची** (Annex).
  - **उपबन्ध** (Provision, proviso): "…नियमको अपवाद जनाउने वा प्रतिबन्धन गर्ने प्रावधान; प्रतिबन्धात्मक वाक्यांश".
  - **ऐन** (Act, statute).
  - **संहिता** (Code).
  - **नियमावली** (Regulations, "नियमहरूको सङ्ग्रह").
  - **निर्देशिका** (Guidelines, directives).
  - **कार्यविधि** (Procedures: "ऐन वा नियमावलीले दिएको अधिकार प्रयोग गरी बनाइएको…").
  - **संशोधन** (Amendment: "मौजुदा व्यवस्थामा थप गर्ने, परिमार्जन गर्ने वा झिक्ने काम").
  - **खारिज/खारेज** (Repealed).
  - **राजपत्र** (Gazette: "सरकारका औपचारिक तथा आधिकारिक रूपमा … कानून, निर्णय आदिको विवरण छापिने सरकारी सूचनापत्र").
  - **मौजुद/मौजुदा** (Existing, prevailing).
  
  — [LC dictionary](https://lawcommission.gov.np/content/13529/law-dictionary/)
- The dictionary cites provisions in this standard form: "[हे. दामासाही सम्बन्धी ऐन, २०६३ को दफा ५९ को उपदफा (१) को खण्ड (ख) को स्पष्टीकरण।]", "[हे. मुलुकी देवानी संहिता, २०७४ को दफा ५१८ उपदफा (१) र (२)।]", "[हे. सर्वोच्च अदालत नियमावली, २०७४ को नियम २३ को उपनियम (१)।]". — [LC dictionary](https://lawcommission.gov.np/content/13529/law-dictionary/)
- In the Criminal Code, दफा २०० sits in "परिच्छेद-१५ गैरकानूनी थुना सम्बन्धी कसूर" and is headed "२००. बदनियतपूर्वक थुनछेक गर्न नहुने". Its उपदफा (१) reads "कसैले कुनै व्यक्तिलाई कानून बमोजिम बाहेक अन्य कुनै किसिमले थुनामा राख्न वा राख्न लगाउन हुँदैन". — [Criminal Code PDF](https://giwmscdnone.gov.np/media/pdf_upload/%E0%A4%AE%E0%A5%81%E0%A4%B2%E0%A5%81%E0%A4%95%E0%A5%80%20%E0%A4%85%E0%A4%AA%E0%A4%B0%E0%A4%BE%E0%A4%A7%20%E0%A4%B8%E0%A4%82%E0%A4%B9%E0%A4%BF%E0%A4%A4%E0%A4%BE%2C%20%E0%A5%A8%E0%A5%A6%E0%A5%AD%E0%A5%AA_it7vg66.pdf) (text extracted with some font errors; the wording above is my reading of it)

### Inferences
- "खण्डअनुसार सबै ऐन" in take-3 (मुख्य page) matches the Law Commission's "खण्ड अनुसार" (volumes). But in statute language खण्ड means a clause, so saying "कानून आयोगको खण्डअनुसार" removes the ambiguity.
- "संशोधन चिन्ह" is fine. Lawyers know Law Commission PDFs list the amending acts and mark the amended text.
- If the app's word markers include "तर", the narration could add "‘तर’ (प्रतिबन्धात्मक वाक्यांश)". The script names only "बाहेक, सम्म, मात्र", so don't add "तर" unless the app marks it.
- "आधिकारिक PDF": the Law Commission publishes the updated text of "मौजुदा कानून". Lawyers generally treat the text published in the नेपाल राजपत्र as authoritative. "नेपाल कानून आयोगले प्रकाशित गरेको PDF" is safer than "आधिकारिक PDF" (my inference; I did not find a legal source saying which text prevails).

### Gaps
- I did not confirm the numbering terms of the नेपाल राजपत्र (भाग / खण्ड / सङ्ख्या or अङ्क). The Department of Printing's site was not tried, and the Law Commission pages did not show it. Leave "अङ्क र सालअनुसार" as the app's own wording.
- I did not check which symbols Law Commission PDFs use to mark amendments.
- I could not open the Constitution PDF on lawcommission.gov.np (the old upload link returned 404).

## 5. Short act names and constitutional articles: how should they be said?

### Takeaway
The official form is "मुलुकी अपराध संहिता, २०७४ को दफा २००", and lawyers shorten it to "अपराध संहिताको दफा २००". The script's "मुलुकी अपराध संहिता दफा दुई सय" lacks "को" and sounds like a label read out. For the constitution, "धारा बीस, न्याय सम्बन्धी हक" is correct, because the constitution uses धारा and उपधारा, never दफा.

### Cited Findings
- The LC dictionary writes "[ऐनको नाम], [साल] को दफा X को उपदफा (Y)" (for example "मुलुकी देवानी संहिता, २०७४ को दफा ५१८ उपदफा (१)"). — [LC dictionary](https://lawcommission.gov.np/content/13529/law-dictionary/)
- **धारा** = "संविधान वा विधानको दफा". **उपधारा** = "धाराको अङ्गिक एकाइ". — [LC dictionary](https://lawcommission.gov.np/content/13529/law-dictionary/)
- The project's app notes (CLAUDE.md, recorded from the real app) say the संविधान page shows "नेपालको संविधान · प्रचलित पाठ · स्रोत: नेपाल कानून आयोग". Its search box is labelled **"यस ऐनभित्र: दफा नं. वा शब्द"**, and typing "२०" suggests "धारा २० न्याय सम्बन्धी हक". — `/home/user/-HelloWokil-AI-Studio/CLAUDE.md` (section 5)
- दफा २०० of the Criminal Code is "बदनियतपूर्वक थुनछेक गर्न नहुने". — [Criminal Code PDF](https://giwmscdnone.gov.np/media/pdf_upload/%E0%A4%AE%E0%A5%81%E0%A4%B2%E0%A5%81%E0%A4%95%E0%A5%80%20%E0%A4%85%E0%A4%AA%E0%A4%B0%E0%A4%BE%E0%A4%A7%20%E0%A4%B8%E0%A4%82%E0%A4%B9%E0%A4%BF%E0%A4%A4%E0%A4%BE%2C%20%E0%A5%A8%E0%A5%A6%E0%A5%AD%E0%A5%AA_it7vg66.pdf)

### Inferences
- Proposed spoken form: "…जस्तै ‘अपराध दुई सय’। /hɛloʊwʌkɪl/ आफैँ बुझ्छ, मुलुकी अपराध संहिताको दफा दुई सय, अनि preview पनि देखाउँछ।" Use the year form ("मुलुकी अपराध संहिता, दुई हजार चौहत्तरको दफा दुई सय") only if the screen shows the year.
- "पूरै ऐनभित्र त्यही दफा खुल्छ" is acceptable (the संहिता is enacted as ऐन नं. ३६, २०७४). "पूरै संहिताभित्र" is more exact for this example.
- **App terminology flag (UI, not voice):** if the constitution page's box still says "यस ऐनभित्र: दफा नं. वा शब्द", a lawyer will find it wrong (the constitution is not an ऐन and has धारा, not दफा). The narration says "यस संविधानभित्र box", so either the app has changed since 3 Dec or the voice and screen don't match. Check the 24 Dec capture before voicing.

### Gaps
- I did not check the 24 Dec capture for the constitution box's current label or for what the screen shows for "अपराध २००" (with or without the year).

## 6. AI assistant wording: "कानूनी राय", "अन्तिम राय होइन", checking sources, and the "जग्गा मिचेर पर्खाल" fact pattern

### Takeaway
"जग्गा मिच्नु" is the official term (the LC dictionary has the entry "जग्गा मिच्नु (Land encroachment)"), so the example question is correct Nepali. Lawyers would classify it as a **जग्गा खिचोला** case with a फिराद asking "खिचोला मेटाई (चलन चलाई) पाउँ", which fits the "फिराद तयार गर्ने" next step. "कानूनी राय" is the official term for a legal opinion, so the disclaimer is clearer as "…जवाफ कानूनी राय होइन". "source आफैँ जाँच्नुस्" should name what to check (दफा र नजिर) against what (मूल पाठ).

### Cited Findings
- **जग्गा मिच्नु** (Land encroachment): "कसैको हकभोगको जग्गा अर्काले च्याप्नु, घुसाउनु वा कुनै तरिकाले कब्जा गर्नु; **साँधसँधियारमा रहेको जग्गाजमिन मिचेर एकअर्काले खिचोला गर्नु**…". **खिचोला**: "…गैरकानूनी दावी, जबर्जस्तीसित गरिएको भोग; खरखिचोला" (encroachment). **साँधसँधियार** (Neighbours in boundary): "आफ्ना जग्गा, जमिनसँग जोडिएको जग्गा र सो जग्गाको मालिक; छिमेकी". **चलन चलाउनु**: "फैसलाअनुसार … सम्पत्ति भोगचलन गराइपाउने…". — [LC dictionary](https://lawcommission.gov.np/content/13529/law-dictionary/)
- An NKP decision titled "निर्णय नं. ६६१४ - **खिचोला मेटाई पाउँ समेत**" (ने.का.प. २०५५ अङ्क १०, संयुक्त इजलास) is about a compound wall (पर्खाल) and the plaint "विपक्षीहरुबाट खिचोला मेटाई मेरो नाउँमा दर्ता गरी पाउँ भन्ने … वादीको फिराद दावी". — [nkp.gov.np/full_detail/8224](https://nkp.gov.np/full_detail/8224)
- HelloWokil's own search for "jagga khichola" returns NKP titles "जग्गा खिचोला" and "जग्गा खिचोला चलन". — `t_najir/017-cite-done.png`
- **कानूनी राय** (Legal opinion): "कानूनसम्बन्धी अभिमत … आधिकारिक निकाय वा प्राधिकार व्यक्ति वा अधिकारीबाट कानूनी प्रश्नमा मागिने र दिइने दृष्टिकोणगत बेहोरा". **राय**: "मत; सल्लाह; सुझाब; परामर्श…". — [LC dictionary](https://lawcommission.gov.np/content/13529/law-dictionary/)
- "भिडाउनु" (v7's word for checking sources) has no entry in the LC dictionary. Only "भिडान" appears, in another sense. — [LC dictionary](https://lawcommission.gov.np/content/13529/law-dictionary/)

### Inferences
- Keep "छिमेकीले मेरो जग्गा मिचेर पर्खाल लगायो". The narration says "प्रश्न आफ्नै भाषामा लेख्नुस्", and the dictionary itself glosses साँधसँधियार as "छिमेकी". If the screen is re-recorded someday, a lawyer-style version would be "साँधसँधियारले मेरो सेवाग्राहीको जग्गा मिचेर पर्खाल लगायो, खिचोला मेटाउन के गर्ने? कुन कानून र नजिर लाग्छ?". Only the voice can't be changed here, because the question is probably typed on screen (check the नीति AI capture).
- Disclaimer: "नीति AI सहयोगी मात्र हो, यसको जवाफ कानूनी राय होइन।" is clearer than "अन्तिम राय होइन", which suggests the AI gives a provisional opinion. This is a product and legal claim, so the owner must approve it.
- For checking: "बहसनोट, निवेदन वा फिरादमा प्रयोग गर्नुअघि दफा र नजिर मूल पाठमै हेरेर पुष्टि गर्नुस्।" The word "भिडाउनु" (v7) is understood in everyday Nepali ("नक्कल सक्कलसँग भिडाउनु") and is acceptable. "मूल पाठमै हेरेर पुष्टि गर्नुस्" is plainer and names what to check against (my judgment; no source).

### Gaps
- I did not confirm which section of the मुलुकी देवानी संहिता, २०७४ governs खिचोला (the Civil Code PDF was not fetched). The narration names none, so this does not block the voice.
- I did not check whether the example question in नीति AI is typed on screen (that decides whether it can change).
- "नजिर आकर्षित हुन्छ" (common judgment phrasing for "this precedent applies") is unconfirmed. The button "यो नजिर मेरो मुद्दामा लाग्छ?" is UI and stays anyway.

## 7. Line-by-line verdicts and replacement wording (scope only; UI labels in ‘ ’ unchanged)

### Takeaway
Most lines are right. Change these:
- take-2 line 27: "सिद्धान्त" → "कानूनी सिद्धान्त".
- take-2 line 33: "वर्ष" → "साल", and "अङ्कसहित" → "सङ्ख्यासहित". This is a real ambiguity, because अङ्क is also the NKP issue number in the same sentence.
- take-2 line 35: the preview line (name the full citation and the result).
- take-2 line 37: "उद्धरण कपी ले citation copy गर्छ".
- take-3 line 7: "लामो फैसलाको मुख्य कुरा" → "सारांश". It is the same kind of plain word as the owner's "मुद्दाको कुरा → तथ्य".
- take-3 line 11: the disclaimer and the source check.
- take-3 line 19: "…संहिताको दफा".
- take-3 lines 15/27: the full name "नेपाल कानून आयोग".
- take-3 line 29: "कानून आयोगको खण्डअनुसार".

The v7 proposals in scope are sound. Only v7's "भिडाउनु" and "बहस नोट … उद्धरण" need small upgrades.

### Cited Findings
(Sources for every term are in sections 1–6. Below, R = right, A = acceptable, C = should change.)

**take-2 (नजिर)**

| Line | Now | Verdict | Proposed wording | Basis |
| --- | --- | --- | --- | --- |
| 21 | मेनुमा नजिर मा click गर्नुस्। | R | (no change) | UI |
| 23 | नेपाल कानून पत्रिका को website मा पनि नजिर खोज्न मिल्छ, तर त्यहाँ ठ्याक्कै मिल्ने नेपाली हिज्जेमा… | A | (no change in terms; the spelling claim is not verified here) | NKP has a "शब्दबाट" search ([nkp.gov.np](https://nkp.gov.np/)) |
| 25 | माथि तीन tab छन्: सर्वोच्च नजिर, बुलेटिन र अन्तर्राष्ट्रिय। | R | (no change) | UI; NKP menu has "बुलेटिन" |
| 27 | Search box मा विषय, सिद्धान्त, पक्षको नाम, निर्णय नम्बर वा मुद्दा नम्बर लेख्नुस्। | C (small) | Search box मा विषय, कानूनी सिद्धान्त, पक्षको नाम, निर्णय नम्बर वा मुद्दा नम्बर लेख्नुस्। | App placeholder "विषय, कानूनी सिद्धान्त, पक्षको नाम, निर्णय नं. वा मुद्दा नं." (`t_najir/capture.json`); Constitution 128(4) "कानूनी सिद्धान्त" |
| 27 | जस्तै jagga khichola लेख्नुस्, आफैँ जग्गा खिचोला बन्छ। | R | (no change) | NKP case title "जग्गा खिचोला" |
| 29 | हेडनोटमा मिलेका फैसला पहिले आउँछन्, त्यसपछि फैसलाको पाठमा मिलेका। … नेपाल कानून पत्रिका मा नछापिएका फैसला पनि तल छुट्टै आउँछन्। | A | Optional: हेडनोटमा शब्द मिलेका फैसला पहिले आउँछन्, त्यसपछि पूरा फैसलाको पाठमा मिलेका। … नेपाल कानून पत्रिकामा प्रकाशित नभएका फैसला पनि तल छुट्टै आउँछन्। | App label "ने.का.प. सारांश (हेडनोट)"; UI "नछापिएका २० तल" |
| 31 | सबैभन्दा मिल्दो पहिले मा click गर्नुस्। यहाँ नयाँ, पुरानो, अनि धेरै उद्धृत पहिले पनि छ: धेरै फैसलामा उद्धृत भएको नजिर माथि आउँछ। | A | Take v7: क्रम मिलाउन ‘सबैभन्दा मिल्दो पहिले’ मा click गर्नुस्। यहाँ नयाँ फैसला पहिले, पुरानो पहिले, अनि ‘धेरै उद्धृत पहिले’ पनि छ: धेरै फैसलामा उद्धृत भएको नजिर माथि आउँछ। | "उद्धरण" (LC dictionary) |
| 33 | …इजलास, मुद्दाको किसिम, न्यायाधीश, ऐन र दफा, अनि नेपाल कानून पत्रिका को वर्ष र अङ्क। हरेकमा कति फैसला छन्, अङ्कसहित देखिन्छ। नजिर रत्न मात्र पनि छान्न मिल्छ। | C | …इजलास, मुद्दाको किसिम, न्यायाधीश, ऐन र दफा, अनि नेपाल कानून पत्रिकाको साल र अङ्क। हरेकमा कति फैसला छन्, त्यो सङ्ख्या पनि देखिन्छ। ‘नजिर रत्न मात्र’ पनि छान्न मिल्छ। (Optional: "एकल, संयुक्त, पूर्ण वा विशेष इजलास") | NKP fields "साल", "अंक"; app filter shows एकल इजलास, विशेष इजलास with counts (`t_najir/capture.json`); "नजिर रत्न" unconfirmed |
| 35 | फैसलामा click गरे दायाँ preview खुल्छ: अङ्क, इजलास, न्यायाधीश, अनि कसले जित्यो कसले हार्‍यो। सारांश, तथ्य र कानून tab बाट छिटो बुझ्नुस्। | C | फैसलामा click गरे दायाँ preview खुल्छ: नेपाल कानून पत्रिकाको साल, अङ्क र निर्णय नम्बर, इजलास, फैसला मिति, न्यायाधीश, अनि वादी र प्रतिवादीमध्ये को जित्यो, को हार्‍यो। ‘सारांश’ मा नेपाल कानून पत्रिकाको हेडनोट र ठहर छ; ‘तथ्य’ र ‘कानून’ tab बाट बाँकी कुरा छिटो बुझ्नुस्। (Formal alternative for the result: "…अनि फैसला कसको पक्षमा भयो।") | Screen `017-cite-done.png`; "ठहर" (LC dictionary) |
| 35 | तीरले अर्को नतिजामा जानुस्। | R | (no change) | UI |
| 37 | काम लाग्यो? अनुसन्धानमा राख्नुहोस् मा click गरेर research file मा save गर्नुस्। | R | (no change; optionally ‘अनुसन्धानमा राख्नुहोस्’ in quotes) | UI |
| 37 | उद्धरण कपी ले citation copy गर्छ। | C | ‘उद्धरण कपी’ थिचे नेपाल कानून पत्रिकाको साल, अङ्क र निर्णय नम्बरसहितको उद्धरण कपी हुन्छ, बहसनोट वा निवेदनमा सिधै टाँस्न मिल्छ। | Toast "उद्धरण कपी भयो: ने.का.प. २०५२, अङ्क ४, नि.नं. ५०८०"; "बहसनोट" (LC dictionary) |
| 37 | यो नजिर मेरो मुद्दामा लाग्छ? मा click गरे … / पूरै पढ्न पूरा फैसला खोल्नुहोस् मा click गर्नुस्। | A | Take v7 (labels in ‘ ’, "भन्ने button थिचे") | UI |
| 39 | दुई तीन फैसलामा तुलना tick गरे नीति AI ले तिनको फरक र समानता छुट्याइदिन्छ। | A | v7: दुई–तीन वटा फैसलामा ‘तुलना’ मा tick गरे … | — |
| 41 | बुलेटिन tab मा सर्वोच्च अदालतका बुलेटिन विषयअनुसार छन्। अन्तर्राष्ट्रिय मा भारतको सर्वोच्च अदालतका फैसला AIR वा SCR जस्ता उद्धरणबाट खोजिन्छ। … नजिर सञ्जाल … | R | (no change; let the TTS read AIR/SCR as letters "ए आई आर", "एस सी आर") | NKP menu "बुलेटिन" |

**take-3 (नीति AI)**

| Line | Now | Verdict | Proposed wording | Basis |
| --- | --- | --- | --- | --- |
| 1 | …जस्तै: छिमेकीले मेरो जग्गा मिचेर पर्खाल लगायो, अब मैले के गर्न सक्छु? कुन कानून र नजिर लाग्छ? | R/A | Keep (likely typed on screen). If re-recorded: साँधसँधियारले मेरो सेवाग्राहीको जग्गा मिचेर पर्खाल लगायो, खिचोला मेटाउन के गर्ने? कुन कानून र नजिर लाग्छ? | "जग्गा मिच्नु", "साँधसँधियार … छिमेकी" (LC dictionary); NKP 8224 |
| 3 | उत्तरमा लाग्ने दफा र नजिर छुट्टै card मा आउँछन्, ताकि source आफैँ जाँच्न सकियोस्। | A | उत्तरमा आधार लिइएका दफा र नजिर छुट्टै card मा आउँछन्, ताकि मूल पाठ आफैँ हेरेर पुष्टि गर्न सकियोस्। | — |
| 3 | अर्को कदम ले अब के गर्ने भनेर पनि सुझाउँछ, जस्तै फिराद तयार गर्नुहोस्। | A | v7: ‘अर्को कदम’ मा अब के गर्ने भन्ने सुझाव पनि आउँछ, जस्तै फिराद तयार गर्ने। (A फिराद is correct for a खिचोला matter.) | NKP 8224 "वादीको फिराद दावी" |
| 5 | सुरुको page मा … shortcut छन्। | R | (no change) | UI |
| 7 | …सारांश छानेर send गर्नुस्। लामो फैसलाको मुख्य कुरा केही बेरमै आउँछ। | C | …‘सारांश’ छानेर send गर्नुस्। लामो फैसलाको सारांश केही बेरमै आउँछ। (+ v7: सूचना पढेपछि ‘पढेँ, अगाडि बढ्नुहोस्’ मा click गर्नुस्) | Same plain-word problem as the owner's "मुद्दाको कुरा → तथ्य" |
| 9 | मुद्दा जोड्नुहोस् ले आफ्नो मुद्दाको विवरणसँग जोडेर सोध्न दिन्छ। | A | ‘मुद्दा जोड्नुहोस्’ थिचे तपाईंको मुद्दाको विवरणसँग जोडेर सोध्न मिल्छ। | — |
| 11 | याद राख्नुस्: नीति AI सहयोगी हो, अन्तिम राय होइन। अदालतमा लैजानुअघि source आफैँ जाँच्नुस्। | C | याद राख्नुस्: नीति AI सहयोगी मात्र हो, यसको जवाफ कानूनी राय होइन। बहसनोट, निवेदन वा फिरादमा प्रयोग गर्नुअघि दफा र नजिर मूल पाठमै हेरेर पुष्टि गर्नुस्। (v7's "…अदालतमा पेश गर्नुअघि दफा र नजिर आफैँ एकपटक भिडाउनुस्" is also acceptable.) | "कानूनी राय" (LC dictionary); owner approval needed (claim) |

**take-3 (कानून)**

| Line | Now | Verdict | Proposed wording | Basis |
| --- | --- | --- | --- | --- |
| 13 | मेनुमा कानून मा click गर्नुस्। | R | — | UI |
| 15 | कानून आयोगको website मा ऐन PDF मा हुन्छन्… | C (small) | नेपाल कानून आयोगको website मा ऐन PDF मा हुन्छन्… (rest unchanged) | Official name; act pages embed a PDF ([LC act page](https://lawcommission.gov.np/content/13454/criminal-code-2074/)) |
| 17 | माथि संविधान, ऐन, नियमावली, राजपत्र र अदालत सूचना र फाराम tab छन्। | R | — | Matches Law Commission categories |
| 19 | ‘कुन कानून, कुन दफा?’ box मा ऐनको छोटो नाम र दफा लेख्नुस्, जस्तै अपराध दुई सय। /hɛloʊwʌkɪl/ आफैँ बुझ्छ, मुलुकी अपराध संहिता दफा दुई सय, … पूरै ऐनभित्र त्यही दफा खुल्छ। | C (small) | ‘कुन कानून, कुन दफा?’ लेखिएको box मा ऐनको छोटो नाम र दफा लेख्नुस्, जस्तै ‘अपराध दुई सय’। /hɛloʊwʌkɪl/ आफैँ बुझ्छ: मुलुकी अपराध संहिताको दफा दुई सय, अनि preview पनि देखाउँछ। Enter थिच्नुस्, पूरै संहिताभित्र त्यही दफा खुल्छ। | Citation form "[ऐन], [साल] को दफा" (LC dictionary) |
| 21 | दफामाथि उद्धरण कपी र बुकमार्क छन्। … यस ऐनभित्र box ले ऐनभित्रै खोज्छ। … | A | v7: ‘यस ऐनभित्र’ box मा शब्द वा दफा नम्बर लेखे त्यही ऐनभित्र मात्र खोज्छ। | — |
| 23 | अब थप मा click गर्नुस्। … संशोधन चिन्ह। बाहेक, सम्म, मात्र जस्ता अर्थ बदल्ने शब्दमा चिन्ह पनि लगाउँछ। | A | v7: ‘बाहेक’, ‘सम्म’, ‘मात्र’ जस्ता अर्थ नै फेरिदिने शब्दमा पनि चिन्ह लगाउँछ। (Optional: "संशोधन भएका ठाउँमा चिन्ह"; add "‘तर’" only if the app marks it.) | "प्रतिबन्धात्मक वाक्यांश" under उपबन्ध (LC dictionary) |
| 25 | संविधानमा पनि उस्तै। यस संविधानभित्र box मा बीस लेख्नुस्, धारा बीस, न्याय सम्बन्धी हक आउँछ। | R (terms) | Keep. Check that the box label on screen really says "यस संविधानभित्र" (the 3 Dec notes say "यस ऐनभित्र: दफा नं. वा शब्द") | "धारा" = constitution unit (LC dictionary); CLAUDE.md |
| 27 | शंका लाग्यो? मूल PDF हेर्नुहोस् मा click गर्नुस्, कानून आयोगको आधिकारिक PDF छेउमै खुल्छ। | C (small) | शंका लाग्यो? ‘मूल PDF हेर्नुहोस्’ मा click गर्नुस्, नेपाल कानून आयोगले प्रकाशित गरेको PDF छेउमै खुल्छ। | Official name; "आधिकारिक" vs राजपत्र (inference) |
| 29 | मुख्य page मा नयाँ कानून र संशोधन, अनि खण्डअनुसार सबै ऐन छन्। राजपत्र मा राजपत्रका सूचना अङ्क र सालअनुसार… | C (small) | मुख्य page मा नयाँ कानून र संशोधन, अनि नेपाल कानून आयोगको खण्डअनुसार सबै ऐन छन्। ‘राजपत्र’ मा नेपाल राजपत्रका सूचना साल र अङ्कअनुसार… | Law Commission "खण्ड अनुसार"; खण्ड = clause in statutes (LC dictionary) |

### Inferences
- Words in scope a lawyer would find wrong or odd:
  - "अङ्कसहित" meaning "with counts" (take-2 line 33), because it clashes with the NKP issue number.
  - "सिद्धान्त" without "कानूनी".
  - "मुख्य कुरा" for a judgment's summary.
  - "अन्तिम राय होइन", which is vague next to the established term "कानूनी राय".
  - "source आफैँ जाँच्नुस्", which doesn't say what to check against.
  - "मुलुकी अपराध संहिता दफा दुई सय" without "को".
  
  Nothing else in scope is legally wrong.
- UI and data flags for the owner, which a voice change cannot fix:
  1. The constitution box label may still say "यस ऐनभित्र: दफा नं." on a document that has धारा.
  2. A "पूर्ण इजलास" preview lists only two justices.
  3. "नजिर रत्न" has no official meaning that I could find.
- Spoken-form rules for the TTS text: write "नेपाल कानून पत्रिका" (never ने.का.प.), "निर्णय नम्बर" (never नि.नं.), and numbers as words. "बहसनोट" and "बहस नोट" sound the same.

### Gaps
- I did not see the तथ्य/कानून tab screens or the नीति AI answer screen, so the proposed lines that describe those screens stay general on purpose.
- None of these proposals has been checked with a practising अधिवक्ता. The owner (a lawyer) should approve the term choices, especially "कानूनी राय होइन", "साल" and "पुष्टि गर्नुस्" versus "भिडाउनुस्".
