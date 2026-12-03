import wordsJson from "./words.json";

// Zoteva AI Post #6 "AI Automation Engineer": timing source = the supplied Nepali voiceover.
// words.json = ElevenLabs forced alignment of the final script (rebuild: node scripts/zoteva-words.mjs automation).
// Every beat below starts on a spoken word, so moving a word moves everything hanging off it.
export type Word = { text: string; start: number; end: number };
export const WORDS = wordsJson as Word[];
const s = (i: number) => WORDS[i].start;
const e = (i: number) => WORDS[i].end;

export const FPS = 30;
export const AUDIO = "narration/zoteva-automation/audio.mp3";
export const AUDIO_SECONDS = 59.25;
export const CTA_HOLD = 1.6; // the CTA stays on screen after the voice ends
export const DURATION_FRAMES = Math.ceil((AUDIO_SECONDS + CTA_HOLD) * FPS);

export const T = {
  // 1. hook: "आजकल धेरै जना AI सिक्दै छन्। तर भोलि interview मा, 'AI use गरेर के बनाउनुभएको छ?' भनेर सोधे, तपाईं के देखाउनुहुन्छ?"
  tar: s(7), interview: s(9), qAI: s(11), qUse: s(13), qGarera: s(14), qKe: s(15), qBana: s(16), qChha: s(17),
  qEnd: e(17), sodhe: s(19), tapai: s(20), dekhau: s(22), hookEnd: e(22),
  // 2. role: "नेपालमै देखिएको एउटा role हो, AI Automation Engineer। यो काममा फरक-फरक apps connect गरेर
  //    बारम्बार गर्नुपर्ने काम automate गरिन्छ।"
  nepal: s(23), role: s(26), roleAI: s(28), roleAuto: s(30), roleEng: s(31), roleUp: s(32),
  apps: s(34), connect: s(36), repeat: s(38), automate: s(41), roleEnd: e(42),
  // 3. n8n: "सुरु कहाँबाट गर्ने? n8n मा एउटा form बनाउनुहोस्। कसैले form submit गर्दा data आफैँ Google Sheets मा पुग्ने बनाउनुहोस्।"
  start: s(43), kahabata: s(44), n8n: s(46), form: s(51), kasaile: s(53), submit: s(55), data: s(57),
  sheets: s(59), row: s(62), n8nEnd: 26.84,
  // 4. API: "त्यसपछि API को basics सिक्नुहोस्। एउटा app ले अर्को app सँग data कसरी exchange गर्छ, त्यही बुझ्नुहोस्।"
  tyaspachi: s(64), api: s(65), basics: s(69), app1: s(72), app2: s(75), packet: s(77), exchange: s(79),
  apiEnd: 34.26,
  // 5. AI reply: "अब त्यही workflow मा AI जोड्नुहोस्। Customer ले question पठाउँदा, AI ले reply को draft बनाओस्।
  //    त्यो draft हेरेर तपाईंले approve गरेपछि मात्रै reply पठाउने बनाउनुहोस्।"
  ab: s(83), workflow: s(85), aiNode: s(87), join: s(89), customer: s(90), question: s(92), pathau: s(93),
  draftAI: s(94), draft: s(98), review: s(100), reviewDraft: s(101), tapaile: s(103), approve: s(104),
  matrai: s(106), send: s(107), aiEnd: 45.56,
  // 6. portfolio: "यसको छोटो demo record गर्नुहोस्। यही तपाईंको पहिलो portfolio project हुन सक्छ।"
  demo: s(110), demoWord: s(112), record: s(113), yahi: s(115), pahilo: s(117), portfolio: s(118),
  project: s(119), hunSakchha: s(120), portEnd: e(121),
  // 7. CTA: "कहाँबाट सिक्ने, कुन order मा सिक्ने र त्यसपछि के build गर्ने? पूरा roadmap चाहिन्छ भने 'ROADMAP' comment गर्नुहोस्।"
  road1: s(122), kun: s(124), order: s(125), road3: s(129), road4: s(131), pura: s(133), roadmap: s(134),
  comment: s(137), commentWord: s(138), voiceEnd: e(139),
};

// Caption pages: [first word, last word], one or two lines each, cut at the speaker's pauses.
export const CAPTION_PAGES: [number, number][] = [
  [0, 6], [7, 10], [11, 19], [20, 22], [23, 27], [28, 31], [32, 37], [38, 42], [43, 45], [46, 52],
  [53, 56], [57, 63], [64, 70], [71, 76], [77, 82], [83, 89], [90, 93], [94, 99], [100, 104], [105, 109],
  [110, 114], [115, 121], [122, 127], [128, 132], [133, 136], [137, 139],
];

// How some spoken words are spelled on screen. "" joins the word to the one before it
// (the voice says "ए आई", the caption shows "AI").
export const CAPTION_SPELLING: Record<number, string> = {
  3: "AI", 4: "",
  11: "‘AI", 12: "", 17: "छ?’",
  28: "AI", 29: "", 30: "Automation", 31: "Engineer।",
  46: "n8n", 47: "", 48: "",
  65: "API", 66: "", 67: "",
  87: "AI", 88: "",
  94: "AI", 95: "ले",
  137: "‘ROADMAP’",
};

// Dummy demo data (no real person or business).
export const DEMO = {
  name: "Sita Sharma",
  question: "Class कहिले सुरु हुन्छ?",
  reply: "नमस्ते Sita! नयाँ class आइतबार सुरु हुन्छ।",
  oldRows: [
    ["Ram Karki", "Fee कति हो?"],
    ["Hari Thapa", "Online पनि छ?"],
  ],
};
