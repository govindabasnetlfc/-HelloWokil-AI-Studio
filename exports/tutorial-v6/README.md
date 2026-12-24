# HelloWokil tutorial v6: video (आवाज बिना draft, २४ डिसेम्बर २०२६)

Script: `exports/hellowokil-tutorial-script-v6.md` (तपाईंले पूरै राख्न भन्नुभएको, १२,६७२ character)।

**अहिलेको अवस्था:** यी video मा आवाज छैन, sound effect र अन्त्यको logo ending मात्र छ।

- तलको caption ले आवाज कहाँ बोलिन्छ भनेर देखाउँछ।
- समय अहिले अनुमानले राखिएको छ। आवाज आएपछि हरेक शब्दको खास समयमा फेरि मिलाइन्छ, त्यसैले लम्बाइ अलि फरक पर्छ।
- पूरा video को यो copy GitHub मा अट्न अलि बढी compress गरिएको छ (1080p, ६१ MB)। आवाजसहितको final पूरा quality मा बन्छ।
- Publish नगर्नुहोला।

| Video | फाइल | लम्बाइ (मिनेट:सेकेन्ड, अहिले) | के छ |
| --- | --- | --- | --- |
| पूरा | `HelloWokil-Tutorial-Full-no-voice.mp4` | १५:०३ | स्वागत, "HelloWokil भित्र के-के छ" परिचय, १० भाग, टिप्स, WhatsApp, logo ending |
| ०१ | `HelloWokil-Tutorial-01-Login-Aaja-no-voice.mp4` | २:२१ | Login, Free Trial, आज page, Ctrl K, १०३ अदालतको पेशी सूची |
| ०२ | `HelloWokil-Tutorial-02-Najir-no-voice.mp4` | २:४७ | ने.का.प. सँग तुलना, English अक्षरमा खोज, क्रम, filter, preview, तुलना, बुलेटिन, नजिर सञ्जाल |
| ०३ | `HelloWokil-Tutorial-03-Niti-AI-no-voice.mp4` | १:५९ | प्रश्न, source card, shortcut, कागजातको सार, तुलना, अनुवाद |
| ०४ | `HelloWokil-Tutorial-04-Kanun-no-voice.mp4` | २:१२ | कानून आयोगसँग तुलना, "अपराध २००", बुकमार्क, "थप" menu, संविधान, मूल PDF, राजपत्र |
| ०५ | `HelloWokil-Tutorial-05-Masyauda-no-voice.mp4` | २:१० | तीन तरिका, १५४ ढाँचा, मेरा मस्यौदा |
| ०६ | `HelloWokil-Tutorial-06-Mudda-Peshi-no-voice.mp4` | २:१८ | अदालतको website सँग तुलना, पक्षको नामबाट खोज, मिति/म्याद, Viber/WhatsApp/SMS, filter, पात्रो |
| ०७ | `HelloWokil-Tutorial-07-Notes-no-voice.mp4` | १:२५ | नयाँ नोट, बोलेर लेख्ने, AI सार, पिन, खोज |
| ०८ | `HelloWokil-Tutorial-08-Company-no-voice.mp4` | २:१२ | प्रबन्धपत्रबारे तुलना, AI ले फाराम भर्ने, तीन step, Word |
| ०९ | `HelloWokil-Tutorial-09-Upakaran-no-voice.mp4` | २:०२ | शुल्क, ब्याज, जग्गा, म्याद, मिति, चेकलिस्ट, स्क्यान, टाइपिङ, शब्दकोश |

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

## भोलि आवाज थप्ने तरिका

1. ElevenLabs मा Ameya, v4, stability 50, similarity 75, speed १.१ मा `exports/tutorial-v6-tts/take-1.txt` देखि `take-5.txt` सम्म, एक-एक गरी generate गर्नुस्।
2. पाँचवटा mp3, take-1 देखि take-5 नाम राखेर, पठाउनुस्।
3. म Scribe बाट शब्दको समय निकालेर (`apply-voice-v6.py`) सबै १० video फेरि render गर्छु। Click, zoom र caption आवाजसँगै मिल्छन्।

## जाँच्नुपर्ने

1. Script v6 मा ⚠ चिन्ह भएका दुई तुलना: अदालतको website र कम्पनी दर्ता।
2. Account को नाम (Ronit Karki) app को watermark र case card मा देखिन सक्छ।
3. YouTube को chapter timestamp र description आवाजपछि बनाउँछु, किनकि समय बदलिन्छ।
