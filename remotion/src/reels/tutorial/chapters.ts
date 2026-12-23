import type { Beat } from "./kit";
import { CONSENT, FINAL_DRAFT, S, T, type Box, type Shot } from "./shots";
import { at, endOf } from "./timing";

// What the screen shows on each spoken phrase, chapter by chapter (parts 2–10; part 1 is Intro.tsx).
// Boxes are CSS px of the 1600×900 captures; `true` uses the box the capture script recorded.

const b = (when: number, shot: Shot, o: Partial<Beat> = {}): Beat => ({ at: when, shot, ...o });
// A typing run spread evenly over [from, to].
const run = (shots: Shot[], from: number, to: number, o: Partial<Beat> = {}): Beat[] =>
  shots.map((s, i) => ({ at: Math.round(from + ((to - from) * i) / Math.max(1, shots.length)), shot: s, cut: i > 0, ...o }));

// Private text kept out of the video.
const CONV: Box = { x: 88, y: 165, w: 247, h: 735 }; // Niti AI conversation list (older questions)
const CP_TOP: Box = { x: 1286, y: 314, w: 106, h: 28 }; // a non-DEMO case number on आज
const FOUND: Box = { x: 612, y: 170, w: 432, h: 72 }; // party names of the public Supreme Court case

// The collapsed left menu.
const NAV = (y: number): Box => ({ x: 8, y, w: 66, h: 46 });
const NAVY = { aj: 84, niti: 150, mudda: 217, masyauda: 280, company: 347, najir: 441, kanun: 506, notes: 571, tools: 637 };

export const loginBeats = (): Beat[] => {
  const L = S("t_login", "login");
  const EMAIL: Box = { x: 1015, y: 459, w: 390, h: 40 };
  const PASS: Box = { x: 1015, y: 546, w: 390, h: 40 };
  return [
    b(at("पहिले browser") - 8, L, { step: "app.hellowokil.com खोल्नुहोस्" }),
    b(at("दायाँपट्टि login"), L, { cam: { x: 985, y: 280, w: 450, h: 400 } }),
    b(at("माथि दुईवटा tab"), L, { cam: { x: 985, y: 280, w: 450, h: 400 }, ring: { x: 1012, y: 303, w: 396, h: 56 } }),
    b(at("Free Trial बाट"), L, { cam: { x: 985, y: 280, w: 450, h: 400 }, ring: { x: 1206, y: 306, w: 200, h: 50 }, step: "नयाँ हुनुहुन्छ भने Free Trial" }),
    b(at("Account छ भने"), L, { cam: { x: 985, y: 280, w: 450, h: 400 }, ring: EMAIL, step: "Email लेख्नुहोस्" }),
    b(at("दोस्रो box मा password"), L, { cam: { x: 985, y: 280, w: 450, h: 400 }, ring: PASS, dots: [PASS], step: "Password लेख्नुहोस्" }),
    b(at("Password बिर्सनुभयो"), L, { cam: { x: 985, y: 280, w: 450, h: 400 }, ring: { x: 1296, y: 508, w: 114, h: 30 }, dots: [PASS] }),
    b(at("अनि तलको लगइन"), L, { cam: { x: 985, y: 280, w: 450, h: 400 }, click: { x: 1015, y: 600, w: 390, h: 42 }, dots: [PASS], step: "लगइन गर्नुहोस्" }),
    b(at("बस, तपाईं भित्र"), S("t_home", "list-before"), { blur: [CP_TOP] }),
  ];
};

export const homeBeats = (): Beat[] => {
  const top = S("t_home", "list-before"); // menu closed, page at the top
  const menu = S("t_home", "home"); // menu open
  const bl = { blur: [CP_TOP] };
  const listAt = at("आजको पेशी सूची थिच्दा");
  return [
    b(at("Login गर्नासाथ") - 8, top, bl),
    b(at("बायाँपट्टि मेनु छ"), menu, { ...bl, ring: { x: 8, y: 78, w: 282, h: 616 } }),
    b(at("माथिबाट: आज"), menu, { ...bl, ring: { x: 8, y: 78, w: 282, h: 326 }, cam: { x: 0, y: 40, w: 600, h: 680 } }),
    b(at("अनि तल: नजिर"), menu, { ...bl, ring: { x: 8, y: 430, w: 282, h: 264 }, cam: { x: 0, y: 40, w: 600, h: 680 } }),
    b(at("माथि बीचमा"), top, { ...bl, ring: { x: 874, y: 13, w: 342, h: 38 }, cam: { x: 700, y: 0, w: 900, h: 330 } }),
    b(at("Keyboard मा Control"), S("t_home", "ctrlk"), { ...bl, step: "Ctrl + K", cam: { x: 420, y: 10, w: 760, h: 440 } }),
    b(at("जस्तै अंश लेख्नुहोस्"), S("t_home", "ctrlk-typed"), { ...bl, cam: { x: 420, y: 10, w: 760, h: 440 } }),
    b(at("दायाँ माथि रातो"), S("t_home", "new-before"), { ...bl, click: true, ring: true, cam: { x: 1000, y: 0, w: 600, h: 330 } }),
    b(at("यसबाट नयाँ मुद्दा"), S("t_home", "new-open"), { ...bl, cam: { x: 1100, y: 0, w: 500, h: 330 }, step: "नयाँ: मुद्दा, मस्यौदा, कुराकानी, कागजात" }),
    b(at("अब page हेरौँ"), top, bl),
    b(at("माथि यो हप्ताको"), top, { ...bl, ring: { x: 108, y: 180, w: 986, h: 116 }, cam: { x: 90, y: 140, w: 1020, h: 460 } }),
    b(at("तल आज अदालतमा"), top, { ...bl, ring: { x: 110, y: 338, w: 984, h: 236 }, cam: { x: 90, y: 140, w: 1020, h: 460 } }),
    b(at("दायाँपट्टि तीन भाग"), top, { ...bl, ring: { x: 1120, y: 142, w: 450, h: 756 } }),
    b(at("अपडेट बाँकी: पेशी"), top, { ...bl, ring: { x: 1121, y: 143, w: 448, h: 405 }, cam: { x: 1040, y: 120, w: 560, h: 460 } }),
    b(at("म्याद नाघ्न"), top, { ...bl, ring: { x: 1121, y: 558, w: 448, h: 146 }, cam: { x: 1040, y: 440, w: 560, h: 460 } }),
    b(at("आउँदा पेशी र तारेख"), top, { ...bl, ring: { x: 1121, y: 710, w: 448, h: 188 }, cam: { x: 1040, y: 440, w: 560, h: 460 } }),
    b(listAt, S("t_home", "list-before"), { ...bl, click: true, ring: true, cam: { x: 1000, y: 40, w: 600, h: 330 } }),
    b(listAt + 60, S("t_home", "list-open"), { ...bl, step: "अदालतको दैनिक पेशी सूची" }),
    b(at("त्यसैले बिहान"), top, bl),
  ];
};

export const najirBeats = (): Beat[] => {
  const types = T("t_najir", "type");
  const res = S("t_najir", "results");
  const typeFrom = at("अंग्रेजी अक्षरमा");
  const tabAt = at("तल सारांश, तथ्य");
  const saveAt = at("अनुसन्धानमा राख्नुहोस् थिच्नुहोस्");
  const fullAt = at("पूरै पढ्न");
  const cmpAt = at("दुईवटा फैसलामा");
  const goAt = at("नीति AI ले दुवैको");
  const filtAt = at("फिल्टर बाट");
  const tabsAt = at("माथिका tab मा बुलेटिन");
  return [
    b(at("अब सबैभन्दा धेरै") - 8, S("najir", "list")),
    b(at("मेनुमा नजिर"), S("najir", "list"), { ring: { x: 8, y: 436, w: 282, h: 56 }, step: "मेनु → नजिर" }),
    b(at("माथिको box मा"), types[0], { ring: { x: 94, y: 128, w: 696, h: 50 }, cam: { x: 60, y: 60, w: 1000, h: 380 } }),
    ...run(types, typeFrom, endOf("जग्गा खिचोला बन्छ") , { cam: { x: 60, y: 60, w: 1000, h: 380 }, step: "रोमनमा: jagga khichola" }),
    b(at("Mic थिचेर"), types[types.length - 1], { ring: { x: 748, y: 136, w: 32, h: 34 }, cam: { x: 60, y: 60, w: 1000, h: 380 } }),
    b(at("खोज्नुहोस् थिच्नुहोस्"), types[types.length - 1], { click: { x: 900, y: 130, w: 118, h: 46 }, cam: { x: 60, y: 60, w: 1000, h: 380 }, step: "खोज्नुहोस्" }),
    b(at("सबैभन्दा मिल्दो"), res, { cam: { x: 90, y: 260, w: 940, h: 360 } }),
    b(at("दायाँपट्टि पहिलो"), res, { ring: { x: 1044, y: 120, w: 540, h: 764 } }),
    b(at("यसमा नेपाल कानून"), res, { ring: { x: 1048, y: 174, w: 534, h: 258 }, cam: { x: 1030, y: 110, w: 570, h: 420 } }),
    b(tabAt, S("t_najir", "tab-तथ्य-before"), { click: true, cam: { x: 1030, y: 380, w: 570, h: 460 } }),
    b(tabAt + 40, S("t_najir", "tab-तथ्य-done"), { cam: { x: 1030, y: 380, w: 570, h: 460 } }),
    b(tabAt + 56, S("t_najir", "tab-कानून-before"), { click: true, cut: true, cam: { x: 1030, y: 380, w: 570, h: 460 } }),
    b(tabAt + 90, S("t_najir", "tab-कानून-done"), { cam: { x: 1030, y: 380, w: 570, h: 460 } }),
    b(at("यो नजिर काम लाग्यो"), S("t_najir", "tab-सारांश-done")),
    b(saveAt, S("t_najir", "save-before"), { click: true, ring: true, step: "अनुसन्धानमा राख्नुहोस्" }),
    b(saveAt + 55, S("t_najir", "save-open")),
    b(fullAt, S("t_najir", "full-before"), { click: true, ring: true, step: "पूरा फैसला खोल्नुहोस्" }),
    b(fullAt + 45, S("t_najir", "reader-top")),
    b(at("अनि यो नजिर मेरो"), S("t_najir", "tab-सारांश-done"), { ring: { x: 1058, y: 832, w: 514, h: 46 }, cam: { x: 1030, y: 560, w: 570, h: 340 }, step: "नीति AI लाई सोध्नुहोस्" }),
    b(cmpAt, S("najir", "compare-1-before"), { click: true, step: "तुलना मा टिक" }),
    b(cmpAt + 34, S("najir", "compare-2-before"), { click: true, cut: true }),
    b(cmpAt + 70, S("najir", "compare-bar")),
    b(goAt, S("najir", "compare-go-before"), { click: true, ring: true }),
    b(goAt + 40, S("najir", "compare-3")),
    b(goAt + 80, S("najir", "compare-4")),
    b(filtAt, S("t_najir", "filter-before"), { click: true, ring: true, step: "फिल्टर" }),
    b(filtAt + 36, S("t_najir", "filter-open")),
    b(tabsAt, S("najir", "bulletin"), { step: "बुलेटिन" }),
    b(tabsAt + 70, S("najir", "foreign"), { step: "अन्तर्राष्ट्रिय" }),
    b(at("एउटा सानो challenge"), res),
  ];
};

export const nitiBeats = (): Beat[] => {
  const types = T("niti", "type");
  const sendAt = at("अनि पठाउनुहोस्");
  const fin = S("niti", "answer-final");
  const bl = { blur: [CONV] };
  const attachAt = at("कागजात जोड्नुहोस् थिच्नुहोस्");
  const chipAt = at("त्यसपछि सारांश, तुलना");
  const sumAt = at("लामो फैसला भए");
  return [
    b(at("अब भेटौँ") - 8, S("niti", "home"), { ring: { x: 8, y: 144, w: 280, h: 62 } }),
    b(at("मेनुमा नीति AI"), S("niti", "home"), { ring: { x: 8, y: 144, w: 280, h: 62 }, step: "मेनु → नीति AI" }),
    b(at("बीचको box मा"), types[0], { ...bl, ring: true }),
    ...run(types, at("जस्तै: छिमेकीले"), sendAt - 6, { ...bl, step: "आफ्नै भाषामा प्रश्न" }),
    b(sendAt, S("niti", "send-before"), { ...bl, click: true, step: "पठाउनुहोस्" }),
    b(sendAt + 36, S("niti", "answer-4"), bl),
    b(at("उत्तरमा लाग्ने"), fin, { ...bl, cam: { x: 590, y: 90, w: 770, h: 380 } }),
    b(at("ताकि तपाईं"), fin, { ...bl, ring: { x: 972, y: 340, w: 380, h: 114 }, cam: { x: 590, y: 90, w: 770, h: 380 } }),
    b(at("उत्तरको तल button"), fin, { ...bl, ring: { x: 588, y: 474, w: 630, h: 38 }, cam: { x: 560, y: 380, w: 820, h: 300 }, step: "मस्यौदामा · नोट्समा · मुद्दा जोड्नुहोस्" }),
    b(at("अब कागजात"), S("doc", "home"), bl),
    b(attachAt, S("doc", "attach-before"), { ...bl, click: true, ring: true, step: "कागजात जोड्नुहोस्" }),
    b(attachAt + 70, S("doc", "attached"), bl),
    b(at("सूचना पढेर"), CONSENT, { click: true, ring: true, blur: [{ x: 86, y: 150, w: 252, h: 850 }], step: "पढेँ, अगाडि बढ्नुहोस्" }),
    b(chipAt, S("doc", "chip-summary-before"), { ...bl, click: true, ring: true, step: "सारांश · तुलना · अनुवाद" }),
    b(chipAt + 50, S("doc", "chip-filled"), bl),
    b(chipAt + 80, S("doc", "send-before"), { ...bl, click: true }),
    b(sumAt, S("doc", "summary-6"), bl),
    b(sumAt + 70, S("doc", "summary-17"), { ...bl, cam: { x: 560, y: 40, w: 840, h: 420 } }),
    b(at("एउटा कुरा सधैँ"), S("doc", "summary-17"), { ...bl, cam: { x: 560, y: 40, w: 840, h: 420 }, ring: { x: 590, y: 170, w: 770, h: 120 }, step: "स्रोत आफैँ जाँच्नुहोस्" }),
  ];
};

export const lawsBeats = (): Beat[] => {
  const act = T("t_laws", "act-type");
  const ct = T("t_laws", "c-type");
  const enterAt = at("Enter थिच्नुहोस्, पूरा");
  return [
    b(at("मेनुमा कानून थिच्नुहोस्") - 8, S("t_laws", "acts"), { ring: NAV(NAVY.kanun), step: "मेनु → कानून" }),
    b(at("माथि tab छन्: संविधान"), S("t_laws", "acts"), { cam: { x: 90, y: 60, w: 1100, h: 330 } }),
    b(at("कुन कानून, कुन दफा"), act[0], { ring: true }),
    ...run(act, at("box मा ऐनको"), at("HelloWokil आफैँ बुझ्छ") - 4, { step: "ऐनको नाम र दफा नं." }),
    b(at("HelloWokil आफैँ बुझ्छ"), S("t_laws", "act-suggest"), { ring: true }),
    b(at("सुझावमै त्यो दफाको"), S("t_laws", "act-suggest"), {}),
    b(enterAt, S("t_laws", "act-open"), { step: "Enter" }),
    b(at("संविधानमा पनि त्यस्तै"), S("t_laws", "constitution")),
    ...run(ct, at("यस संविधानभित्र box मा"), at("यस संविधानभित्र box मा") + 40, { step: "धारा नं.: २०" }),
    b(at("यस संविधानभित्र box मा") + 60, S("t_laws", "c-suggest"), { ring: true }),
    b(at("Enter थिच्नुहोस्, सिधै"), S("t_laws", "c-list-done")),
    b(at("मूल PDF हेर्नुहोस्"), S("t_laws", "pdf-before"), { click: true, ring: true, step: "मूल PDF हेर्नुहोस्" }),
    b(at("नेपाल कानून आयोगको"), S("t_laws", "pdf-open-2")),
    b(at("नीति AI लाई सोध्नुहोस् ले"), S("t_laws", "c-list-done"), { step: "नीति AI लाई सोध्नुहोस्" }),
  ];
};

export const draftBeats = (): Beat[] => {
  const three = S("t_draft", "three-ways");
  const types = T("t_draft", "type");
  const C1: Box = { x: 126, y: 204, w: 410, h: 350 };
  const C2: Box = { x: 548, y: 204, w: 410, h: 350 };
  const C3: Box = { x: 970, y: 204, w: 410, h: 350 };
  const startAt = at("सुरु गर्नुहोस् थिच्नुहोस्, अनि");
  return [
    b(at("अब घण्टौँको") - 8, three),
    b(at("मेनुमा मस्यौदा"), three, { ring: NAV(NAVY.masyauda), step: "मेनु → मस्यौदा" }),
    b(at("मस्यौदा कसरी बनाउने"), three, { cam: { x: 100, y: 100, w: 1300, h: 500 } }),
    b(at("पहिलो: नीति AI"), three, { ring: C1, cam: { x: 100, y: 100, w: 1300, h: 500 }, step: "१. नीति AI सँग" }),
    b(startAt, three, { click: { x: 300, y: 500, w: 200, h: 40 }, ring: C1 }),
    b(startAt + 45, S("t_draft", "copilot")),
    ...run(types, at("जस्तै: विपक्षीले"), at("फैसला, फिराद वा") - 6, { step: "को, के भयो, के माग्ने" }),
    b(at("फैसला, फिराद वा"), types[types.length - 1], { step: "फोटो वा PDF थप्नुहोस्" }),
    b(at("प्लस चिन्ह थिचेर"), S("t_draft", "src-before"), { click: true }),
    b(at("प्लस चिन्ह थिचेर") + 40, S("t_draft", "src-open"), { step: "+ अनुसन्धान वा मुद्दा जोड्नुहोस्" }),
    b(at("पठाउनुहोस्, मस्यौदा"), S("t_draft2", "gen-1")),
    b(at("दोस्रो: प्रश्नको"), three, { ring: C2, step: "२. प्रश्नको जवाफ दिँदै" }),
    b(at("के बनाउने, जस्तै"), S("t_draft", "pick-before"), { click: true }),
    b(at("के बनाउने, जस्तै") + 40, S("t_draft", "picked")),
    b(at("दायाँपट्टि मस्यौदाको खाका"), S("t_draft", "picked"), { cam: { x: 960, y: 80, w: 640, h: 360 } }),
    b(at("तेस्रो: तयार ढाँचा"), three, { ring: C3, step: "३. तयार ढाँचा भरेर" }),
    b(at("ढाँचा छान्नुहोस्, अनि"), S("t_draft", "tpl")),
    b(at("तयार मस्यौदा आफैँ"), FINAL_DRAFT, { step: "तयार मस्यौदा सम्पादन गर्नुहोस्" }),
    b(at("सबै मस्यौदा मेरा"), S("t_draft2", "mine"), { step: "मेरा मस्यौदा" }),
  ];
};

export const casesBeats = (): Beat[] => {
  const addAt = at("नयाँ मुद्दा थप्न");
  const y = T("t_cases", "num-y");
  const tt = T("t_cases", "num-t");
  const n = T("t_cases", "num-n");
  const fb = { blur: [FOUND] };
  const sendAt = at("सेवाग्राहीलाई पठाउनुहोस् थिच्नुहोस्");
  const resAt = at("अनि अनुसन्धान tab");
  return [
    b(at("वकिलको सबैभन्दा") - 8, S("t_cases", "list")),
    b(at("मेनुमा मुद्दा"), S("t_cases", "list"), { ring: { x: 8, y: 208, w: 282, h: 62 }, step: "मेनु → मुद्दा" }),
    b(at("माथि tab छन्: पात्रो"), S("t_cases", "add-open-before"), { cam: { x: 90, y: 60, w: 900, h: 320 } }),
    b(addAt, S("t_cases", "add-open-before"), { click: true, ring: true, step: "मुद्दा थप्नुहोस्" }),
    b(addAt + 50, S("t_cases", "add-dialog")),
    b(at("पहिले अदालत छान्नुहोस्"), S("t_cases", "court-typed"), { step: "अदालत" }),
    b(at("पहिले अदालत छान्नुहोस्") + 60, S("t_cases", "court-picked")),
    ...run([...y, ...tt, ...n], at("अनि मुद्दा नम्बरमा"), at("हामी कुन पक्षको") - 4, { step: "साल · प्रकार · नम्बर" }),
    b(at("हामी कुन पक्षको"), S("t_cases", "num-n-4"), { step: "हामी कुन पक्षको · सेवाग्राही", cam: { x: 520, y: 560, w: 560, h: 300 } }),
    b(at("HelloWokil ले अदालतको"), S("t_cases", "found-3"), { ...fb, ring: { x: 542, y: 122, w: 516, h: 98 }, step: "अदालतबाटै भेटियो" }),
    b(at("मुद्दा खोल्दा अर्को"), S("t_cases", "case-top"), { cam: { x: 80, y: 60, w: 900, h: 400 } }),
    b(at("मिति म्याद थिच्दा"), S("t_cases", "date-before"), { click: true, ring: true, step: "मिति / म्याद" }),
    b(at("मिति म्याद थिच्दा") + 50, S("t_cases", "date-open")),
    b(at("राखेको मिति पात्रोमा"), S("t_cases", "calendar"), { step: "पात्रो" }),
    b(at("Google वा फोन"), S("t_cases", "sync-before"), { click: true, ring: true }),
    b(at("Google वा फोन") + 45, S("t_cases", "sync-open")),
    b(sendAt, S("t_cases", "send-before"), { click: true, ring: true, step: "सेवाग्राहीलाई पठाउनुहोस्" }),
    b(sendAt + 45, S("t_cases", "send-open")),
    b(at("Viber, WhatsApp वा"), S("t_cases", "send-open"), { cam: { x: 520, y: 520, w: 560, h: 340 }, step: "Viber · WhatsApp · SMS" }),
    b(at("कागजात थप्नुहोस् बाट"), S("t_cases", "documents"), { step: "कागजात" }),
    b(resAt, S("t_cases", "research")),
    b(resAt + 70, S("t_cases", "rnew-before"), { click: true, ring: true, step: "नयाँ अनुसन्धान" }),
    b(resAt + 120, S("t_cases", "rnew-open")),
    b(at("नजिरबाट राखेका कुरा"), S("t_cases", "research")),
  ];
};

export const notesBeats = (): Beat[] => {
  const body = T("t_notes2", "body");
  const newAt = at("नयाँ नोट थिच्नुहोस्");
  const sarAt = at("AI सार मा");
  return [
    b(at("मेनुमा नोट्स") - 8, S("t_notes2", "notes"), { ring: NAV(NAVY.notes), step: "मेनु → नोट्स" }),
    b(newAt, S("t_notes2", "new-before"), { click: true, ring: true, step: "नयाँ नोट" }),
    b(newAt + 40, S("t_notes2", "new-open")),
    ...run(body, at("माथि शीर्षक लेख्नुहोस्"), at("टाइप गर्न मन") - 4, { step: "शीर्षक · ट्याग · बेहोरा" }),
    b(at("बोल्नुहोस् थिचेर"), S("t_notes2", "typed"), { ring: { x: 1203, y: 159, w: 108, h: 40 }, step: "बोल्नुहोस्" }),
    b(at("माथि सुरक्षित देखिन्छ"), S("t_notes2", "typed"), { ring: { x: 589, y: 73, w: 86, h: 40 }, step: "आफैँ save" }),
    b(at("नीति AI को उत्तरमा"), S("niti", "answer-final"), { blur: [CONV], ring: { x: 822, y: 474, w: 142, h: 38 }, cam: { x: 560, y: 380, w: 820, h: 300 } }),
    b(sarAt, S("t_notes", "sar-before"), { click: true, ring: true, step: "AI सार" }),
    b(sarAt + 50, S("t_notes", "sar-5")),
    b(at("महत्त्वपूर्ण नोट पिन"), S("t_notes", "sar-5"), { step: "पिन गर्नुहोस्" }),
    b(at("बायाँपट्टि सबै नोट"), S("t_notes2", "notes"), { cam: { x: 80, y: 60, w: 480, h: 420 } }),
  ];
};

export const companyBeats = (): Beat[] => {
  const types = T("t_company", "type");
  const fill = T("t_company", "filling");
  const aiAt = at("अनि AI ले भर्नुहोस्");
  return [
    b(at("सेवाग्राहीलाई नयाँ कम्पनी") - 8, S("t_company", "home")),
    b(at("मेनुमा कम्पनी दर्ता"), S("t_company", "home"), { ring: NAV(NAVY.company), step: "मेनु → कम्पनी दर्ता" }),
    b(at("पहिले सोधिन्छ: कस्तो"), S("t_company", "home"), { cam: { x: 290, y: 170, w: 1100, h: 720 } }),
    b(at("जस्तै प्राइभेट लिमिटेडमा"), S("t_company", "pick-private-before"), { click: true, ring: true, step: "प्राइभेट लिमिटेड" }),
    b(at("अनि सोधिन्छ: कति"), S("t_company", "founders"), { step: "कति जना संस्थापक?" }),
    b(at("संख्या छानेर"), S("t_company", "three-before"), { click: true }),
    b(at("संख्या छानेर") + 40, S("t_company", "begin-before"), { click: true, ring: true, step: "विवरण भर्न सुरु गर्नुहोस्" }),
    b(at("अब माथि तीन चरण"), S("t_company", "step1"), { ring: { x: 164, y: 250, w: 1352, h: 60 } }),
    b(at("यहाँ सबैभन्दा मजाको"), S("t_company", "step1"), { cam: { x: 160, y: 420, w: 1020, h: 360 } }),
    ...run(types, at("जस्तै: नमुना प्रविधि"), aiAt - 4, { cam: { x: 160, y: 420, w: 1020, h: 360 }, step: "दुई-तीन वाक्य" }),
    b(aiAt, S("t_company", "fill-before"), { click: true, ring: true, step: "AI ले भर्नुहोस्" }),
    ...run(fill, aiAt + 40, at("AI ले कति विवरण") - 2),
    b(at("AI ले कति विवरण"), S("t_company", "filling-10"), { cam: { x: 160, y: 600, w: 1020, h: 260 } }),
    b(at("अंग्रेजी नाम AI"), S("t_company", "filled-1"), { cam: { x: 150, y: 180, w: 900, h: 200 } }),
    b(at("दायाँपट्टि कति तयार"), S("t_company", "filling-10"), { ring: { x: 1193, y: 339, w: 322, h: 275 } }),
    b(at("केही छुट्यो भने"), S("t_company", "filling-10"), { ring: { x: 1212, y: 415, w: 286, h: 52 }, step: "अर्को खाली ठाउँ भर्नुहोस्" }),
    b(at("दोस्रो चरण संस्थापक"), S("t_company", "step2"), { step: "२. संस्थापक" }),
    b(at("जारी शेयर बराबर"), S("t_company", "step2"), { step: "जारी शेयर बराबर बाँड्नुहोस्" }),
    b(at("तल सञ्चालक संख्या"), S("t_company", "step2-scroll-2"), { step: "सञ्चालक · अधिवक्ता / नोटरी" }),
    b(at("तेस्रो चरण कागजात"), S("t_company", "step3"), { step: "३. कागजात" }),
    b(at("सबै भरिएपछि प्रबन्धपत्र"), S("t_company", "step3"), { step: "Word · PDF · मस्यौदामा" }),
  ];
};
