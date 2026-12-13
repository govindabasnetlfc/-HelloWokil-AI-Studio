import data from "./words.json";
import { FPS } from "../traffic-jam/theme";

// Word timings of the locked narration (seconds). Built from the ElevenLabs character timestamps of
// public/narration/women-safety/take-final4 by scripts/tools/display-words.py (numerals and quotes
// as shown on screen). Every beat is looked up here by its spoken words.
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
export const SILENCE = 15; // half a second of silence after the last word
export const LOGO_FRAMES = 72; // silent logo reveal with "Justice for Aakriti Shah"
export const reelDuration = () => VOICE_END + SILENCE + LOGO_FRAMES;

// Scene boundaries (absolute frames), each on a spoken word.
export const scenes = () => {
  const aakriti = at("सुर्खेतकी") - 8;
  const us = at("अमेरिकामा") - 10;
  const cases = at("निर्मला") - 10;
  const stats = at("चार महिनामा") - 8;
  const threat = at("पहिलो धम्कीमै") - 8;
  const ending = at("महिलाले नेपालमा") - 10;
  return { hook: 0, aakriti, us, cases, stats, threat, ending, end: VOICE_END + SILENCE, logo: VOICE_END + SILENCE };
};
