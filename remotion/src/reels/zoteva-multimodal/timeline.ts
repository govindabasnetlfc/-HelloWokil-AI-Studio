import wordsJson from "./words.json";

// Word timings of the supplied voiceover (ElevenLabs forced alignment of the final script;
// rebuild with `node scripts/zoteva-words.mjs`). Every beat below starts on a spoken word.
export type Word = { text: string; start: number; end: number };
export const WORDS = wordsJson as Word[];
const s = (i: number) => WORDS[i].start;
const e = (i: number) => WORDS[i].end;

export const AUDIO_SECONDS = 54.13; // length of the supplied MP3
export const FPS = 30;
export const DURATION_FRAMES = Math.ceil((AUDIO_SECONDS + 0.9) * FPS); // CTA holds just past the voice

export const T = {
  // 1. photo upload
  ai0: s(1), photo: s(3), attach: s(4), tar: s(5), inside: s(7), jawaf: s(12), kasari: s(13), s1End: e(14),
  // 2. multimodal AI
  yaslai: s(15), multimodal1: s(17), text: s(22), image: s(23), audio: s(25), jasta: s(26), pharak: s(27),
  prakar: s(28), input: s(29), bujhna: s(30), sakne: s(31), ai: s(32), multimodal2: s(34), bhanincha: s(36),
  // 3. the question
  jastai: s(37), menu: s(39), pathaera: s(42), q: [44, 45, 46, 47, 48].map(s), qEnds: [44, 45, 46, 47, 48].map(e),
  // 4. text recognition
  pahile: s(49), photoma: s(52), item1: s(54), naam: s(56), price1: s(58), padhchha: s(59),
  textWord: s(61), anka: s(63), textRec: s(65), ocr: s(68), ocrRest: s(69), s4End: e(74),
  // 5. match, compare, answer
  tyaspachi: s(75), kun1: s(78), price2: s(79), kun2: s(80), item2: s(81), ko: s(82), ho: s(83), bhanera: s(84),
  milauchha: s(85), ani: s(86), p120: s(87), p150: s(88), p200: s(90), daanjera: s(92), pick120: s(93),
  parne: s(95), chhanchha: s(97), number: s(100), s5End: e(101),
  // 6. CTA
  yastai: s(102), zoteva: s(107), follow: s(110), voiceEnd: e(111),
};

// Caption pages: [first word, last word]. One or two lines each.
export const CAPTION_PAGES: [number, number][] = [
  [0, 4], [5, 9], [10, 14], [15, 21], [22, 29], [30, 36], [37, 43], [44, 48], [49, 59], [60, 67],
  [68, 74], [75, 85], [86, 92], [93, 97], [98, 101], [102, 106], [107, 111],
];
// Shown spelling for a few spoken words (familiar English terms in title case).
export const CAPTION_SPELLING: Record<number, string> = {
  65: "Text", 66: "Recognition", 100: "Number", 101: "Comparison।",
};
