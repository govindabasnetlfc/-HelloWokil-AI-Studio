"""Cuts the narration into readable captions, using the time of every spoken word.
    python3 scripts/introduction/captions.py [srt/vtt output base]   (from remotion/)
Writes src/intro/captions.json, and <base>.srt and <base>.vtt when a base is given."""
import json, sys
V0 = 0.45; END = 119.4
W = json.load(open("src/intro/words.json"))
LINES = """नमस्कार! हेलोवकिलमा तपाईंलाई स्वागत छ।
नजिर खोज्न, कानुनी अनुसन्धान गर्न,
लिखतहरू तयार गर्न र आफ्ना मुद्दाहरू व्यवस्थापन गर्न
तपाईंले दैनिक कति समय खर्च गरिरहनुभएको छ?
यिनै कामहरूलाई सरल, छिटो र प्रभावकारी बनाउन
हामीले विकास गरेका छौँ हेलोवकिल,
नेपाली कानुनी क्षेत्रका लागि AI-powered Legal Platform।
आज, अर्थात् Dashboard।
दैनिक काम, पेशी, तारिख र महत्वपूर्ण गतिविधिहरू
एउटै ठाउँबाट हेर्न सक्नुहुन्छ।
नीति एआई, तपाईंको व्यक्तिगत Legal AI Assistant।
नेपाली वा English मा कानुनी प्रश्न सोध्न,
जटिल विषय बुझ्न र अनुसन्धानमा सहयोग लिन सक्नुहुन्छ।
मुद्दा, अर्थात् Client and Case Management।
Client का विवरण, कागजात, पेशी, तारिख र
मुद्दाको Progress एउटै ठाउँमा व्यवस्थित गर्न सक्नुहुन्छ।
मस्यौदा, अर्थात् AI Drafting।
आवश्यक विवरण दिएर फिरादपत्र, प्रतिउत्तरपत्र, निवेदन लगायतको
प्रारम्भिक मस्यौदा AI को सहयोगमा तयार गर्न र परिमार्जन गर्न सक्नुहुन्छ।
कम्पनी दर्ता। आवश्यक विवरणका आधारमा
प्रबन्धपत्र र नियमावली तयार गर्न सक्नुहुन्छ।
नजिर खोज। निर्णय नम्बर थाहा नभए पनि
मुद्दाको विषयवस्तुका आधारमा
सर्वोच्च अदालतका दस हजारभन्दा बढी नजिरमध्ये
सम्बन्धित नजिर खोज्न र मूल फैसला हेर्न सक्नुहुन्छ।
कानून। ऐन, नियमावली तथा दफाहरू
सहजै खोज्न र अध्ययन गर्न सक्नुहुन्छ।
नोट्स। मुद्दाका तथ्य र बहसका बुँदाहरू
सुरक्षित राख्न सक्नुहुन्छ।
उपकरण। दैनिक अभ्यासमा चाहिने Digital Tools
एउटै ठाउँबाट प्रयोग गर्न सक्नुहुन्छ।
हाम्रो उद्देश्य तपाईंको दैनिक कार्यभार कम गर्नु हो,
ताकि तपाईंले आफ्नो समय कानुनी विश्लेषण,
बहसको तयारी र Client को सेवामा खर्च गर्न सक्नुहोस्।
अब आफ्नै मुद्दाको एउटा नजिर खोजेर
वा पहिलो मस्यौदा तयार गरेर
हेलोवकिलको अनुभव सुरु गर्नुहोस्।
हेलोवकिल। Your AI-powered Legal Workspace.""".split("\n")
SHOW = {"हेलोवकिलमा": "HelloWokil मा", "हेलोवकिल,": "HelloWokil,", "हेलोवकिलको": "HelloWokil को", "हेलोवकिल।": "HelloWokil।", "एआई,": "AI,", "AI-powered": "AI-Powered"}
key = lambda w: w.replace("AI-powered", "AI-Powered").strip()
i = 0; caps = []
for l in LINES:
    ws = l.split(); got = W[i:i + len(ws)]
    assert [key(x[0]) for x in got] == [key(x) for x in ws], (l, [x[0] for x in got])
    caps.append({"a": round(got[0][1] + V0, 2), "b": round(got[-1][2] + V0, 2), "text": " ".join(SHOW.get(x, x) for x in ws)}); i += len(ws)
assert i == len(W), (i, len(W))
for k, c in enumerate(caps): c["b"] = round(min(c["b"] + .35, caps[k + 1]["a"] - .03 if k + 1 < len(caps) else END), 2)
json.dump(caps, open("src/intro/captions.json", "w"), ensure_ascii=False, indent=1)
if len(sys.argv) > 1:
    f = lambda t, s: f"{int(t // 3600):02d}:{int(t // 60) % 60:02d}:{int(t % 60):02d}{s}{round(t % 1 * 1000):03d}"
    open(sys.argv[1] + ".srt", "w", encoding="utf8").write("\n".join(f"{k}\n{f(c['a'], ',')} --> {f(c['b'], ',')}\n{c['text']}\n" for k, c in enumerate(caps, 1)))
    open(sys.argv[1] + ".vtt", "w", encoding="utf8").write("WEBVTT\n\n" + "\n".join(f"{f(c['a'], '.')} --> {f(c['b'], '.')} line:88%\n{c['text']}\n" for c in caps))
print(len(caps), "captions; fastest", max((round(len(c["text"]) / (c["b"] - c["a"]), 1), c["text"]) for c in caps))
