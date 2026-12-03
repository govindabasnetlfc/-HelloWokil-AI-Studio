import { FPS, type AutoLang, type Beats, type Word } from "./timeline";
import wordsJson from "./words-en.json";

// ---------------- English ----------------
// No script came with this voice, so words-en.json is ElevenLabs speech-to-text of the supplied MP3
// (public/narration/zoteva-automation-en/stt.raw.json; rebuild: node scripts/zoteva-words.mjs automation-en).
// The English voice does not say "approve"; the approve-before-send step is still shown, between
// "...sends a question." and "...short demo", so the content matches the Nepali reel.
const WORDS = wordsJson as Word[];
const s = (i: number) => WORDS[i].start;
const e = (i: number) => WORDS[i].end;
const AUDIO_SECONDS = 36.99;

const T: Beats = {
  // "Everyone's learning AI these days, but if an interviewer asks, "What have you built with AI?" what would you show them?"
  interview: s(8), qEmph: s(13), qEnd: e(15), tapai: s(16), dekhau: s(19),
  // "One role you'll see in Nepal is AI automation engineer. The job is to connect apps so repetitive tasks happen automatically."
  nepal: s(21), roleAI: s(28), roleAuto: s(29), roleEng: s(30), roleUp: e(30),
  apps: s(32), connect: s(35), repeat: s(38), automate: s(41),
  // "Start with n8n. Build a workflow that sends form responses to Google Sheets."
  start: s(42), formIn: s(42) + 0.4, n8n: s(44), form: s(45), nameA: s(45) + 0.15, nameB: s(47) + 0.2, qA: s(48), qB: s(50),
  pointer: s(49), submit: s(51), formShrink: s(51) + 0.15, formShrinkEnd: s(51) + 0.45, data: s(51) + 0.3, sheets: s(54), row: s(54) + 0.2,
  // "Then learn how APIs let apps exchange data."
  tyaspachi: s(55), api: s(58), app1: s(59), app2: s(60) + 0.1,
  packet: s(59), packetMid: s(59) + 0.3, exchange: s(61), reqEnd: s(61) + 0.32, resA: s(62), resB: s(62) + 0.55,
  // "Next, add AI to draft a reply when a customer sends a question."  (then: review, approve, send)
  ab: s(63), aiNode: s(65), join: s(65) + 0.3, customer: s(67), question: s(73), draftAI: s(67),
  draftA: s(75), draftB: s(75) + 0.45, review: s(75) + 0.4, sweepA: s(75) + 0.45, sweepB: s(76) - 0.2,
  approvePointer: s(75) + 0.45, approve: s(76) - 0.1, send: s(76) + 0.22,
  // "Record a short demo of it working. That can be your first portfolio project."
  demo: s(79) + 0.04, record: s(80), yahi: s(83), pahilo: s(87), portfolio: s(88), project: s(89), done: e(89) - 0.1,
  // "Want the full learning path, including where to start and what to build next? Comment "roadmap.""
  road1: s(90), road: [s(92), s(93) + 0.1, s(94) + 0.05, s(95)], roadFocus: [[s(98), 0], [s(102), 3]],
  pura: s(103), comment: s(104), typeRoadmap: s(105), commentWord: e(105) - 0.05,
};

export const EN: AutoLang = {
  id: "en",
  audio: "narration/zoteva-automation-en/audio.mp3",
  durationFrames: Math.ceil((AUDIO_SECONDS + 1.8) * FPS), // CTA holds 1.8 s after the voice
  words: WORDS,
  T,
  qLine1: [["“What", s(10)], ["have", s(11)], ["you", s(12)]],
  qLine2: [["built", s(13)], ["with", s(14)], ["AI?”", s(15)]],
  headings: [
    { from: 0, to: s(5), size: 66, big: [{ text: "Everyone’s", at: s(0) }, { text: "learning", at: s(1) }, { text: "AI", at: s(2), hl: true }] },
    { from: s(5), to: s(16), size: 64, small: [{ text: "Everyone’s learning AI these days,", at: s(5) - 0.2 }], big: [{ text: "if", at: s(6) }, { text: "an", at: s(7) }, { text: "interviewer", at: s(8), hl: true }, { text: "asks,", at: s(9) }] },
    { from: s(16), to: s(21), size: 86, small: [{ text: "what", at: s(16) }, { text: "would", at: s(17) }, { text: "you", at: s(18) }], big: [{ text: "show", at: s(19), hl: true }, { text: "them?", at: s(20) }] },
    { from: s(21), to: T.roleUp, size: 84, small: [{ text: "One", at: s(21) }, { text: "role", at: s(22) }, { text: "you’ll", at: s(23) }, { text: "see", at: s(24) }], big: [{ text: "in", at: s(25) }, { text: "Nepal", at: s(26), hl: true }] },
    { from: s(42), to: s(45), size: 84, small: [{ text: "Step 1", at: s(42) }], big: [{ text: "Start", at: s(42) }, { text: "with", at: s(43) }, { text: "n8n", at: s(44), hl: true }] },
    { from: s(45), to: s(48), size: 84, big: [{ text: "Build", at: s(45) }, { text: "a", at: s(46) }, { text: "workflow", at: s(47), hl: true }] },
    { from: s(48), to: s(55), size: 76, small: [{ text: "that", at: s(48) }, { text: "sends", at: s(49) }, { text: "form", at: s(50) }, { text: "responses", at: s(51) }], big: [{ text: "to", at: s(52) }, { text: "Google Sheets", at: s(53), hl: true }] },
    { from: s(55), to: s(59), size: 104, small: [{ text: "Step 2 · Then", at: s(55) }, { text: "learn", at: s(56) }, { text: "how", at: s(57) }], big: [{ text: "APIs", at: s(58), hl: true }] },
    { from: s(59), to: s(63), size: 80, small: [{ text: "let", at: s(59) }, { text: "apps", at: s(60) }], big: [{ text: "exchange", at: s(61), hl: true }, { text: "data", at: s(62) }] },
    { from: s(63), to: s(66), size: 96, small: [{ text: "Step 3 · Next,", at: s(63) }], big: [{ text: "add", at: s(64) }, { text: "AI", at: s(65), hl: true }] },
    { from: s(66), to: s(70), size: 80, big: [{ text: "to", at: s(66) }, { text: "draft", at: s(67), hl: true }, { text: "a", at: s(68) }, { text: "reply", at: s(69) }] },
    { from: s(70), to: s(76), size: 78, small: [{ text: "when", at: s(70) }, { text: "a", at: s(71) }, { text: "customer", at: s(72) }], big: [{ text: "sends", at: s(73) }, { text: "a", at: s(74) }, { text: "question", at: s(75), hl: true }] },
    { from: s(76), to: s(83), size: 86, small: [{ text: "Step 4 ·", at: s(76) }, { text: "Record", at: s(76) }, { text: "a", at: s(77) }], big: [{ text: "short", at: s(78) }, { text: "demo", at: s(79), hl: true }] },
    { from: s(83), to: s(90), size: 66, small: [{ text: "That", at: s(83) }, { text: "can", at: s(84) }, { text: "be", at: s(85) }, { text: "your", at: s(86) }], big: [{ text: "first", at: s(87) }, { text: "portfolio project", at: s(88), hl: true }] },
    { from: s(90), to: 99, size: 76, small: [{ text: "Want", at: s(90) }, { text: "the", at: s(91) }], big: [{ text: "full", at: s(92) }, { text: "learning path?", at: s(93), hl: true }] },
  ],
  captionPages: [
    [0, 4], [5, 9], [10, 15], [16, 20], [21, 27], [28, 30], [31, 36], [37, 41], [42, 44], [45, 51],
    [52, 54], [55, 62], [63, 69], [70, 75], [76, 82], [83, 89], [90, 94], [95, 103], [104, 105],
  ],
  captionSpelling: { 10: "“What", 15: "AI?”", 28: "AI", 29: "Automation", 30: "Engineer.", 105: "‘ROADMAP’." },
  text: {
    answer: "Your answer",
    repeat: "Repetitive tasks",
    automate: "automatic",
    name: "Name",
    sent: "Sent to the customer",
    roadSubs: ["Form → Google Sheets", "Apps exchange data", "Draft → Approve → Send", "Record a demo"],
  },
  demo: {
    name: "Sita Sharma",
    question: "When does the class start?",
    reply: "Hi Sita! The new class starts on Sunday.",
    oldRows: [["Ram Karki", "What is the fee?"], ["Hari Thapa", "Is it online too?"]],
  },
};
