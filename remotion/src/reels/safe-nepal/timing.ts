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

// The reel opens on the real protest chant (protest-chant.wav, 0–6.6 s), not on the narrator's own
// "बलात्कारीलाई फाँसी देऊ!": the take is cut just before "हरेकपटक" and placed VOICE_OFFSET later, so the
// narrator comes in on the chant's last "फाँसी दे". Reel time = take time + VOICE_OFFSET.
export const VOICE_TRIM = 1.95; // take seconds left out (the narrator's shout ends at 1.72, "हरेकपटक" starts at 2.08)
export const VOICE_OFFSET = 1.0;
export const at = (phrase: string, nth = 1): number => {
  const r = findPhrase(phrase, nth);
  if (!r) throw new Error(`Phrase not in narration: ${phrase}`);
  return toFrame(r.s + VOICE_OFFSET);
};
export const endOf = (phrase: string, nth = 1): number => {
  const r = findPhrase(phrase, nth);
  if (!r) throw new Error(`Phrase not in narration: ${phrase}`);
  return toFrame(r.e + VOICE_OFFSET);
};

// The words as heard in the reel (the narrator's shout left out, times shifted): captions and SRT use these.
export const SPOKEN: Word[] = WORDS.filter((w) => w.s >= VOICE_TRIM).map((w) => ({ ...w, s: w.s + VOICE_OFFSET, e: w.e + VOICE_OFFSET }));

// The take's last sound (silencedetect −40 dB): 117.50 s. The last word's alignment end (117.97 s) overshoots it.
export const VOICE_END = toFrame(Math.min(WORDS[WORDS.length - 1].e, 117.5) + VOICE_OFFSET);
export const HOLD = 2; // the last line breathes a moment before the logo
export const LOGO_FRAMES = 43; // 1.43 s logo + "कानुन बुझौँ। सचेत बनौँ।" (keeps the reel under 120 s with the chant)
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
