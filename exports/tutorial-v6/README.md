# HelloWokil tutorial v6: video (आवाज बिना draft, २४ डिसेम्बर २०२६)

Script: `exports/hellowokil-tutorial-script-v6.md` (तपाईंले पूरै राख्न भन्नुभएको, १२,६७२ character)।

**अहिलेको अवस्था (२८ डिसेम्बर):** ०१–०९ मा अब आवाज छ। पूरा video मा अझै आवाज छैन (तपाईंको भनाइ अनुसार)।

- **आवाज:** Ameya – Energetic, Indian Social Media (eleven_v4, एक-एक take)। Govinda को ElevenLabs connector account बाट generate गरेको हो। Script v6 कै शब्द छन्। आवाज १०% छिटो बनाइएको छ, स्वर (pitch) उस्तै छ।
- **नाम:** "हेलो वकिल" दुई शब्दमा लेखेर generate गरियो। जोडेर लेख्दा Scribe ले "HelloKill" सुनेको थियो। दुई ठाउँमा Hello र वकिलबीचको सानो रोकाइ छोट्याइयो।
- **Sync:** Scribe का शब्द-समय अक्षर-अक्षर मिलाइएका छन् (८३–९२%), र हरेक भाग वाक्यबीचको खास रोकाइमा काटिएको छ। Click, ring, zoom र caption बोलेकै बेला आउँछन्।
- **Master:** -14 LUFS, true peak -1.5 dB, TV-range BT.709 (phone र YouTube का लागि)।
- `voice-check-clips.mp3`: नाम, URL, नजिर र "जोडिन्छ" का ८ ठाउँ एकैठाउँ, सुनेर जाँच्न।
- YouTube को title, description र chapter: `youtube.md`।
- पूरा video को copy GitHub मा अट्न अलि बढी compress गरिएको छ (1080p, ६१ MB)।
- Publish नगर्नुहोला।

| Video | फाइल | लम्बाइ (मिनेट:सेकेन्ड) | के छ |
| --- | --- | --- | --- |
| पूरा (आवाज बिना) | `HelloWokil-Tutorial-Full-no-voice.mp4` | १५:०३ | स्वागत, "HelloWokil भित्र के-के छ" परिचय, १० भाग, टिप्स, WhatsApp, logo ending |
| ०१ | `HelloWokil-Tutorial-01-Login-Aaja.mp4` | २:२१ | Login, Free Trial, आज page, Ctrl K, १०३ अदालतको पेशी सूची |
| ०२ | `HelloWokil-Tutorial-02-Najir.mp4` | २:४७ | ने.का.प. सँग तुलना, English अक्षरमा खोज, क्रम, filter, preview, तुलना, बुलेटिन, नजिर सञ्जाल |
| ०३ | `HelloWokil-Tutorial-03-Niti-AI.mp4` | १:५९ | प्रश्न, source card, shortcut, कागजातको सार, तुलना, अनुवाद |
| ०४ | `HelloWokil-Tutorial-04-Kanun.mp4` | २:१२ | कानून आयोगसँग तुलना, "अपराध २००", बुकमार्क, "थप" menu, संविधान, मूल PDF, राजपत्र |
| ०५ | `HelloWokil-Tutorial-05-Masyauda.mp4` | २:१० | तीन तरिका, १५४ ढाँचा, मेरा मस्यौदा |
| ०६ | `HelloWokil-Tutorial-06-Mudda-Peshi.mp4` | २:१८ | अदालतको website सँग तुलना, पक्षको नामबाट खोज, मिति/म्याद, Viber/WhatsApp/SMS, filter, पात्रो |
| ०७ | `HelloWokil-Tutorial-07-Notes.mp4` | १:२५ | नयाँ नोट, बोलेर लेख्ने, AI सार, पिन, खोज |
| ०८ | `HelloWokil-Tutorial-08-Company.mp4` | २:१२ | प्रबन्धपत्रबारे तुलना, AI ले फाराम भर्ने, तीन step, Word |
| ०९ | `HelloWokil-Tutorial-09-Upakaran.mp4` | २:०२ | शुल्क, ब्याज, जग्गा, म्याद, मिति, चेकलिस्ट, स्क्यान, टाइपिङ, शब्दकोश |

## Design

- **Glass browser:** frosted bezel भित्र असली app। Page बदलिँदा crossfade हुन्छ।
- **पहिले पूरा screen, अनि zoom:** नयाँ page आएपछि करिब आधा सेकेन्ड पूरा page देखिन्छ, अनि मात्र camera भित्र जान्छ। एक कुनाबाट अर्को कुनामा जाँदा camera अलि पछाडि हटेर सर्छ, ताकि अचानक नकाटियोस्।
- **Spotlight:** बोलिएको button वरिपरि रातो ring हुन्छ, बाँकी screen अलि अँध्यारो।
- **बाँकी तत्व:**
  - Cursor click र "चरण n" chip।
  - Caption मा button का नाम सुनौलो pill मा।
- **Transition र card:**
  - तुलना card: "त्यहाँ" बनाम "HelloWokil मा"।
  - भागको title card: पछाडि अर्को page धमिलो देखिन्छ।
  - "HelloWokil भित्र के-के छ" मा असली screenshot सहितका ८ card, जुन बोलिँदा बल्छन्।
- **Privacy:** पुराना कुराकानी, DEMO बाहेकका मुद्दा नम्बर, एउटा सेवाग्राहीको नाम र टाइपिङ उदाहरणको एउटा व्यक्तिको नाम blur गरिएका छन्।

## आवाज फेरि बनाउनुपरे

1. Text: `exports/tutorial-v6-tts/take-f1.txt` र `take-2.txt`–`take-5.txt` (कुन take मा कुन भाग: `takes-feature.json`)।
2. mp3 लाई `remotion/public/narration/tutorial6/take-N.raw.mp3` मा राखेर `atempo=1.1` ले `take-N.mp3` बनाउने, Scribe ले `take-N.stt.json`।
3. `TAKES=takes-feature.json python3 remotion/scripts/tutorial/apply-voice-v6.py`, अनि `bash remotion/scripts/tools/render-tutorial6.sh 01 02 … 09`।

## जाँच्नुपर्ने

1. Script v6 मा ⚠ चिन्ह भएका दुई तुलना: अदालतको website र कम्पनी दर्ता।
2. Account को नाम (Ronit Karki) app को watermark र case card मा देखिन सक्छ।
3. YouTube को chapter timestamp र description आवाजपछि बनाउँछु, किनकि समय बदलिन्छ।
