import data from "./words.json";
import { FPS } from "../traffic-jam/theme";

// Word timings of the approved short narration (Viraj, one take, 75.7 s), from the ElevenLabs
// character timestamps via scripts/tools/display-words.py (numerals as shown: १२, १५, ८.१, १६, १७, २००).
// Every beat is looked up by its spoken words, so a new take only needs a new words.json.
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
export const HOLD = 36; // the last line breathes before the logo
export const LOGO_FRAMES = 78; // 2.6 s logo + "कानुन सबैका लागि बराबर।" + Follow
export const reelDuration = () => VOICE_END + HOLD + LOGO_FRAMES;

// Scene starts (absolute frames), each on a spoken word.
export const scenes = () => ({
  hook: 0,
  happened: at("वीर अस्पतालको") - 6,
  flood: at("अब यही logic") - 4,
  pm: at("त्यसो भए के") - 6,
  women: at("२५ नोभेम्बरदेखि") - 8,
  law: at("संविधानको धारा") - 6,
  process: at("काम गरेन") - 4,
  hope: at("हामीले कति") - 6,
  system: at("सस्तो publicity") - 4,
  climax: at("हामीले सत्ता") - 6,
  together: at("जनता साथमा") - 6,
  citizens: at("अनि हामी जनताले") - 6,
  end: VOICE_END + HOLD,
});
