import wordsJson from "./words.json";
import { MENU_NE, type MenuItem } from "./menu";

// One language version of the reel: the voice, its word timings, the beats every scene starts on,
// and all on-screen text. timeline.ts = Nepali, timeline-en.ts = English.
export type Word = { text: string; start: number; end: number };
export type Seg = { text: string; at?: number; hl?: boolean };

export type Beats = {
  // 1. photo upload
  ai0: number; photo: number; attach: number; inside: number; jawaf: number; kasari: number; s1End: number;
  // 2. multimodal AI
  yaslai: number; multimodal1: number; text: number; image: number; audio: number;
  node: number; arrows: number[]; nodeLabel: number; aiPulse: number;
  // 3. the question
  jastai: number; menu: number; q: number[]; qEnds: number[];
  // 4. text recognition
  pahile: number; photoma: number; naam: number; price1: number; padhchha: number;
  textWord: number; anka: number; textRec: number; ocr: number;
  // 5. match, compare, answer
  tyaspachi: number; kun1: number; lines: number[]; bhanera: number; milauchha: number; ani: number;
  compareStep: number; p120: number; p150: number; p200: number; daanjera: number; pick120: number;
  parne: number; chhanchha: number; number: number;
  // 6. CTA
  exit: number; logo: number; zoteva: number; shine: number; follow: number;
};

export type ReelCopy = {
  hook: Seg[]; // big hook line, word by word; `hl` gets a marker
  h1a: string; // muted line, at T.inside
  h1b: Seg[]; h1bSize: number; // big line at T.jawaf; `hl` part gets a marker at T.kasari
  h2small: string;
  h2sub: Seg[]; // definition words, each at its spoken time
  h3small: string;
  qLabel: Seg[];
  question: string; // the sent chat bubble
  ocr1: Seg[]; ocr1At: number; // after the OCR pill
  ocr2?: Seg[]; ocr2At?: number; // optional second line
  colText: string; colNum: string;
  h5a: Seg[]; h5aSize: number;
  h5b: string; h5bSize: number;
  cheapest: string;
  answer: Seg[];
  learn?: Seg; // optional line under the CTA
  menu: MenuItem[];
};

export type ReelLang = {
  id: "ne" | "en";
  audio: string; // in public/
  audioSeconds: number;
  durationFrames: number;
  words: Word[];
  T: Beats;
  questionWords: number[]; // word indexes typed into the composer
  captionPages: [number, number][]; // [first word, last word], one or two lines each
  captionSpelling: Record<number, string>; // shown spelling for some spoken words
  copy: ReelCopy;
  layout: { readCy: number; grid: number[]; ocrY: number };
};

export const FPS = 30;
export const durationFor = (audioSeconds: number) => Math.ceil((audioSeconds + 0.9) * FPS); // CTA holds past the voice

// ---------------- Nepali ----------------
// Word timings of the supplied voiceover (ElevenLabs forced alignment of the final script;
// rebuild with `node scripts/zoteva-words.mjs`). Every beat below starts on a spoken word.
const WORDS = wordsJson as Word[];
const s = (i: number) => WORDS[i].start;
const e = (i: number) => WORDS[i].end;
const AUDIO_SECONDS = 54.13;
const Q = [44, 45, 46, 47, 48];

const T: Beats = {
  ai0: s(1), photo: s(3), attach: s(4), inside: s(7), jawaf: s(12), kasari: s(13), s1End: e(14),
  yaslai: s(15), multimodal1: s(17), text: s(22), image: s(23), audio: s(25),
  node: s(26), arrows: [s(26), s(26) + 0.1, s(26) + 0.2], nodeLabel: s(34), aiPulse: s(32),
  jastai: s(37), menu: s(39), q: Q.map(s), qEnds: Q.map(e),
  pahile: s(49), photoma: s(52), naam: s(56), price1: s(58), padhchha: s(59),
  textWord: s(61), anka: s(63), textRec: s(65), ocr: s(68),
  tyaspachi: s(75), kun1: s(78), lines: [s(79), s(80), s(81)], bhanera: s(84), milauchha: s(85), ani: s(86),
  compareStep: s(87), p120: s(87), p150: s(88), p200: s(90), daanjera: s(92), pick120: s(93),
  parne: s(95), chhanchha: s(97), number: s(100),
  exit: 49.55, logo: s(102) + 0.1, zoteva: s(107), shine: s(107), follow: s(110),
};

export const NE: ReelLang = {
  id: "ne",
  audio: "narration/zoteva-multimodal/audio.mp3",
  audioSeconds: AUDIO_SECONDS,
  durationFrames: durationFor(AUDIO_SECONDS),
  words: WORDS,
  T,
  questionWords: Q,
  captionPages: [
    [0, 4], [5, 9], [10, 14], [15, 21], [22, 29], [30, 36], [37, 43], [44, 48], [49, 59], [60, 67],
    [68, 74], [75, 85], [86, 92], [93, 97], [98, 101], [102, 106], [107, 111],
  ],
  captionSpelling: { 65: "Text", 66: "Recognition", 100: "Number", 101: "Comparison।" },
  copy: {
    hook: [
      { text: "तपाईं", at: s(0) }, { text: "AI मा", at: s(1) }, { text: "फोटो", at: s(3), hl: true }, { text: "हाल्नुहुन्छ", at: s(4) },
    ],
    h1a: "फोटोभित्रको जानकारी पढेर",
    h1b: [{ text: "जवाफ " }, { text: "कसरी", hl: true }, { text: " दिन्छ?" }],
    h1bSize: 78,
    h2small: "यसलाई बुझ्न",
    h2sub: [
      { text: "फरक", at: s(27) }, { text: "प्रकारका", at: s(28) }, { text: "input", at: s(29), hl: true },
      { text: "बुझ्न", at: s(30) }, { text: "सक्ने", at: s(31) }, { text: "AI", at: s(32) },
    ],
    h3small: "जस्तै,",
    qLabel: [{ text: "एउटा " }, { text: "प्रश्न", hl: true }],
    question: "सबैभन्दा सस्तो item कुन हो?",
    ocr1: [{ text: ": text पढ्ने " }, { text: "एउटा", hl: true }, { text: " तरिका" }],
    ocr1At: s(69),
    colText: "Text",
    colNum: "अंक",
    h5a: [
      { text: "कुन", at: s(78) }, { text: "price,", at: s(79), hl: true }, { text: "कुन", at: s(80) },
      { text: "item", at: s(81), hl: true }, { text: "को?", at: s(82) },
    ],
    h5aSize: 66,
    h5b: "Number Comparison",
    h5bSize: 84,
    cheapest: "सबैभन्दा सस्तो",
    answer: [{ text: "सबैभन्दा सस्तो item " }, { text: "Black tea", hl: true }, { text: " हो। मूल्य " }, { text: "रु. १२०", hl: true }, { text: "।" }],
    menu: MENU_NE,
  },
  layout: { readCy: 720, grid: [1110, 1215, 1320], ocrY: 376 },
};
