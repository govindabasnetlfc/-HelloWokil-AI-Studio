import data from "./words.json";
import { FPS } from "../traffic-jam/theme";

// Word timings of the locked narration (seconds), built from the ElevenLabs character timestamps by
// scripts/tools/display-words.py (numerals as shown on screen: ३:४८, १००, SOS, २४). Every beat of the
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
export const HOLD = 45; // the closing line stays 1.5 s after the last word
export const LOGO_FRAMES = 78; // quiet 2.6 s logo
export const reelDuration = () => VOICE_END + HOLD + LOGO_FRAMES;

// Scene boundaries (absolute frames), each on a spoken word.
export const scenes = () => ({
  look: at("एकपटक"),
  sister: at("आफ्नी बहिनीलाई", 1),
  calls: at("प्रहरी र विभिन्न"),
  why: at("एउटा ज्यान") - 6,
  food: at("नेपालमा खाना") - 8,
  split: at("तर ज्यान"),
  turn: at("हिजो") - 8,
  map: at("सबैभन्दा पहिले") - 8,
  sos: at("दोस्रो") - 8,
  team: at("तेस्रो") - 8,
  ledger: at("अनि हरेक") - 8,
  govt: at("सरकार") + 2, // after "जिम्मेवार को हो?" has landed
  ending: at("किनकि") - 8,
  back: at("फेरि अर्को") - 6,
  end: VOICE_END + HOLD,
});
