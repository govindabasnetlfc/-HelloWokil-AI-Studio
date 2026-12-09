# HelloWokil launch pamphlet (A5) and Facebook captions (review draft, 9 Dec 2026)

Don't publish or print until the user approves.

## Files

| File | Use |
| --- | --- |
| `exports/hellowokil-launch-pamphlet-A5.png` | Facebook groups, WhatsApp (1748×2480, A5 at 300 dpi). Has the countdown "लन्च हुन ७ दिन मात्र बाँकी". |
| `exports/hellowokil-launch-pamphlet-A5.pdf` | The same design as an A5 PDF. |
| `exports/hellowokil-launch-pamphlet-A5-print.pdf` / `.png` | For printing: the countdown tile reads "लन्च नजिकै · आजै सुरु गर्नुहोस्", so it does not go out of date. |
| `print/launch-pamphlet/` | Editable source: `pamphlet.html`, `render.cjs` (`node render.cjs <days> <outBase>`), `make-qr.cjs`, `qr-whatsapp.svg`, `app-draft.jpg`. |

A new day's countdown image takes one command: `cd print/launch-pamphlet && node render.cjs 6 ../../exports/hellowokil-launch-pamphlet-A5-day6`.

## What changed from the old pamphlet (the one that converted)

- **Kept:** the hook "कानुनी काम जटिल होला, गर्ने तरिका किन जटिल बनाउने?", the five feature rows with three steps each, the stats strip, the contacts and the review line.
- **New:**
  - a navy launch hero with the "लन्च हुन ७ दिन मात्र बाँकी" calendar;
  - a phone showing the real HelloWokil demo screen (the sample फिरादपत्र on hellowokil.com, with "जाँच्न बाँकी" and "approve");
  - the website's slogan "घण्टौँको नजिर खोज, अब मिनेटमै।" and two trust points.
- **मस्यौदा तयारी:** moved to the top as "★ मुख्य सुविधा". Its three steps are now the website's: लेख्नुहोस् वा बोलेर भन्नुहोस् → Niti AI ले नजिर र कानून आफैँ खोज्छ → जाँचेर, approve गरी Word मा।
- **मुद्दा व्यवस्थापन, step 3:** now "पेशी मिति र आदेश आफैँ आउँछ" (from the website).
- **Numbers:** updated to hellowokil.com as of 9 Dec 2026. The old figures were १०,५४९+ नजिर, ७४०+ ऐन/नियम, ३४,०५८+ दफा and "६६ वर्ष".
- **CTA:** a big CTA block: "लन्चअघि नै, आजै सुरु गर्नुहोस्।", निःशुल्क डेमो and Free Trial buttons, WhatsApp +977 9823946988 in green, and a QR that opens https://wa.me/9779823946988. The QR was decoded back and checked.

## Facts on the pamphlet and where they come from

Source for all of these: hellowokil.com, checked 9 Dec 2026.

- ११,०६७ ने.का.प. नजिर (वि.सं. २०१५–२०८३), सर्वोच्च अदालत बुलेटिनका ११,१२२ फैसला, ७४६ ऐन-नियम, ३४,०८७ दफा.
- "घण्टौँको नजिर खोज, अब मिनेटमै।"
- Three steps to a sample फिरादपत्र; write, speak, or attach a PDF, Word file or photo.
- "प्रमाणित स्रोत मात्र: नेपाल कानून पत्रिका र नेपाल राजपत्रबाट, citation सहित".
- "एउटा फर्मको मुद्दा अर्को फर्मले देख्दैन".
- "तपाईंले approve नगरी केही तयार हुँदैन".
- पेशी सूचीबाट पेशी मिति र आदेश आफैँ आउँछ; वि.सं. पात्रोमा पेशी, तारेख र म्याद.
- "१० मिनेटको demo। Online वा तपाईंको कार्यालयमा।"
- Pricing page: "डेमो निःशुल्क छ, कुनै भुक्तानी चाहिँदैन".
- Tools: अदालती शुल्क क्याल्कुलेटर, हदम्याद तालिका, वि.सं.–ई.सं. मिति, कम्पनी दर्ता.
- Phone and WhatsApp +977 9823946988 (on the website and from the user).

## Please check before printing

1. The three old numbers (9840777658, 9861516631, 9861679132) are kept small under WhatsApp. Keep them or remove them?
2. Launch date: give me the date and I'll print it on the tile. The print version has no date for now.
3. The trial length is not on the website, so only "Free Trial" is written (no "१४ दिने"). The pricing page talks about a waitlist; make sure new users can start a trial right away.
4. "वकिल नोट्स" is from the old pamphlet; I could not see it on the public site.
5. The PDF is exact A5 with no bleed. If the press asks for 3 mm bleed, tell me and I'll make that version.

## Facebook group post

```
🚀 लन्च हुन अब ७ दिन मात्र बाँकी!

कानुनी काम जटिल होला, गर्ने तरिका किन जटिल बनाउने?

नजिर खोज्न घण्टौँ, मस्यौदा लेख्न दिनभरि, पेशीको मिति सम्झन छुट्टै डायरी…
HelloWokil मा यी सबै एउटै ठाउँमा:

✅ मस्यौदा तयारी: मुद्दाको कुरा लेख्नुहोस् वा बोलेर भन्नुहोस्। Niti AI ले नजिर र कानून आफैँ खोज्छ। तपाईं जाँचेर Word मा निकाल्नुहोस्।
✅ नजिर खोज: ११,०६७ ने.का.प. नजिर (वि.सं. २०१५–२०८३), सर्वोच्च अदालत बुलेटिनका ११,१२२ फैसला, ७४६ ऐन-नियमका ३४,०८७ दफा।
✅ Niti AI: प्रश्न सोध्नुहोस्, स्रोतसहित उत्तर पाउनुहोस्।
✅ मुद्दा व्यवस्थापन: पेशी, तारेख र म्याद वि.सं. पात्रोमा। पेशी मिति र आदेश आफैँ आउँछ।
🔒 फर्मको डेटा गोप्य: एउटा फर्मको मुद्दा अर्को फर्मले देख्दैन।
⚖️ तपाईंले approve नगरी कुनै मस्यौदा तयार हुँदैन। निर्णय तपाईंको।

घण्टौँको नजिर खोज, अब मिनेटमै।

लन्चअघि नै आजै निःशुल्क डेमो बुक गर्नुहोस् वा Free Trial सुरु गर्नुहोस्।
१० मिनेटको डेमो · Online वा तपाईंकै कार्यालयमा · कुनै भुक्तानी चाहिँदैन

थप जानकारीका लागि +977 9823946988 मा हामीलाई WhatsApp सन्देश पठाउनुहोस्।
👉 WhatsApp मा कुराकानी सुरु गर्नुहोस्: https://wa.me/9779823946988
🌐 hellowokil.com

#HelloWokil #NepalLaw #LegalAI #अधिवक्ता #वकिल #नजिर #कानुन #LawFirmNepal
```

## Facebook comments (short)

1. Under a post about legal research or नजिर:
```
नजिर खोज्न घण्टौँ लाग्छ भने HelloWokil हेर्नुहोस्: ११,०६७ ने.का.प. नजिर र ७४६ ऐन-नियम एकै ठाउँमा, मस्यौदा पनि Word मा। लन्च हुन ७ दिन बाँकी, आजै निःशुल्क डेमो 👉 https://wa.me/9779823946988
```
2. Under a post about drafting:
```
मस्यौदा छिटो चाहियो? मुद्दाको कुरा लेख्नुहोस्, Niti AI ले नजिर र कानून खोज्छ, तपाईं जाँचेर Word मा निकाल्नुहोस्। निःशुल्क डेमोका लागि WhatsApp 👉 https://wa.me/9779823946988
```
3. Under a post about पेशी or तारेख:
```
पेशी, तारेख र म्याद छुट्ने डर? HelloWokil मा पेशी मिति र आदेश आफैँ आउँछ। लन्चअघि नै आजै सुरु गर्नुहोस् 👉 https://wa.me/9779823946988
```
4. Reply to "कसरी सुरु गर्ने?" or "मूल्य कति?":
```
नमस्ते 🙏 डेमो निःशुल्क छ, कुनै भुक्तानी चाहिँदैन। शुल्क फर्ममा कति जना वकिल हुनुहुन्छ, त्यसै अनुसार हुन्छ। +977 9823946988 मा WhatsApp गर्नुहोस् 👉 https://wa.me/9779823946988
```

## WhatsApp forward (with the pamphlet image)

```
नमस्ते 🙏 HelloWokil लन्च हुन ७ दिन मात्र बाँकी!
नजिर खोज, मस्यौदा तयारी र मुद्दा व्यवस्थापन, सबै एउटै प्लेटफर्ममा।
लन्चअघि नै आजै निःशुल्क डेमो वा Free Trial सुरु गर्नुहोस्।
👉 https://wa.me/9779823946988 · hellowokil.com
```

## Slogans

From the user or hellowokil.com:
- कानुनी काम जटिल होला, गर्ने तरिका किन जटिल बनाउने?
- HelloWokil — अब वकालत अझ स्मार्ट।
- घण्टौँको नजिर खोज, अब मिनेटमै।
- HelloWokil ले गति दिन्छ, निर्णय तपाईंको।

New:
- लन्चअघि नै, आजै सुरु गर्नुहोस्।
- बहस तपाईंको, खोज र मस्यौदा HelloWokil को।
- फाइलको थुप्रो होइन, एउटै स्क्रिन।
- नजिर, ऐन, मस्यौदा, पेशी: सबै एकै ठाउँमा।
- आजै डेमो, भोलिदेखि फरक।
- पेशीको मिति र आदेश, आफैँ तपाईंसम्म।
- स्मार्ट वकिलको स्मार्ट साथी।
