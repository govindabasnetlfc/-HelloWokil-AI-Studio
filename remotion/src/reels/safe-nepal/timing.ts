import data from "./words.json";
import { FPS } from "../traffic-jam/theme";

// Word timings of the approved narration (seconds), from the ElevenLabs character timestamps via
// scripts/tools/display-words.py (numerals as shown on screen: १६, १९९८, २६, २१, २७, १२). Every beat of the
// reel is looked up here by its spoken words, so a new take only needs a new words.json.
export type Word = { w: string; s: number; e: number };
export const WORDS: Word[] = (data as { words: Word[] }).words;

const norm = (s: string) => s.replace(/[।?!,.…“”]/g, "").trim();

export const findPhrase = (phrase: string, nth = 1): { i: number; s: number; e: number } | null => {
  const toks = phrase.split(/\s+/).map(norm).filter(Boolean);
  let seen = 0;
  for (let i = 0; i + toks.length <= WORDS.length; i++) {
    let ok = true;
    for (let k = 0; k < toks.length; k++) {
      if (norm(WORDS[i + k].w) !== toks[k]) {
        ok = false;
        break;
      }
    }
    if (ok && ++seen === nth) return { i, s: WORDS[i].s, e: WORDS[i + toks.length - 1].e };
  }
  return null;
};

export const toFrame = (sec: number) => Math.round(sec * FPS);
export const at = (phrase: string, nth = 1): number => {
  const r = findPhrase(phrase, nth);
  if (!r) throw new Error(`Phrase not in narration: ${phrase}`);
  return toFrame(r.s);
};
export const endOf = (phrase: string, nth = 1): number => {
  const r = findPhrase(phrase, nth);
  if (!r) throw new Error(`Phrase not in narration: ${phrase}`);
  return toFrame(r.e);
};

export const VOICE_END = toFrame(WORDS[WORDS.length - 1].e);
export const HOLD = 10; // the last line breathes a moment before the logo
export const LOGO_FRAMES = 72; // 2.4 s logo + "कानुन बुझौँ। सचेत बनौँ।"
export const reelDuration = () => VOICE_END + HOLD + LOGO_FRAMES;

// Scene boundaries (absolute frames), each on a spoken word.
export const scenes = () => ({
  notice: at("आकृति") - 6,
  blackmail: at("राम्रो initiative") - 4,
  law: at("अब कानुन") - 4,
  why: at("अनि फाँसी") - 4,
  turn: at("त्यसो भए") - 4,
  family: at("छोरीलाई") - 6,
  school: at("School मा") - 6,
  research: at("अमेरिकाका") - 6,
  nepal: at("नेपालकै") - 6,
  govt: at("अब सरकार") - 4,
  power: at("अनि जतिसुकै") - 4,
  ending: at("दक्षिण") - 6,
  street: at("किनकि") - 4,
  end: VOICE_END + HOLD,
});
