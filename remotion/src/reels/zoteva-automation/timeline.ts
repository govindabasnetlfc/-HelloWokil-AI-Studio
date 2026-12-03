import wordsJson from "./words.json";

// Zoteva AI Post #6 "AI Automation Engineer". One language version = the voice, its word timings,
// the beats every action starts on, and all on-screen text. timeline.ts = Nepali, timeline-en.ts = English.
// Every beat sits on a spoken word, so moving a word moves everything hanging off it.
export type Word = { text: string; start: number; end: number };
export type Seg = { text: string; at: number; hl?: boolean };
export type HeadingDef = { from: number; to: number; small?: Seg[]; big: Seg[]; size: number };

export type Beats = {
  // 1. hook
  interview: number; qEmph: number; qEnd: number; tapai: number; dekhau: number;
  // 2. role
  nepal: number; roleAI: number; roleAuto: number; roleEng: number; roleUp: number;
  apps: number; connect: number; repeat: number; automate: number;
  // 3. n8n form -> Google Sheets
  start: number; formIn: number; n8n: number; form: number; nameA: number; nameB: number; qA: number; qB: number;
  pointer: number; submit: number; formShrink: number; formShrinkEnd: number; data: number; sheets: number; row: number;
  // 4. API
  tyaspachi: number; api: number; app1: number; app2: number;
  packet: number; packetMid: number; exchange: number; reqEnd: number; resA: number; resB: number;
  // 5. AI draft, approve, send
  ab: number; aiNode: number; join: number; customer: number; question: number; draftAI: number;
  draftA: number; draftB: number; review: number; sweepA: number; sweepB: number; approvePointer: number;
  approve: number; send: number;
  // 6. demo -> portfolio card
  demo: number; record: number; yahi: number; pahilo: number; portfolio: number; project: number; done: number;
  // 7. roadmap + CTA
  road1: number; road: number[]; roadFocus: [number, number][]; pura: number; comment: number; typeRoadmap: number;
  commentWord: number;
};

export type AutoLang = {
  id: "ne" | "en";
  audio: string;
  durationFrames: number;
  words: Word[];
  T: Beats;
  qLine1: [string, number][]; // interview question, light line
  qLine2: [string, number][]; // interview question, strongest emphasis
  headings: HeadingDef[];
  captionPages: [number, number][];
  captionSpelling: Record<number, string>; // "" joins a word to the one before it
  text: {
    answer: string; repeat: string; automate: string; name: string; sent: string; roadSubs: string[];
  };
  demo: { name: string; question: string; reply: string; oldRows: string[][] };
};

export const FPS = 30;

// ---------------- Nepali ----------------
// words.json = ElevenLabs forced alignment of the final script (rebuild: node scripts/zoteva-words.mjs automation).
const WORDS = wordsJson as Word[];
const s = (i: number) => WORDS[i].start;

const AUDIO_SECONDS = 59.25;

const T: Beats = {
  // "आजकल धेरै जना AI सिक्दै छन्। तर भोलि interview मा, 'AI use गरेर के बनाउनुभएको छ?' भनेर सोधे, तपाईं के देखाउनुहुन्छ?"
  interview: s(9), qEmph: s(15), qEnd: s(17) + 0.35, tapai: s(20), dekhau: s(22),
  // "नेपालमै देखिएको एउटा role हो, AI Automation Engineer। यो काममा फरक-फरक apps connect गरेर बारम्बार गर्नुपर्ने काम automate गरिन्छ।"
  nepal: s(23), roleAI: s(28), roleAuto: s(30), roleEng: s(31), roleUp: s(32),
  apps: s(34), connect: s(36), repeat: s(38), automate: s(41),
  // "सुरु कहाँबाट गर्ने? n8n मा एउटा form बनाउनुहोस्। कसैले form submit गर्दा data आफैँ Google Sheets मा पुग्ने बनाउनुहोस्।"
  start: s(43), formIn: s(44) + 0.25, n8n: s(46), form: s(51), nameA: s(51) + 0.3, nameB: s(53), qA: s(53) + 0.05, qB: s(55) - 0.2,
  pointer: s(53) + 0.2, submit: s(55), formShrink: s(55) + 0.45, formShrinkEnd: s(57) + 0.15, data: s(57), sheets: s(59), row: s(62),
  // "त्यसपछि API को basics सिक्नुहोस्। एउटा app ले अर्को app सँग data कसरी exchange गर्छ, त्यही बुझ्नुहोस्।"
  tyaspachi: s(64), api: s(65), app1: s(72), app2: s(75),
  packet: s(77), packetMid: s(77) + 0.32, exchange: s(79), reqEnd: s(79) + 0.4, resA: s(79) + 0.5, resB: s(79) + 1.15,
  // "अब त्यही workflow मा AI जोड्नुहोस्। Customer ले question पठाउँदा, AI ले reply को draft बनाओस्।
  //  त्यो draft हेरेर तपाईंले approve गरेपछि मात्रै reply पठाउने बनाउनुहोस्।"
  ab: s(83), aiNode: s(87), join: s(89), customer: s(90), question: s(92), draftAI: s(94),
  draftA: s(94) + 0.35, draftB: s(100) - 0.15, review: s(100), sweepA: s(101), sweepB: s(103), approvePointer: s(103),
  approve: s(104), send: s(107),
  // "यसको छोटो demo record गर्नुहोस्। यही तपाईंको पहिलो portfolio project हुन सक्छ।"
  demo: s(110), record: s(113), yahi: s(115), pahilo: s(117), portfolio: s(118), project: s(119), done: s(120),
  // "कहाँबाट सिक्ने, कुन order मा सिक्ने र त्यसपछि के build गर्ने? पूरा roadmap चाहिन्छ भने 'ROADMAP' comment गर्नुहोस्।"
  road1: s(122), road: [s(122) + 0.05, s(125), s(129), s(131)], roadFocus: [], pura: s(133), comment: s(137),
  typeRoadmap: s(137) + 0.05, commentWord: s(138),
};

export const NE: AutoLang = {
  id: "ne",
  audio: "narration/zoteva-automation/audio.mp3",
  durationFrames: Math.ceil((AUDIO_SECONDS + 1.6) * FPS), // CTA holds 1.6 s after the voice
  words: WORDS,
  T,
  qLine1: [["“AI", s(11)], ["use", s(13)], ["गरेर", s(14)]],
  qLine2: [["के", s(15)], ["बनाउनुभएको", s(16)], ["छ?”", s(17)]],
  headings: [
    { from: 0, to: s(7), size: 64, big: [{ text: "आजकल", at: s(0) }, { text: "धेरै", at: s(1) }, { text: "जना", at: s(2) }, { text: "AI", at: s(3), hl: true }, { text: "सिक्दै", at: s(5) }, { text: "छन्", at: s(6) }] },
    { from: s(7), to: s(20), size: 74, small: [{ text: "आजकल धेरै जना AI सिक्दै छन्", at: s(7) - 0.2 }], big: [{ text: "तर", at: s(7) }, { text: "भोलि", at: s(8) }, { text: "interview", at: s(9), hl: true }, { text: "मा,", at: s(10) }] },
    { from: s(20), to: s(23), size: 76, big: [{ text: "तपाईं", at: s(20) }, { text: "के", at: s(21) }, { text: "देखाउनुहुन्छ?", at: s(22), hl: true }] },
    { from: s(23), to: s(32), size: 66, big: [{ text: "नेपालमै", at: s(23) }, { text: "देखिएको", at: s(24) }, { text: "एउटा", at: s(25) }, { text: "role", at: s(26), hl: true }] },
    { from: s(43), to: s(46), size: 80, big: [{ text: "सुरु", at: s(43) }, { text: "कहाँबाट", at: s(44), hl: true }, { text: "गर्ने?", at: s(45) }] },
    { from: s(46), to: s(57), size: 80, small: [{ text: "Step 1", at: s(46) }], big: [{ text: "n8n", at: s(46), hl: true }, { text: "मा", at: s(49) }, { text: "एउटा", at: s(50) }, { text: "form", at: s(51), hl: true }] },
    { from: s(57), to: s(64), size: 66, big: [{ text: "data", at: s(57) }, { text: "आफैँ", at: s(58) }, { text: "Google Sheets", at: s(59), hl: true }, { text: "मा", at: s(61) }] },
    { from: s(64), to: s(77), size: 84, small: [{ text: "Step 2", at: s(64) }], big: [{ text: "API", at: s(65), hl: true }, { text: "को", at: s(68) }, { text: "basics", at: s(69) }] },
    { from: s(77), to: s(83), size: 70, big: [{ text: "data", at: s(77) }, { text: "कसरी", at: s(78) }, { text: "exchange", at: s(79), hl: true }, { text: "गर्छ?", at: s(80) }] },
    { from: s(83), to: s(90), size: 84, small: [{ text: "Step 3 · अब त्यही workflow मा", at: s(83) }], big: [{ text: "AI", at: s(87), hl: true }, { text: "जोड्नुहोस्", at: s(89) }] },
    { from: s(90), to: s(94), size: 68, big: [{ text: "Customer", at: s(90), hl: true }, { text: "ले", at: s(91) }, { text: "question", at: s(92) }, { text: "पठाउँदा", at: s(93) }] },
    { from: s(94), to: s(100), size: 72, big: [{ text: "AI", at: s(94) }, { text: "ले", at: s(95) }, { text: "reply", at: s(96) }, { text: "को", at: s(97) }, { text: "draft", at: s(98), hl: true }] },
    { from: s(100), to: s(107), size: 64, small: [{ text: "त्यो", at: s(100) }, { text: "draft", at: s(101) }, { text: "हेरेर", at: s(102) }], big: [{ text: "तपाईंले", at: s(103) }, { text: "approve", at: s(104), hl: true }, { text: "गरेपछि", at: s(105) }, { text: "मात्रै", at: s(106) }] },
    { from: s(107), to: s(110), size: 80, small: [{ text: "approve गरेपछि मात्रै", at: s(107) - 0.2 }], big: [{ text: "reply", at: s(107), hl: true }, { text: "पठाउने", at: s(108) }] },
    { from: s(110), to: s(115), size: 78, small: [{ text: "Step 4 ·", at: s(110) }, { text: "यसको", at: s(110) }, { text: "छोटो", at: s(111) }], big: [{ text: "demo", at: s(112), hl: true }, { text: "record", at: s(113) }, { text: "गर्नुहोस्", at: s(114) }] },
    { from: s(115), to: s(122), size: 64, small: [{ text: "यही", at: s(115) }, { text: "तपाईंको", at: s(116) }], big: [{ text: "पहिलो", at: s(117) }, { text: "portfolio project", at: s(118), hl: true }] },
    { from: s(122), to: s(133), size: 76, small: [{ text: "कहाँबाट", at: s(122) }, { text: "सिक्ने,", at: s(123) }], big: [{ text: "कुन", at: s(124) }, { text: "order", at: s(125), hl: true }, { text: "मा", at: s(126) }, { text: "सिक्ने?", at: s(127) }] },
    { from: s(133), to: 99, size: 76, big: [{ text: "पूरा", at: s(133) }, { text: "roadmap", at: s(134), hl: true }, { text: "चाहिन्छ?", at: s(135) }] },
  ],
  // Caption pages: [first word, last word], one or two lines each, cut at the speaker's pauses.
  captionPages: [
    [0, 6], [7, 10], [11, 19], [20, 22], [23, 27], [28, 31], [32, 37], [38, 42], [43, 45], [46, 52],
    [53, 56], [57, 63], [64, 70], [71, 76], [77, 82], [83, 89], [90, 93], [94, 99], [100, 104], [105, 109],
    [110, 114], [115, 121], [122, 127], [128, 132], [133, 136], [137, 139],
  ],
  // The voice says "ए आई", the caption shows "AI".
  captionSpelling: {
    3: "AI", 4: "", 11: "‘AI", 12: "", 17: "छ?’", 28: "AI", 29: "", 30: "Automation", 31: "Engineer।",
    46: "n8n", 47: "", 48: "", 65: "API", 66: "", 67: "", 87: "AI", 88: "", 94: "AI", 95: "ले", 137: "‘ROADMAP’",
  },
  text: {
    answer: "तपाईंको जवाफ",
    repeat: "बारम्बार गर्नुपर्ने काम",
    automate: "automate",
    name: "नाम",
    sent: "Customer लाई पठाइयो",
    roadSubs: ["Form → Google Sheets", "Apps बीच data", "Draft → Approve → Send", "Demo record"],
  },
  // Dummy demo data (no real person or business).
  demo: {
    name: "Sita Sharma",
    question: "Class कहिले सुरु हुन्छ?",
    reply: "नमस्ते Sita! नयाँ class आइतबार सुरु हुन्छ।",
    oldRows: [["Ram Karki", "Fee कति हो?"], ["Hari Thapa", "Online पनि छ?"]],
  },
};
