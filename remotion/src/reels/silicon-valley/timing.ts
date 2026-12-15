import data from "./words.json";
import { FPS } from "../traffic-jam/theme";

// Silicon Valley vs Kathmandu Valley reel: word timings of the approved Viraj take (take B, v2 script) (seconds, from
// the ElevenLabs character timestamps via scripts/tools/display-words.py; "एकाउन्न मा" shown as "५१ मा").
// Every beat is looked up here by its spoken words, so a new take only needs a new words.json.
export type Word = { w: string; s: number; e: number };
export const WORDS: Word[] = (data as { words: Word[] }).words;

const norm = (s: string) => s.replace(/[।?!,.…“”"]/g, "").trim();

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

// Take D (v3): take B with the new hook, the "server down" sentence and the serious "हामी खुसी" section spliced in at real pauses; the last sound ends at 92.49 s.
export const VOICE_END = toFrame(92.53);
export const HOLD = 30; // the final question breathes for 1 s before the logo
export const CTA_FRAMES = 105; // 3.5 s logo + features + launch
export const reelDuration = () => VOICE_END + HOLD + CTA_FRAMES;

// Scene starts (absolute frames), each on a spoken word.
export const scenes = () => ({
  hook: 0,
  news: at("नेपालमा अब") - 4,
  support: at("बिल्कुल") - 3,
  server: at("तर सरकार") - 3,
  portal: at("यहाँ त") - 3,
  khushi: at("हामी नेपाली जनतालाई") - 3,
  traffic: at("आधा घण्टाको") - 3,
  pothole: at("एउटा खाल्डो") - 3,
  pharmacy: at("अस्पतालमा बिहानैदेखि") - 3, // hospital queue, then the pharmacy
  water: at("धारामा पानी") - 3,
  form: at("अनि Online") - 3, // the "झन् खुसी" climax
  law: at("संविधानको") - 4,
  future: at("सरकार, देशको") - 4,
  rocket: at("हामीले चन्द्रमामा") - 3,
  ending: at("देश कति") - 3,
  cta: VOICE_END + HOLD,
  end: reelDuration(),
});
