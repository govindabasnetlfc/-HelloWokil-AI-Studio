import data from "./words.json";
import { FPS } from "../traffic-jam/theme";

// Startup reel: word timings of the Viraj voice (one take, uncut), in seconds.
// Every beat is looked up here by its spoken words, so a new take only needs a new words.json.
export type Word = { w: string; s: number; e: number; p?: boolean };
export const WORDS: Word[] = (data as { words: Word[] }).words;

const norm = (s: string) => s.replace(/[।?!,.…“”"]/g, "").trim();
export const findPhrase = (phrase: string, nth = 1): { i: number; s: number; e: number } | null => {
  const toks = phrase.split(/\s+/).map(norm).filter(Boolean);
  let seen = 0;
  for (let i = 0; i + toks.length <= WORDS.length; i++) {
    if (toks.every((t, k) => norm(WORDS[i + k].w) === t) && ++seen === nth) return { i, s: WORDS[i].s, e: WORDS[i + toks.length - 1].e };
  }
  return null;
};
export const toFrame = (sec: number) => Math.round(sec * FPS);
const need = (phrase: string, nth: number) => {
  const r = findPhrase(phrase, nth);
  if (!r) throw new Error(`Phrase not in narration: ${phrase}`);
  return r;
};
export const at = (phrase: string, nth = 1): number => toFrame(need(phrase, nth).s);
export const endOf = (phrase: string, nth = 1): number => toFrame(need(phrase, nth).e);

export const VOICE_END = toFrame(WORDS[WORDS.length - 1].e);
export const HOLD = 14; // the question stays up a moment after the voice
export const OUTRO_FRAMES = 72; // 2.4 s logo, no voice
export const reelDuration = () => VOICE_END + HOLD + OUTRO_FRAMES;

// Scene starts (absolute frames), each on a spoken word.
export const scenes = () => ({
  open: 0,
  land: at("बुबाको") - 5,
  bank: at("पत्याउनुभएन") - 3,
  three: at("समस्या") - 4,
  eye: at("एक") - 4,
  swing: at("दुई") - 4,
  loan: at("तीन", 2) - 4,
  dots: at("तर गत वर्ष") - 4,
  queue: at("यसपालि") - 4,
  what: at("अब गर्ने") - 4,
  form: at("बैंक, लालपुर्जासँगै") - 4,
  days: at("Investor, दिने") - 4,
  reason: at("सरकार, नपाउनेलाई") - 4,
  buy: at("अनि startup") - 4,
  steps: at("अनि हामी") - 4,
  road: at("विदेश") - 4,
  door: at("भाषण") - 4,
  answer: at("अब कसैले") - 4,
  poll: at("तपाईंलाई") - 4,
  outro: VOICE_END + HOLD,
  fin: reelDuration(),
});
