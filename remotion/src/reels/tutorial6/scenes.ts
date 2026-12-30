import { CONSENT, FINAL_DRAFT, S, T, type Box, type Shot } from "../tutorial/shots";
import type { BodyId, Phr } from "./data";
import type { Beat, Compare } from "./stage";

// What the screen shows on each spoken phrase of script v6, body by body. Boxes are CSS px of the
// 1600×900 captures (demo account, 23–24 Dec 2026); `true` uses the box the capture recorded.
const b = (when: number, shot: Shot, o: Partial<Beat> = {}): Beat => ({ at: when, shot, ...o });
const run = (shots: Shot[], from: number, to: number, o: Partial<Beat> = {}): Beat[] =>
  shots.map((s, i) => ({ at: Math.round(from + ((to - from) * i) / Math.max(1, shots.length)), shot: s, cut: i > 0, ...o }));
const last = <X,>(a: X[]) => a[a.length - 1];

// The collapsed left menu: an item's box from the y of its label.
const NAV = (label: number): Box => ({ x: 6, y: label - 46, w: 68, h: 62 });
const MENU = { aj: 120, niti: 185, mudda: 252, masyauda: 316, company: 381, najir: 474, kanun: 540, notes: 606, tools: 671 };

// Private text kept out of the video.
const CONV: Box = { x: 88, y: 165, w: 247, h: 735 }; // Niti AI: older questions in the conversation list
const CP_HOME: Box = { x: 1284, y: 312, w: 112, h: 30 }; // आज: a non-DEMO case number in "अपडेट बाँकी"
const CP_TOP: Box = { x: 1286, y: 314, w: 106, h: 28 }; // the same on the 23 Dec capture
const DOC_CLIENT: Box = { x: 150, y: 408, w: 330, h: 66 }; // a client name on the documents page
const NAMECHIP: Box = { x: 612, y: 768, w: 220, h: 40 }; // a person's name among the typing examples

export type Scene = { beats: Beat[]; cards: Compare[] };

const login = (P: Phr): Scene => {
  const L = S("t_login", "login");
  const BOX: Box = { x: 985, y: 200, w: 470, h: 480 };
  const EMAIL: Box = { x: 1015, y: 459, w: 390, h: 40 };
  const PASS: Box = { x: 1015, y: 546, w: 390, h: 40 };
  const d = { dots: [PASS] };
  return {
    cards: [],
    beats: [
      b(P.start, L, { step: "Browser मा app.hellowokil.com" }),
      b(P.at("दायाँपट्टि login गर्ने box"), L, { cam: BOX, ring: { x: 1000, y: 280, w: 420, h: 380 } }),
      b(P.at("पहिलोपटक हो भने"), L, { cam: BOX, ring: { x: 1206, y: 306, w: 200, h: 50 }, step: "Free Trial · दस दिन" }),
      b(P.at("Account छ भने"), L, { cam: BOX, ring: EMAIL, step: "Email र password" }),
      b(P.at("आँखाको चिन्हमा"), L, { ...d, cam: BOX, ring: { x: 1362, y: 548, w: 40, h: 38 }, step: "Password देखाउने" }),
      b(P.at("अनि यो login button"), L, { ...d, cam: BOX, click: { x: 1015, y: 600, w: 390, h: 42 }, ring: { x: 1015, y: 600, w: 390, h: 42 }, step: "लगइन गर्नुहोस्" }),
      b(P.at("Password बिर्सनुभयो भने"), L, { ...d, cam: BOX, ring: { x: 1296, y: 508, w: 114, h: 30 }, step: "पासवर्ड बिर्सनुभयो?" }),
      b(P.at("माथिको ने र EN"), L, { ...d, cam: BOX, ring: { x: 1352, y: 228, w: 86, h: 38 }, step: "भाषा: ने · EN" }),
    ],
  };
};

const home = (P: Phr): Scene => {
  const top = S("t_home", "list-before");
  const menu = S("t_home", "home");
  const bl = { blur: [CP_TOP] };
  const listAt = P.at("अब आजको पेशी सूची");
  const cl = S("t_deep2", "causelist-open");
  const clb = { blur: [CP_HOME] };
  return {
    cards: [],
    beats: [
      b(P.start, top, bl),
      b(P.at("बायाँको मेनुमा"), menu, { ...bl, ring: { x: 8, y: 78, w: 282, h: 616 }, step: "मेनु" }),
      b(P.at("माथिको यो search box"), top, { ...bl, ring: { x: 874, y: 13, w: 342, h: 38 }, cam: { x: 700, y: 0, w: 900, h: 330 }, step: "सबैतिर खोज्नुहोस्" }),
      b(P.at("Ctrl र K"), S("t_home", "ctrlk"), { ...bl, step: "Ctrl + K", cam: { x: 420, y: 10, w: 760, h: 440 } }),
      b(P.at("जस्तै अंश टाइप"), S("t_home", "ctrlk-typed"), { ...bl, cam: { x: 420, y: 10, w: 760, h: 440 } }),
      b(P.at("माथिको रातो नयाँ button"), S("t_home", "new-before"), { ...bl, click: true, ring: true, cam: { x: 1000, y: 0, w: 600, h: 330 } }),
      b(P.at("माथिको रातो नयाँ button") + 40, S("t_home", "new-open"), { ...bl, cam: { x: 1100, y: 0, w: 500, h: 330 }, step: "नयाँ: मुद्दा · मस्यौदा · कुराकानी · कागजात" }),
      b(P.at("माथि यो हप्ताको"), top, { ...bl, ring: { x: 108, y: 180, w: 986, h: 116 }, cam: { x: 90, y: 140, w: 1020, h: 460 }, step: "यो हप्ताको पात्रो" }),
      b(P.at("आज अदालतमा खण्डमा"), top, { ...bl, ring: { x: 110, y: 338, w: 984, h: 236 }, cam: { x: 90, y: 140, w: 1020, h: 460 }, step: "आज अदालतमा" }),
      b(P.at("दायाँको अपडेट बाँकी"), top, { ...bl, ring: { x: 1121, y: 143, w: 448, h: 405 }, cam: { x: 1040, y: 120, w: 560, h: 460 }, step: "अपडेट बाँकी" }),
      b(P.at("यो button मा click गरेर लेख्नुस्"), top, { ...bl, ring: { x: 1474, y: 224, w: 80, h: 40 }, cam: { x: 1040, y: 120, w: 560, h: 460 }, step: "अपडेट" }),
      b(P.at("तल गुज्रन नहुने"), top, { ...bl, ring: { x: 1121, y: 558, w: 448, h: 146 }, cam: { x: 1040, y: 440, w: 560, h: 460 }, step: "म्याद" }),
      b(P.at("आउँदा तारेखहरू छन्"), top, { ...bl, ring: { x: 1121, y: 710, w: 448, h: 188 }, cam: { x: 1040, y: 440, w: 560, h: 460 }, step: "आउँदा पेशी र तारेख" }),
      b(listAt, S("t_deep2", "causelist-before"), { ...clb, click: true, ring: true, cam: { x: 1000, y: 40, w: 600, h: 330 }, step: "आजको पेशी सूची" }),
      b(listAt + 44, cl, clb),
      b(P.at("एक सय तीन अदालत"), cl, { ...clb, ring: { x: 456, y: 146, w: 320, h: 34 }, cam: { x: 440, y: 100, w: 720, h: 420 }, step: "१०३ अदालत, एकैठाउँ" }),
      b(P.at("सर्वोच्च, उच्च र जिल्ला"), S("t_deep2", "causelist-high-before"), { ...clb, click: true, ring: { x: 460, y: 240, w: 300, h: 40 }, cam: { x: 440, y: 100, w: 720, h: 420 } }),
      b(P.at("सर्वोच्च, उच्च र जिल्ला") + 40, S("t_deep2", "causelist-high-done"), { ...clb, cam: { x: 440, y: 100, w: 720, h: 700 } }),
      b(P.at("अदालतको नाम खोज्नुस्"), cl, { ...clb, ring: { x: 460, y: 192, w: 680, h: 40 }, cam: { x: 440, y: 100, w: 720, h: 420 }, step: "अदालत खोज्नुस्" }),
      b(P.at("click गर्नासाथ सिधै"), cl, { ...clb, ring: { x: 460, y: 344, w: 336, h: 50 }, cam: { x: 440, y: 100, w: 720, h: 420 }, step: "सिधै आधिकारिक पेशी सूची" }),
    ],
  };
};

const najir = (P: Phr): Scene => {
  const home0 = S("t_deep", "najir-home");
  const types = T("t_deep", "najir-type");
  const res = S("t_deep2", "najir-results");
  const pv = S("t_deep2", "filter-before"); // preview fully loaded, nothing open over it
  const SEARCH: Box = { x: 60, y: 60, w: 1000, h: 380 };
  const tabAt = P.at("सारांश, तथ्य र कानून");
  const cmpAt = P.at("दुई–तीन वटा फैसलामा");
  const PREV: Box = { x: 1045, y: 122, w: 538, h: 760 };
  return {
    cards: [
      {
        from: P.at("नेपाल कानून पत्रिकाको website"), to: P.end("सिधै प्रयोग गर्न मिल्छ") + 20, leftAt: P.at("नेपाल कानून पत्रिकाको website"), rightAt: P.at("यहाँ English अक्षरमा"),
        left: { title: "नेपाल कानून पत्रिका website", rows: ["ठ्याक्कै मिल्ने नेपाली हिज्जे चाहिन्छ", "रोमन \"bahubibaha\" → ० नतिजा"] },
        right: { title: "HelloWokil मा", rows: ["English अक्षरमा: jagga khichola", "बोलेर पनि खोजिन्छ", "Save · तुलना · मस्यौदामा सिधै"] },
        note: "nkp.gov.np मा २४ डिसेम्बर २०२६ मा जाँचिएको",
      },
    ],
    beats: [
      b(P.start, home0, { ring: NAV(MENU.najir), step: "मेनु → नजिर" }),
      b(P.at("माथि तीन tab"), home0, { ring: { x: 150, y: 62, w: 300, h: 44 }, cam: { x: 80, y: 20, w: 900, h: 320 }, step: "सर्वोच्च नजिर · बुलेटिन · अन्तर्राष्ट्रिय" }),
      b(P.at("Search box मा"), types[0], { ring: { x: 96, y: 128, w: 690, h: 48 }, cam: SEARCH, step: "विषय, पक्ष वा नम्बर" }),
      ...run(types, P.at("जस्तै jagga khichola"), P.end("जग्गा खिचोला बन्छ"), { cam: SEARCH, step: "English अक्षरमा: jagga khichola" }),
      b(P.at("Mic थिचेर"), last(types), { ring: { x: 744, y: 132, w: 38, h: 38 }, cam: SEARCH, step: "बोलेर खोज्नुहोस्" }),
      b(P.at("अनि यो खोज्नुहोस् button"), last(types), { click: { x: 903, y: 130, w: 113, h: 46 }, cam: SEARCH, step: "खोज्नुहोस्" }),
      b(P.at("हेडनोटमा मिलेका"), S("t_deep2", "count-before"), { click: true, ring: true, cam: { x: 80, y: 150, w: 760, h: 330 } }),
      b(P.at("हेडनोटमा मिलेका") + 40, S("t_deep2", "count-open"), { cam: { x: 80, y: 150, w: 760, h: 330 }, ring: { x: 320, y: 230, w: 330, h: 190 }, step: "हेडनोटमा मिलेका पहिले" }),
      b(P.at("खोजेका शब्द पहेँलो"), res, { cam: { x: 96, y: 240, w: 924, h: 195 }, ring: { x: 96, y: 240, w: 924, h: 195 } }),
      b(P.at("नेपाल कानून पत्रिकामा नछापिएका"), res, { cam: { x: 80, y: 150, w: 760, h: 300 }, ring: { x: 92, y: 192, w: 256, h: 30 }, step: "नछापिएका फैसला पनि" }),
      b(P.at("क्रम बदल्न यहाँ click"), S("t_deep2", "sort-before"), { click: true, ring: true, step: "क्रम" }),
      b(P.at("क्रम बदल्न यहाँ click") + 36, S("t_deep2", "sort-open"), { cam: { x: 700, y: 170, w: 520, h: 290 }, ring: { x: 848, y: 235, w: 218, h: 190 } }),
      b(P.at("धेरै उद्धृत पहिले पनि"), S("t_deep2", "sort-cited-before"), { click: true, ring: true, cam: { x: 700, y: 170, w: 520, h: 290 }, step: "धेरै उद्धृत पहिले" }),
      b(P.at("धेरै फैसलामा उद्धृत"), S("t_deep2", "sort-cited-done")),
      b(P.at("फिल्टर मा click"), S("t_deep2", "filter-before"), { click: true, ring: true, step: "फिल्टर" }),
      b(P.at("फिल्टर मा click") + 36, S("t_deep2", "filter-open"), { cam: { x: 235, y: 185, w: 658, h: 705 } }),
      b(P.at("पछिल्लो पाँच वा"), S("t_deep2", "filter-open"), { cam: { x: 235, y: 185, w: 658, h: 705 }, ring: { x: 250, y: 200, w: 310, h: 180 }, step: "फैसला वर्ष" }),
      b(P.at("इजलास, मुद्दाको किसिम"), S("t_deep2", "filter-open"), { cam: { x: 235, y: 185, w: 658, h: 705 }, ring: { x: 250, y: 395, w: 310, h: 200 }, step: "इजलास" }),
      b(P.at("मुद्दाको किसिम, न्यायाधीश"), S("t_deep2", "filter-open"), { cam: { x: 235, y: 185, w: 658, h: 705 }, ring: { x: 575, y: 200, w: 300, h: 400 }, step: "मुद्दाको किसिम" }),
      b(P.at("न्यायाधीश, ऐन र दफा"), S("t_deep2", "filter-open"), { cam: { x: 235, y: 185, w: 658, h: 705 }, ring: { x: 575, y: 610, w: 300, h: 170 }, step: "न्यायाधीश · ऐन र दफा" }),
      b(P.at("हरेकमा कति फैसला"), S("t_deep2", "filter-open"), { cam: { x: 235, y: 185, w: 658, h: 705 }, ring: { x: 820, y: 278, w: 64, h: 312 }, step: "कति फैसला छन्, अङ्कसहित" }),
      b(P.at("नजिर रत्न मात्र पनि"), S("t_deep2", "filter-open"), { cam: { x: 235, y: 185, w: 658, h: 705 }, ring: { x: 250, y: 638, w: 170, h: 44 }, step: "नजिर रत्न मात्र" }),
      b(P.at("फैसलामा click गरे दायाँ"), pv, { ring: PREV, step: "Preview" }),
      b(P.at("अङ्क, इजलास, न्यायाधीश"), pv, { cam: { x: 1045, y: 130, w: 538, h: 330 }, ring: { x: 1060, y: 175, w: 520, h: 120 } }),
      b(P.at("अनि फैसला कसको पक्षमा"), pv, { cam: { x: 1045, y: 130, w: 538, h: 330 }, ring: { x: 1065, y: 330, w: 500, h: 100 }, step: "फैसला कसको पक्षमा" }),
      b(tabAt, S("t_najir", "tab-तथ्य-before"), { click: true, cam: { x: 1030, y: 380, w: 570, h: 460 }, step: "सारांश · तथ्य · कानून" }),
      b(tabAt + 36, S("t_najir", "tab-तथ्य-done"), { cam: { x: 1030, y: 380, w: 570, h: 460 } }),
      b(tabAt + 52, S("t_najir", "tab-कानून-before"), { click: true, cut: true, cam: { x: 1030, y: 380, w: 570, h: 460 } }),
      b(tabAt + 84, S("t_najir", "tab-कानून-done"), { cam: { x: 1030, y: 380, w: 570, h: 460 } }),
      b(P.at("तीरले अर्को नतिजामा"), pv, { cam: { x: 1045, y: 110, w: 538, h: 300 }, ring: { x: 1065, y: 133, w: 200, h: 34 }, step: "अघिल्लो · अर्को नतिजा" }),
      b(P.at("अनुसन्धानमा राख्नुहोस् मा click"), S("t_najir", "save-before"), { click: true, ring: true, step: "अनुसन्धानमा राख्नुहोस्" }),
      b(P.at("अनुसन्धानमा राख्नुहोस् मा click") + 40, S("t_najir", "save-open")),
      b(P.at("उद्धरण कपी थिचे"), S("t_najir", "cite-before"), { click: true, ring: true, step: "उद्धरण कपी" }),
      b(P.at("उद्धरण कपी थिचे") + 34, S("t_najir", "cite-done")),
      b(P.at("यो नजिर तपाईंको मुद्दामा"), S("t_najir", "tab-सारांश-done"), { ring: { x: 1058, y: 832, w: 514, h: 46 }, cam: { x: 1030, y: 560, w: 570, h: 340 }, step: "नीति AI लाई सोध्नुहोस्" }),
      b(P.at("पूरै पढ्न"), S("t_najir", "full-before"), { click: true, ring: true, step: "पूरा फैसला खोल्नुहोस्" }),
      b(P.at("पूरै पढ्न") + 40, S("t_najir", "reader-top")),
      b(cmpAt, S("najir", "compare-1-before"), { click: true, step: "तुलना मा tick" }),
      b(cmpAt + 30, S("najir", "compare-2-before"), { click: true, cut: true }),
      b(cmpAt + 62, S("najir", "compare-bar")),
      b(P.at("नीति AI ले ती फैसलामा"), S("najir", "compare-go-before"), { click: true, ring: true }),
      b(P.at("नीति AI ले ती फैसलामा") + 36, S("najir", "compare-3")),
      b(P.at("नीति AI ले ती फैसलामा") + 76, S("najir", "compare-4")),
      b(P.at("बुलेटिन tab मा"), S("t_deep", "bulletins"), { step: "बुलेटिन" }),
      b(P.at("अन्तर्राष्ट्रिय tab मा भारतको"), S("t_deep", "foreign"), { ring: { x: 100, y: 128, w: 1150, h: 48 }, cam: { x: 80, y: 60, w: 1520, h: 260 }, step: "अन्तर्राष्ट्रिय: AIR · SCR" }),
      b(P.at("त्यहाँको नजिर सञ्जाल"), S("t_deep", "network-before"), { click: true, ring: true, cam: { x: 1100, y: 140, w: 500, h: 200 }, step: "नजिर सञ्जाल" }),
      b(P.at("त्यहाँको नजिर सञ्जाल") + 40, S("t_deep", "network-open")),
      b(P.at("चित्रमै देखाउँछ"), S("t_deep", "network-open"), { ring: { x: 116, y: 870, w: 736, h: 30 } }),
    ],
  };
};

const niti = (P: Phr): Scene => {
  const types = T("niti", "type");
  const homeT = types[0];
  const fin = S("niti", "answer-final");
  const bl = { blur: [CONV] };
  const BOX: Box = { x: 560, y: 140, w: 820, h: 560 };
  const attachAt = P.at("यो कागजात जोड्नुहोस् button");
  const sumAt = P.at("अनि सारांश छानेर");
  return {
    cards: [],
    beats: [
      b(P.start, homeT, { ...bl, ring: NAV(MENU.niti), step: "मेनु → नीति AI" }),
      b(P.at("बीचको box मा"), homeT, { ...bl, ring: { x: 606, y: 342, w: 730, h: 128 }, cam: BOX, step: "प्रश्न आफ्नै भाषामा" }),
      b(P.at("वा mic थिचेर"), homeT, { ...bl, ring: { x: 1236, y: 420, w: 38, h: 38 }, cam: BOX, step: "बोलेर सोध्नुहोस्" }),
      ...run(types, P.at("जस्तै: छिमेकीले"), P.at("अनि यो send button") - 6, { ...bl, cam: BOX }),
      b(P.at("अनि यो send button"), S("niti", "send-before"), { ...bl, click: true, step: "Send" }),
      b(P.at("अनि यो send button") + 36, S("niti", "answer-4"), bl),
      b(P.at("उत्तरमा लाग्ने दफा"), fin, { ...bl, cam: { x: 590, y: 90, w: 770, h: 380 } }),
      b(P.at("ताकि ती आफैँ"), fin, { ...bl, ring: { x: 972, y: 340, w: 380, h: 114 }, cam: { x: 590, y: 90, w: 770, h: 380 }, step: "दफा र नजिर छुट्टै card मा" }),
      b(P.at("तल कपी"), fin, { ...bl, ring: { x: 588, y: 474, w: 630, h: 38 }, cam: { x: 560, y: 380, w: 820, h: 300 }, step: "कपी · मस्यौदामा · नोट्समा · नयाँ मुद्दा दर्ता" }),
      b(P.at("अर्को कदम मा अब"), fin, { ...bl, cam: { x: 560, y: 380, w: 820, h: 480 }, step: "अर्को कदम" }),
      b(P.at("सुरुको page मा"), homeT, { ...bl, ring: { x: 600, y: 522, w: 740, h: 142 }, cam: { x: 560, y: 300, w: 840, h: 420 }, step: "छिटो सुरु गर्ने shortcut" }),
      b(P.at("कुनै कागजात वा फैसला"), S("doc", "home"), bl),
      b(attachAt, S("doc", "attach-before"), { ...bl, click: true, ring: true, step: "कागजात जोड्नुहोस्" }),
      b(attachAt + 50, S("doc", "attached"), bl),
      b(P.at("सूचना पढेपछि यो button"), CONSENT, { click: true, ring: true, blur: [{ x: 86, y: 150, w: 252, h: 850 }], step: "पढेँ, अगाडि बढ्नुहोस्" }),
      b(sumAt, S("doc", "chip-summary-before"), { ...bl, click: true, ring: true, step: "सारांश" }),
      b(sumAt + 40, S("doc", "chip-filled"), bl),
      b(sumAt + 70, S("doc", "send-before"), { ...bl, click: true }),
      b(P.at("लामो फैसलाको सारांश"), S("doc", "summary-6"), bl),
      b(P.at("लामो फैसलाको सारांश") + 60, S("doc", "summary-17"), { ...bl, cam: { x: 560, y: 40, w: 840, h: 420 } }),
      b(P.at("तुलना र अनुवाद पनि"), S("doc", "chip-तुलना"), { ...bl, step: "तुलना · अनुवाद" }),
      b(P.at("तुलना र अनुवाद पनि") + 40, S("doc", "chip-अनुवाद"), bl),
      b(P.at("मुद्दा जोड्नुहोस् बाट"), homeT, { ...bl, ring: { x: 765, y: 421, w: 122, h: 38 }, cam: { x: 560, y: 300, w: 820, h: 300 }, step: "मुद्दा जोड्नुहोस्" }),
      b(P.at("पुराना कुराकानी बायाँको"), homeT, { ...bl, ring: { x: 84, y: 60, w: 212, h: 838 }, step: "पुराना कुराकानी" }),
      b(P.at("नयाँ कुराकानीका लागि"), homeT, { ...bl, click: { x: 230, y: 74, w: 28, h: 28 }, ring: { x: 228, y: 72, w: 32, h: 32 }, cam: { x: 60, y: 30, w: 520, h: 300 }, step: "नयाँ कुराकानी" }),
      b(P.at("याद राख्नुस्: नीति AI"), fin, { ...bl, cam: { x: 590, y: 90, w: 770, h: 380 }, ring: { x: 972, y: 340, w: 380, h: 114 }, step: "Source आफैँ जाँच्नुस्" }),
    ],
  };
};

const laws = (P: Phr): Scene => {
  const acts = S("t_laws", "acts");
  const typ = T("t_deep", "laws-type");
  const act = S("t_deep", "act");
  const more = S("t_deep", "act-more-open");
  const ct = T("t_laws", "c-type");
  const MB: Box = { x: 1100, y: 90, w: 500, h: 520 };
  const cAt = P.at("यस संविधानभित्र box मा");
  return {
    cards: [
      {
        from: P.at("कानून आयोगको website"), to: P.end("दफासम्म पुगिन्छ") + 20, leftAt: P.at("कानून आयोगको website"), rightAt: P.at("यहाँ पूरै ऐन"),
        left: { title: "कानून आयोग website", rows: ["ऐन PDF मा", "खोज्दा ऐनको नाम मात्र, दफा होइन"] },
        right: { title: "HelloWokil मा", rows: ["पूरै ऐन text मा", "\"अपराध २००\" → सिधै दफा २००", "मूल PDF पनि छेउमै"] },
        note: "lawcommission.gov.np मा २४ डिसेम्बर २०२६ मा जाँचिएको",
      },
    ],
    beats: [
      b(P.start, acts, { ring: NAV(MENU.kanun), step: "मेनु → कानून" }),
      b(P.at("माथि संविधान, ऐन"), acts, { ring: { x: 150, y: 95, w: 452, h: 50 }, cam: { x: 100, y: 40, w: 900, h: 330 }, step: "संविधान · ऐन · नियमावली · राजपत्र" }),
      b(P.at("यो box मा ऐनको"), acts, { ring: { x: 250, y: 240, w: 1180, h: 58 }, cam: { x: 200, y: 150, w: 1280, h: 330 } }),
      ...run(typ, P.at("box मा ऐनको छोटो"), P.at("HelloWokil आफैँ बुझ्छ") - 4, { cam: { x: 200, y: 150, w: 1280, h: 330 }, step: "ऐनको नाम र दफा: अपराध २००" }),
      b(P.at("HelloWokil आफैँ बुझ्छ"), S("t_deep", "laws-suggest"), { cam: { x: 200, y: 150, w: 1280, h: 560 } }),
      b(P.at("Enter थिच्नुस्, पूरै"), act, { step: "Enter" }),
      b(P.at("दफामाथि उद्धरण कपी"), act, { ring: { x: 496, y: 232, w: 214, h: 38 }, cam: { x: 460, y: 150, w: 720, h: 440 }, step: "उद्धरण कपी · बुकमार्क" }),
      b(P.at("बुकमार्क गरेका दफा"), acts, { ring: { x: 250, y: 331, w: 1180, h: 100 }, cam: { x: 200, y: 280, w: 1280, h: 220 }, step: "मेरा कानून" }),
      b(P.at("यस ऐनभित्र box"), act, { ring: { x: 482, y: 76, w: 378, h: 36 }, cam: { x: 360, y: 40, w: 760, h: 300 }, step: "यस ऐनभित्र" }),
      b(P.at("बायाँ सबै दफाको"), act, { ring: { x: 88, y: 120, w: 272, h: 778 }, step: "सबै दफाको list" }),
      b(P.at("तीरले अघिल्लो र"), act, { ring: { x: 1113, y: 74, w: 90, h: 42 }, cam: { x: 900, y: 40, w: 700, h: 300 }, step: "अघिल्लो · अर्को दफा" }),
      b(P.at("अब यो थप button"), S("t_deep", "act-more-before"), { click: true, ring: true, step: "थप" }),
      b(P.at("अब यो थप button") + 34, more, { cam: MB }),
      b(P.at("अक्षर ठूलो-सानो"), more, { cam: MB, ring: { x: 1305, y: 132, w: 265, h: 44 }, step: "अक्षर आकार" }),
      b(P.at("दफाका शीर्षक मात्र"), more, { cam: MB, ring: { x: 1305, y: 180, w: 265, h: 34 }, step: "दफाका शीर्षक मात्र" }),
      b(P.at("अनि संशोधन भएका"), more, { cam: MB, ring: { x: 1305, y: 222, w: 265, h: 36 }, step: "संशोधन चिन्ह" }),
      b(P.at("बाहेक, सम्म, मात्र"), more, { cam: MB, ring: { x: 1305, y: 262, w: 265, h: 58 }, step: "अर्थ बदल्ने शब्द चिन्ह" }),
      b(P.at("छाप्न, offline पढ्न"), more, { cam: MB, ring: { x: 1305, y: 326, w: 265, h: 120 }, step: "छाप्ने · offline · research" }),
      b(P.at("संविधानमा पनि उस्तै"), S("t_laws", "constitution")),
      ...run(ct, cAt, cAt + 40, { step: "धारा नं.: २०" }),
      b(cAt + 56, S("t_laws", "c-suggest"), { ring: true }),
      b(P.at("धारा बीस, न्याय"), S("t_laws", "c-suggest"), { ring: true, step: "धारा २०, न्याय सम्बन्धी हक" }),
      b(P.at("शंका लाग्यो"), S("t_laws", "c-list-done")),
      b(P.at("मूल PDF हेर्नुहोस् मा click"), S("t_laws", "pdf-before"), { click: true, ring: true, step: "मूल PDF हेर्नुहोस्" }),
      b(P.at("मूल PDF हेर्नुहोस् मा click") + 40, S("t_laws", "pdf-open-2")),
      b(P.at("त्यही दफाबारे प्रश्न छ भने"), act, { ring: { x: 1356, y: 76, w: 168, h: 38 }, cam: { x: 1000, y: 40, w: 600, h: 300 }, step: "नीति AI लाई सोध्नुहोस्" }),
      b(P.at("मुख्य page मा नयाँ"), acts, { ring: { x: 250, y: 486, w: 1180, h: 382 }, step: "नयाँ कानून र संशोधन" }),
      b(P.at("अनि कानून आयोगको खण्डअनुसार"), S("t_deep", "laws-sections"), { step: "खण्डअनुसार सबै ऐन" }),
      b(P.at("राजपत्र tab मा नेपाल"), S("t_deep", "rajpatra"), { step: "राजपत्र" }),
      b(P.at("अनि अदालत सूचना र फाराम"), S("t_deep", "court-notices"), { step: "अदालत सूचना र फाराम" }),
    ],
  };
};

const draft = (P: Phr): Scene => {
  const three = S("t_draft", "three-ways");
  const types = T("t_draft", "type");
  const C1: Box = { x: 140, y: 232, w: 456, h: 386 };
  const C2: Box = { x: 614, y: 232, w: 452, h: 382 };
  const C3: Box = { x: 1085, y: 232, w: 453, h: 386 };
  const B1: Box = { x: 478, y: 562, w: 106, h: 40 };
  const B2: Box = { x: 932, y: 562, w: 122, h: 40 };
  const B3: Box = { x: 1404, y: 562, w: 124, h: 40 };
  const tpl = S("t_deep", "templates");
  const mine = S("t_deep", "drafts-mine");
  const WIDE: Box = { x: 120, y: 120, w: 1440, h: 520 };
  return {
    cards: [],
    beats: [
      b(P.start, three, { ring: NAV(MENU.masyauda), step: "मेनु → मस्यौदा" }),
      b(P.at("मस्यौदा बनाउने तीन"), three, { cam: WIDE }),
      b(P.at("पहिलो, नीति AI"), three, { ring: C1, cam: WIDE, step: "१. नीति AI सँग" }),
      b(P.at("यो सुरु गर्नुहोस् button"), three, { click: B1, ring: B1, cam: WIDE }),
      b(P.at("यो सुरु गर्नुहोस् button") + 40, S("t_draft", "copilot")),
      ...run(types, P.at("जस्तै: विपक्षीले"), P.at("तमसुक वा फैसलाको") - 6, { step: "पक्ष · तथ्य · दाबी" }),
      b(P.at("तमसुक वा फैसलाको"), last(types), { step: "फोटो वा PDF थप्नुहोस्" }),
      b(P.at("प्लस थिचेर save"), S("t_draft", "src-before"), { click: true }),
      b(P.at("प्लस थिचेर save") + 36, S("t_draft", "src-open"), { step: "+ research वा मुद्दा" }),
      b(P.at("दोस्रो, प्रश्नको"), three, { ring: C2, cam: WIDE, step: "२. प्रश्नको जवाफ दिँदै" }),
      b(P.at("यहाँ click गरेर कागजातको"), three, { click: B2, ring: B2, cam: WIDE }),
      b(P.at("यहाँ click गरेर कागजातको") + 36, S("t_draft", "form")),
      b(P.at("किसिम, अदालत, र"), S("t_draft", "pick-before"), { click: true, step: "कागजात · अदालत · वादी कि प्रतिवादी" }),
      b(P.at("किसिम, अदालत, र") + 36, S("t_draft", "picked")),
      b(P.at("मस्यौदाको खाका मा"), S("t_draft", "picked"), { cam: { x: 960, y: 80, w: 640, h: 360 }, step: "मस्यौदाको खाका" }),
      b(P.at("तेस्रो, तयार ढाँचा"), three, { ring: C3, cam: WIDE, step: "३. तयार ढाँचा" }),
      b(P.at("ढाँचा हेर्नुहोस् मा click"), three, { click: B3, ring: B3, cam: WIDE }),
      b(P.at("ढाँचा हेर्नुहोस् मा click") + 36, tpl),
      b(P.at("यहाँ दुई सयभन्दा"), tpl, { ring: { x: 100, y: 130, w: 388, h: 760 }, step: "२३६ ढाँचा" }),
      b(P.at("धेरै चल्ने ढाँचा"), tpl, { ring: { x: 378, y: 290, w: 104, h: 34 }, cam: { x: 90, y: 100, w: 620, h: 440 }, step: "मनपर्ने" }),
      b(P.at("फर्मको आफ्नै ढाँचा"), tpl, { ring: { x: 444, y: 138, w: 34, h: 34 }, cam: { x: 90, y: 100, w: 620, h: 440 }, step: "नयाँ ढाँचा थप्नुहोस्" }),
      b(P.at("तयार मस्यौदा editor"), FINAL_DRAFT, { step: "तयार मस्यौदा" }),
      b(P.at("बाँकी काम मा अझै"), FINAL_DRAFT, { step: "बाँकी काम · नीति AI" }),
      b(P.at("अन्त्यमा छापेर वा"), FINAL_DRAFT, { step: "छाप्ने वा PDF" }),
      b(P.at("सबै मस्यौदा मेरा"), mine, { step: "मेरा मस्यौदा" }),
      b(P.at("मस्यौदाको किसिम वा सेवाग्राहीअनुसार"), mine, { ring: { x: 1496, y: 326, w: 38, h: 36 }, cam: { x: 900, y: 180, w: 700, h: 320 }, step: "किसिम वा सेवाग्राहीले छुट्याउने" }),
      b(P.at("गल्तीले हटाए पनि"), mine, { step: "हटाइएका मस्यौदा हेर्नुहोस्" }),
    ],
  };
};

const cases = (P: Phr): Scene => {
  const list = S("t_deep", "cases-all");
  const bn = S("t_deep", "case-byname-open");
  const nums = [...T("t_cases", "num-y"), ...T("t_cases", "num-t"), ...T("t_cases", "num-n")];
  const D: Box = { x: 521, y: 360, w: 558, h: 300 };
  const sendAt = P.at("सेवाग्राहीलाई अर्को तारेखको खबर दिन");
  const resAt = P.at("अनि अनुसन्धान tab मा");
  const FILT: Box = { x: 100, y: 300, w: 1200, h: 170 };
  return {
    cards: [
      {
        from: P.at("मुद्दाको अवस्था अदालतको"), to: P.end("एकै ठाउँमा देखिन्छन्") + 20, leftAt: P.at("मुद्दाको अवस्था अदालतको"), rightAt: P.at("HelloWokil मा मुद्दा एकपटक"),
        left: { title: "अदालतको website", rows: ["हरेक पटक मुद्दा खोज्नुपर्छ"] },
        right: { title: "HelloWokil मा", rows: ["मुद्दा एकपटक थप्ने", "पेशी, तारेख र म्याद एकै ठाउँमा", "सेवाग्राहीलाई एक click मा खबर"] },
        note: "मुद्दा नम्बर थाहा नभए पक्षको नामबाट पेशी सूचीमा खोजिन्छ",
      },
    ],
    beats: [
      b(P.start, list, { ring: NAV(MENU.mudda), step: "मेनु → मुद्दा" }),
      b(P.at("माथि पात्रो, मुद्दाहरू"), list, { ring: { x: 145, y: 100, w: 395, h: 40 }, cam: { x: 100, y: 40, w: 900, h: 330 }, step: "पात्रो · मुद्दाहरू · सेवाग्राही · कागजात · अनुसन्धान" }),
      b(P.at("मुद्दा थप्नुहोस् मा click"), S("t_deep", "case-add-before"), { click: true, ring: true, step: "मुद्दा थप्नुहोस्" }),
      b(P.at("मुद्दा थप्नुहोस् मा click") + 36, S("t_deep", "case-add-open")),
      b(P.at("अदालत छान्नुस्, अनि"), S("t_cases", "court-typed"), { step: "अदालत" }),
      b(P.at("अदालत छान्नुस्, अनि") + 40, S("t_cases", "court-picked")),
      ...run(nums, P.at("मुद्दा नम्बरमा साल"), P.at("नम्बर थाहा छैन") - 4, { step: "साल · प्रकार · नम्बर" }),
      b(P.at("नम्बर थाहा छैन"), S("t_deep", "case-byname-before"), { click: true, ring: true, step: "नम्बर थाहा छैन?" }),
      b(P.at("नम्बर थाहा छैन") + 30, bn, { ring: { x: 557, y: 437, w: 485, h: 42 }, cam: D }),
      b(P.at("अदालतको पेशी सूचीमा खोजेर"), bn, { ring: { x: 548, y: 400, w: 504, h: 112 }, cam: D, step: "पक्षको नामबाट खोज" }),
      b(P.at("अनि हाम्रो पक्ष वादी"), bn, { ring: { x: 544, y: 572, w: 512, h: 46 }, cam: { x: 521, y: 500, w: 558, h: 300 }, step: "हामी कुन पक्षको?" }),
      b(P.at("सेवाग्राहीको नाम राख्नुस्"), bn, { ring: { x: 557, y: 708, w: 485, h: 44 }, cam: { x: 521, y: 560, w: 558, h: 300 }, step: "सेवाग्राही" }),
      b(P.at("धेरै मुद्दा एकैपटक"), S("t_deep", "case-bulk-before"), { click: true, ring: true }),
      b(P.at("धेरै मुद्दा एकैपटक") + 30, S("t_deep", "case-bulk-open"), { step: "धेरै एकैचोटि" }),
      b(P.at("मुद्दा खोल्दा अर्को"), S("t_cases", "case-top"), { cam: { x: 80, y: 60, w: 900, h: 400 }, step: "अर्को तारेख, कति दिन बाँकी" }),
      b(P.at("यो मिति / म्याद button"), S("t_cases", "date-before"), { click: true, ring: true, step: "मिति / म्याद" }),
      b(P.at("यो मिति / म्याद button") + 40, S("t_cases", "date-open")),
      b(P.at("म्याद गणना गर्नुहोस् ले"), S("t_cases", "case-top"), { ring: { x: 156, y: 600, w: 170, h: 38 }, cam: { x: 80, y: 440, w: 900, h: 400 }, step: "म्याद गणना गर्नुहोस्" }),
      b(P.at("कागजात अपलोड ले"), S("t_cases", "case-top"), { step: "कागजात अपलोड" }),
      b(sendAt, S("t_cases", "send-before"), { click: true, ring: true, step: "सेवाग्राहीलाई पठाउनुहोस्" }),
      b(sendAt + 40, S("t_cases", "send-open")),
      b(P.at("Viber, WhatsApp वा"), S("t_cases", "send-open"), { cam: { x: 520, y: 520, w: 560, h: 340 }, step: "Viber · WhatsApp · SMS" }),
      b(P.at("मुद्दाहरू tab मा अदालत"), list, { ring: { x: 140, y: 336, w: 1130, h: 40 }, cam: FILT, step: "अदालत · पक्ष · सेवाग्राही · वर्ष" }),
      b(P.at("अनि चलिरहेका, यो"), list, { ring: { x: 138, y: 390, w: 510, h: 38 }, cam: FILT, step: "चलिरहेका · यो हप्ता · ध्यान चाहिने · टुङ्गिएका" }),
      b(P.at("फर्मका सबै थिचे"), list, { ring: { x: 408, y: 336, w: 165, h: 40 }, cam: FILT, step: "फर्मका सबै" }),
      b(P.at("पात्रो tab मा"), S("t_deep", "calendar"), { step: "पात्रो" }),
      b(P.at("अनि यो button ले ती"), S("t_cases", "sync-before"), { click: true, ring: true }),
      b(P.at("अनि यो button ले ती") + 36, S("t_cases", "sync-open"), { step: "Google / फोन पात्रो" }),
      b(P.at("कागजात tab मा सबै"), S("t_deep", "documents"), { blur: [DOC_CLIENT], step: "कागजात, सेवाग्राहीअनुसार" }),
      b(resAt, S("t_cases", "research"), { step: "अनुसन्धान" }),
      b(resAt + 50, S("t_cases", "rnew-before"), { click: true, ring: true }),
      b(resAt + 90, S("t_cases", "rnew-open")),
      b(P.at("नजिर खोजबाट राखेका"), S("t_cases", "research")),
    ],
  };
};

const notes = (P: Phr): Scene => {
  const listN = S("t_deep", "notes");
  const body = T("t_notes2", "body");
  const typed = S("t_notes2", "typed");
  const SIDE: Box = { x: 60, y: 60, w: 620, h: 440 };
  return {
    cards: [],
    beats: [
      b(P.start, listN, { ring: NAV(MENU.notes), step: "मेनु → नोट्स" }),
      b(P.at("बहसको तयारी होस्"), listN, { ring: { x: 405, y: 226, w: 1126, h: 248 } }),
      b(P.at("नयाँ नोट मा click"), S("t_notes2", "new-before"), { click: true, ring: true, step: "नयाँ नोट" }),
      b(P.at("नयाँ नोट मा click") + 36, S("t_notes2", "new-open")),
      ...run(body, P.at("शीर्षक लेख्नुस्"), P.at("Bold र list") - 4, { step: "शीर्षक · ट्याग · बेहोरा" }),
      b(P.at("Bold र list"), typed, { ring: { x: 372, y: 72, w: 200, h: 40 }, cam: { x: 300, y: 40, w: 800, h: 300 }, step: "Bold · list" }),
      b(P.at("यो बोल्नुहोस् button"), typed, { ring: { x: 1203, y: 159, w: 108, h: 40 }, step: "बोल्नुहोस्" }),
      b(P.at("माथि सुरक्षित लेखिन्छ"), typed, { ring: { x: 589, y: 73, w: 86, h: 40 }, cam: { x: 300, y: 40, w: 800, h: 300 }, step: "आफैँ save" }),
      b(P.at("लामो नोटमा AI सार"), S("t_notes", "sar-before"), { click: true, ring: true, step: "AI सार" }),
      b(P.at("लामो नोटमा AI सार") + 40, S("t_notes", "sar-5"), { step: "सार निकाल्नुहोस्" }),
      b(P.at("नीति AI को उत्तरमुनिको"), S("niti", "answer-final"), { blur: [CONV], ring: { x: 822, y: 474, w: 142, h: 38 }, cam: { x: 560, y: 380, w: 820, h: 300 }, step: "नोट्समा राख्नुहोस्" }),
      b(P.at("बायाँपट्टि सबै नोट"), listN, { ring: { x: 86, y: 160, w: 250, h: 185 }, cam: SIDE, step: "सबै नोट · सार सहित · पिन गरिएका · नजिरका नोट" }),
      b(P.at("जरुरी नोटलाई"), listN, { ring: { x: 86, y: 238, w: 250, h: 40 }, cam: SIDE, step: "पिन गर्नुहोस्" }),
      b(P.at("माथिको box मा लेखेर"), listN, { ring: { x: 88, y: 110, w: 248, h: 40 }, cam: SIDE, step: "लेखेर वा बोलेर नोट खोज" }),
    ],
  };
};

const company = (P: Phr): Scene => {
  const types = T("t_company", "type");
  const fill = T("t_company", "filling");
  const aiAt = P.at("अनि यो AI ले भर्नुहोस्");
  const deep = S("t_deep", "company");
  const f10 = S("t_company", "filling-10");
  return {
    cards: [
      {
        from: P.at("कम्पनी दर्ता गर्दा"), to: P.end("मस्यौदा भरिदिन्छ") + 20, leftAt: P.at("कम्पनी दर्ता गर्दा"), rightAt: P.at("HelloWokil ले दुई–तीन"),
        left: { title: "कम्पनी दर्ता गर्दा", rows: ["प्रबन्धपत्र र नियमावली आफैँ तयार गर्नुपर्छ"] },
        right: { title: "HelloWokil मा", rows: ["दुई-तीन वाक्यबाटै AI ले भर्छ", "के छुट्यो, त्यो पनि भन्छ", "Word मा डाउनलोड"] },
        note: "कम्पनी रजिष्ट्रारको कार्यालयमा प्रबन्धपत्र र नियमावली पेश गरिन्छ",
      },
    ],
    beats: [
      b(P.start, deep, { ring: NAV(MENU.company), step: "मेनु → कम्पनी दर्ता" }),
      b(P.at("पहिले कम्पनीको किसिम"), S("t_company", "home"), { cam: { x: 290, y: 170, w: 1100, h: 720 }, step: "प्राइभेट · पब्लिक · मुनाफा वितरण नगर्ने" }),
      b(P.at("हरेकमा कम्तीमा कति"), S("t_deep", "company-scroll"), { step: "कम्तीमा कति जना, कति पूँजी" }),
      b(P.at("पहिले भर्दै छाडेको"), deep, { ring: { x: 300, y: 240, w: 1080, h: 280 }, cam: { x: 250, y: 180, w: 1180, h: 380 }, step: "अधुरो कम्पनी, कति % भरियो" }),
      b(P.at("कति जना संस्थापक"), S("t_company", "pick-private-before"), { click: true, ring: true }),
      b(P.at("कति जना संस्थापक") + 36, S("t_company", "founders"), { step: "कति जना संस्थापक?" }),
      b(P.at("विवरण भर्न सुरु"), S("t_company", "three-before"), { click: true }),
      b(P.at("विवरण भर्न सुरु") + 30, S("t_company", "begin-before"), { click: true, ring: true, step: "विवरण भर्न सुरु गर्नुहोस्" }),
      b(P.at("माथि तीन step"), S("t_company", "step1"), { ring: { x: 164, y: 250, w: 1352, h: 60 }, step: "कम्पनी · संस्थापक · कागजात" }),
      b(P.at("अब सबैभन्दा समय"), S("t_company", "step1"), { cam: { x: 160, y: 420, w: 1020, h: 360 }, step: "AI ले फाराम भरिदिन्छ" }),
      ...run(types, P.at("जस्तै: नमुना प्रविधि"), aiAt - 4, { cam: { x: 160, y: 420, w: 1020, h: 360 }, step: "दुई-तीन वाक्य" }),
      b(aiAt, S("t_company", "fill-before"), { click: true, ring: true, step: "AI ले भर्नुहोस्" }),
      ...run(fill, aiAt + 36, P.at("नाम, ठेगाना, पूँजी") - 2),
      b(P.at("नाम, ठेगाना, पूँजी"), f10),
      b(P.at("के छुट्यो त्यो पनि"), f10, { cam: { x: 160, y: 600, w: 1020, h: 260 } }),
      b(P.at("अंग्रेजी नामको हिज्जे"), S("t_company", "filled-1"), { cam: { x: 150, y: 180, w: 900, h: 200 }, step: "अंग्रेजी नाम जाँच्नुस्" }),
      b(P.at("कति तयार भयो मा"), f10, { ring: { x: 1193, y: 339, w: 322, h: 275 }, step: "कति तयार भयो" }),
      b(P.at("अनि यो button ले बाँकी"), f10, { ring: { x: 1212, y: 415, w: 286, h: 52 }, step: "अर्को खाली ठाउँ भर्नुहोस्" }),
      b(P.at("दोस्रो step मा"), S("t_company", "step2"), { step: "२. संस्थापक" }),
      b(P.at("यो link थिचे जारी"), S("t_company", "step2"), { ring: { x: 966, y: 434, w: 172, h: 32 }, cam: { x: 600, y: 250, w: 900, h: 400 }, step: "जारी शेयर बराबर बाँड्नुहोस्" }),
      b(P.at("सञ्चालकको सङ्ख्या र"), S("t_company", "step2-scroll-2"), { ring: { x: 186, y: 600, w: 964, h: 84 }, step: "सञ्चालक संख्या · पदावधि" }),
      b(P.at("प्रमाणित गर्ने मा"), S("t_company", "step2-scroll-2"), { ring: { x: 184, y: 800, w: 232, h: 96 }, step: "प्रमाणित गर्ने: अधिवक्ता वा नोटरी पब्लिक" }),
      b(P.at("तेस्रो step मा"), S("t_company", "step3"), { step: "३. कागजात" }),
      b(P.at("अनि यहीँबाट Word"), S("t_company", "step3"), { ring: { x: 754, y: 630, w: 420, h: 54 }, cam: { x: 520, y: 460, w: 900, h: 400 }, step: "Word · PDF · मस्यौदामा" }),
    ],
  };
};

const tools = (P: Phr): Scene => {
  const grid = S("t_tools", "grid");
  const grid2 = S("t_tools", "grid-2");
  const fee = T("tools", "fee");
  const feeRes = S("tools", "fee-result");
  const nb = { blur: [NAMECHIP] };
  const typing = T("t_tools2", "typing-in");
  const dictT = T("t_deep2", "dict-type");
  const FEE: Box = { x: 180, y: 220, w: 1320, h: 460 };
  const typeAt = P.at("नेपाली टाइपिङ मा nyaya");
  return {
    cards: [],
    beats: [
      b(P.start, grid, { ring: NAV(MENU.tools), step: "मेनु → उपकरण" }),
      b(P.at("हिसाब, मिति र म्याद"), grid, { ring: { x: 136, y: 210, w: 1410, h: 236 }, step: "हिसाब" }),
      b(P.at("मिति र म्याद, कागजात"), grid2, { ring: { x: 136, y: 62, w: 940, h: 236 }, step: "मिति र म्याद" }),
      b(P.at("कागजात, र भाषा"), grid2, { ring: { x: 136, y: 322, w: 940, h: 236 }, step: "कागजात" }),
      b(P.at("र भाषा, चारवटा"), grid2, { ring: { x: 136, y: 582, w: 940, h: 236 }, step: "भाषा" }),
      b(P.at("माथिको box मा byaj"), grid, { ring: { x: 140, y: 98, w: 722, h: 56 }, cam: { x: 100, y: 60, w: 900, h: 220 }, step: "byaj लेखेर खोज" }),
      b(P.at("अदालती शुल्क मा click"), grid, { click: { x: 142, y: 250, w: 456, h: 190 }, ring: { x: 140, y: 248, w: 460, h: 194 }, step: "अदालती शुल्क" }),
      b(P.at("अदालती शुल्क मा click") + 34, S("tools", "court-fee")),
      b(P.at("फिराद, पुनरावेदन, पुनरावलोकन"), S("tools", "court-fee"), { ring: { x: 210, y: 262, w: 640, h: 104 }, cam: FEE, step: "फिराद · पुनरावेदन · पुनरावलोकन · निवेदन" }),
      ...run(fee, P.at("अनि दाबीको बिगो"), P.at("वा slider तान्नुस्") - 4, { ring: true, cam: FEE, step: "दाबीको बिगो" }),
      b(P.at("वा slider तान्नुस्"), S("t_deep", "fee-5l-before"), { click: true, ring: true, step: "रकम वा slider" }),
      b(P.at("वा slider तान्नुस्") + 30, S("t_deep", "fee-5l-done")),
      b(P.at("शुल्क तुरुन्तै आउँछ"), feeRes, { cam: { x: 860, y: 260, w: 640, h: 440 }, ring: { x: 880, y: 504, w: 600, h: 180 }, step: "हरेक हरफमा दफा" }),
      b(P.at("हिसाब कपी गर्न वा"), feeRes, { ring: { x: 1209, y: 147, w: 147, h: 41 }, step: "हिसाब कपी गर्नुहोस्" }),
      b(P.at("वा मुद्दामा राख्न"), feeRes, { ring: { x: 1316, y: 206, w: 176, h: 44 }, step: "मुद्दामा सुरक्षित गर्नुहोस्" }),
      b(P.at("ब्याज हिसाब मा साँवा"), S("t_deep", "interest"), { step: "ब्याज हिसाब" }),
      b(P.at("साधारण वा चक्रीय"), S("t_deep", "interest-comp-before"), { click: true, ring: true, step: "साधारण वा चक्रीय" }),
      b(P.at("साधारण वा चक्रीय") + 30, S("t_deep", "interest-comp-done")),
      b(P.at("कुन सूत्र प्रयोग"), S("t_deep", "interest-comp-done"), { step: "प्रयोग गरिएको सूत्र र विधि" }),
      b(P.at("जग्गा क्षेत्रफल ले"), S("tools", "land-area"), { step: "जग्गा क्षेत्रफल" }),
      b(P.at("वर्ग फिट र वर्ग"), S("tools", "land-area"), { ring: { x: 880, y: 678, w: 632, h: 92 }, cam: { x: 840, y: 300, w: 720, h: 560 }, step: "वर्ग फिट · वर्ग मिटर" }),
      b(P.at("म्याद गणना मा मिति"), S("t_deep", "deadlines"), { step: "म्याद गणना" }),
      b(P.at("मिति रूपान्तरण ले"), S("t_deep", "date"), { step: "मिति रूपान्तरण" }),
      b(P.at("कागजात चेकलिस्ट ले"), S("t_deep", "checklist"), { step: "कागजात चेकलिस्ट" }),
      b(P.at("स्क्यान रिडर ले"), S("t_tools2", "scan-open-before"), { click: true, ring: true, step: "स्क्यान रिडर" }),
      b(P.at("स्क्यान रिडर ले") + 40, S("t_tools2", "scan-read-2")),
      b(P.at("फोटोबाट नेपाली अक्षर"), S("t_tools2", "scan-read-5"), { step: "मूलसँगै पढिएको पाठ" }),
      b(typeAt, S("t_tools2", "typing-open-before"), { click: true, ring: true, step: "नेपाली टाइपिङ" }),
      b(typeAt + 30, S("t_tools2", "typing-cleared"), nb),
      ...run(typing, typeAt + 46, P.at("न्याय बन्छ"), { ...nb, step: "nyaya → न्याय" }),
      b(P.at("न्याय बन्छ"), S("t_tools2", "typing-result"), { ...nb, cam: { x: 200, y: 280, w: 1200, h: 360 } }),
      b(P.at("Preeti र Unicode"), S("t_deep2", "preeti-open"), { step: "Preeti ↔ Unicode" }),
      b(P.at("शब्दकोश मा कानूनी"), S("t_tools2", "dictionary"), { step: "शब्दकोश" }),
      ...run(dictT, P.at("नेपाली, रोमन वा English"), P.at("अर्थ अंग्रेजीसहित") - 2, { step: "नेपाली · रोमन · English" }),
      b(P.at("अर्थ अंग्रेजीसहित"), S("t_deep2", "dict-result")),
      b(P.at("जस्तै हदम्याद"), S("t_tools2", "dictionary-result"), { step: "हदम्याद" }),
    ],
  };
};

export const SCENES: Record<BodyId, (P: Phr) => Scene> = { login, home, najir, niti, laws, draft, cases, notes, company, tools };

// A whole page for each part (overview cards, "आज सिकौँ", part titles).
export const THUMBS: Record<BodyId, { shot: Shot; blur?: Box[] }> = {
  login: { shot: S("t_login", "login") },
  home: { shot: S("t_home", "list-before"), blur: [CP_TOP] },
  najir: { shot: S("t_deep2", "najir-results") },
  niti: { shot: S("niti", "answer-final"), blur: [CONV] },
  laws: { shot: S("t_deep", "act") },
  draft: { shot: S("t_draft", "three-ways") },
  cases: { shot: S("t_deep", "cases-all") },
  notes: { shot: S("t_notes", "sar-5") },
  company: { shot: S("t_company", "filling-10") },
  tools: { shot: S("t_tools", "grid") },
};

export const TIPS = [
  { phrase: "एक, जुनसुकै", t: "Ctrl + K: सबैतिर खोज", shot: S("t_home", "ctrlk-typed"), box: { x: 450, y: 30, w: 700, h: 200 } },
  { phrase: "दुई, box मा", t: "Mic थिचेर बोलेर लेख्नुस्", shot: S("t_deep2", "najir-results"), box: { x: 94, y: 126, w: 700, h: 54 } },
  { phrase: "तीन, दायाँ", t: "नीति AI लाई सोध्नुहोस्", shot: S("t_tools", "grid"), box: { x: 1300, y: 808, w: 300, h: 92 } },
  { phrase: "चार, नजिर", t: "मुद्दामै सुरक्षित राख्नुस्", shot: S("tools", "fee-result"), box: { x: 1300, y: 196, w: 210, h: 64 } },
];
