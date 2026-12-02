import { MENU_EN } from "./menu";
import { durationFor, type Beats, type ReelLang, type Word } from "./timeline";
import wordsJson from "./words-en.json";

// ---------------- English ----------------
// Word timings of the supplied English voiceover (ElevenLabs forced alignment of the final
// script; rebuild with `node scripts/zoteva-words.mjs en`). Every beat starts on a spoken word.
const WORDS = wordsJson as Word[];
const s = (i: number) => WORDS[i].start;
const e = (i: number) => WORDS[i].end;
const AUDIO_SECONDS = 42.68;
const Q = [47, 48, 49, 50]; // “What’s the cheapest item?”

const T: Beats = {
  // "You upload a photo to AI. How does it read what’s in the photo and use it to answer your question?"
  ai0: s(1), photo: s(3), attach: s(4), inside: s(6), jawaf: s(14), kasari: s(18), s1End: e(20),
  // "That’s multimodal AI. It can work with different kinds of input, like text, images, and audio."
  yaslai: s(21), multimodal1: s(22), text: s(33), image: s(34), audio: s(36),
  node: s(31), arrows: [s(33) + 0.2, s(34) + 0.2, s(36) + 0.2], nodeLabel: e(31), aiPulse: e(36),
  // "Say you upload a photo of a menu and ask, “What’s the cheapest item?”"
  jastai: s(37), menu: s(44), q: Q.map(s), qEnds: Q.map(e),
  // "First, the AI reads the names and prices in the photo. That’s text recognition. OCR, ..."
  pahile: s(51), photoma: s(53), naam: s(56) + 0.28, price1: s(58), padhchha: s(61),
  textWord: s(58) + 0.55, anka: s(61) + 0.35, textRec: s(63), ocr: s(65),
  // "Then it matches each price to its item and compares the numbers. If the prices are 120, 150,
  //  and 200 rupees, it picks the item that costs 120."
  tyaspachi: s(77), kun1: s(79), lines: [s(81), s(83), s(84)], bhanera: s(85), milauchha: s(87), ani: s(86),
  compareStep: s(86), p120: s(93), p150: s(94), p200: s(96), daanjera: s(97), pick120: s(99),
  parne: s(103), chhanchha: s(104), number: s(86) + 0.27,
  // "Follow Zoteva AI to learn how AI works through simple examples like this."
  exit: s(105) - 0.12, logo: s(105), zoteva: s(106), shine: s(105) + 2.15, follow: s(107),
};

export const EN: ReelLang = {
  id: "en",
  audio: "narration/zoteva-multimodal-en/audio.mp3",
  audioSeconds: AUDIO_SECONDS,
  durationFrames: durationFor(AUDIO_SECONDS),
  words: WORDS,
  T,
  questionWords: Q,
  captionPages: [
    [0, 5], [6, 13], [14, 20], [21, 23], [24, 31], [32, 36], [37, 46], [47, 50], [51, 61], [62, 64],
    [65, 70], [71, 76], [77, 88], [89, 97], [98, 104], [105, 109], [110, 117],
  ],
  captionSpelling: { 22: "Multimodal", 63: "Text", 64: "Recognition.", 68: "Optical", 69: "Character", 70: "Recognition," },
  copy: {
    hook: [
      { text: "You", at: s(0) }, { text: "upload", at: s(1) }, { text: "a", at: s(2) }, { text: "photo", at: s(3), hl: true },
      { text: "to", at: s(4) }, { text: "AI", at: s(5) },
    ],
    h1a: "How does it read the photo",
    h1b: [{ text: "and " }, { text: "answer", hl: true }, { text: " your question?" }],
    h1bSize: 66,
    h2small: "That’s",
    h2sub: [
      { text: "It", at: s(24) }, { text: "can", at: s(25) }, { text: "work", at: s(26) }, { text: "with", at: s(27) },
      { text: "different", at: s(28) }, { text: "kinds", at: s(29) }, { text: "of", at: s(30) }, { text: "input", at: s(31), hl: true },
    ],
    h3small: "For example,",
    qLabel: [{ text: "The " }, { text: "question", hl: true }],
    question: "What’s the cheapest item?",
    ocr1: [{ text: "Optical Character Recognition" }],
    ocr1At: s(68),
    ocr2: [{ text: "One way", hl: true }, { text: " to read text" }],
    ocr2At: s(72),
    colText: "Text",
    colNum: "Numbers",
    h5a: [
      { text: "Match", at: s(79) }, { text: "each", at: s(80) }, { text: "price", at: s(81), hl: true },
      { text: "to its", at: s(82) }, { text: "item", at: s(84), hl: true },
    ],
    h5aSize: 60,
    h5b: "Compare the numbers",
    h5bSize: 78,
    cheapest: "Cheapest",
    answer: [{ text: "The cheapest item is " }, { text: "Black tea", hl: true }, { text: ", at " }, { text: "Rs. 120", hl: true }, { text: "." }],
    menu: MENU_EN,
  },
  layout: { readCy: 750, grid: [1140, 1245, 1350], ocrY: 370 },
};
