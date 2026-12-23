import data from "./words.json";
import { FPS } from "../traffic-jam/theme";

// Holiday reel: word timings of the Viraj voice (take-a + the changed lines in take-b → take-final), in seconds.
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
export const HOLD = 24; // the three choices stay up after the question
export const OUTRO_FRAMES = 93; // 3.1 s, no voice
export const reelDuration = () => VOICE_END + HOLD + OUTRO_FRAMES;

// Scene starts (absolute frames), each on a spoken word.
export const scenes = () => ({
  open: 0, // S01 four red days
  happy: at("विद्यार्थी खुसी") - 3, // S02 three glass panels
  wait: at("तर एकछिन") - 2, // S03 freeze
  weekend: at("हुन त हप्तामा") - 5, // S04 two days off are good
  respect: at("अनि हरेक") - 5, // S04b every culture respected (owner's change 1)
  world: at("विश्वका") - 3, // S05 193 → 168
  rank: at("तर World") - 3, // S06 the published ranking
  bars: at("अमेरिकामा") - 3, // S07 11 / 11 / 8–10 / 35
  year: at("त्यसमाथि") - 3, // S08 365 cells
  kartik: at("अझ गएको") - 3, // S09 11 working days
  citizen: at("अब गाउँबाट") - 3, // S10 one signature
  bill: at("उता कर्मचारीको") - 3, // S11 hotel bill
  school: at("School मा") - 3, // S12a
  bank: at("सरकारी Approval") - 3, // S12b
  keep: at("त्यसैले सरकार") - 3, // S13a keep the weekend
  review: at("Public Holiday को पनि") - 3, // S13b one review
  essential: at("सबै समुदायको") - 3, // S13c respect + essential work never stops
  online: at("घरबाटै सरकारी") - 3, // S13d the same citizen at home
  website: at("कर्मचारीलाई बिदा दिऔँ") - 3, // S14
  poll: at("तपाईंलाई चाहिँ") - 3, // S15
  outro: VOICE_END + HOLD,
  fin: reelDuration(),
});
