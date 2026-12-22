import data from "./words.json";
import { FPS } from "../traffic-jam/theme";

// 4G reel: word timings (seconds) of the final voice track (Aswin character lines, then Viraj).
// c = 1 marks the character's words. Built by scripts/internet-4g/voice.py; every beat is looked up
// here by its spoken words, so a new take only needs a new words.json.
export type Word = { w: string; s: number; e: number; c?: number; p?: boolean };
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

export const VOICE_END = toFrame(WORDS[WORDS.length - 1].e);
export const OUTRO = 84; // 2.8 s logo card, no voice
export const reelDuration = () => VOICE_END + 6 + OUTRO;

// Scene starts (absolute frames), each on a spoken word.
export const scenes = () => ({
  film: 0, // S01–S04 meeting → router → balcony → rooftop
  bought: at("बत्ती जाँदा Wi-Fi") - 6, // S05 "Data किनेको केका लागि?"
  inside: at("अलिकति भित्रको") - 3, // S06 inside / dark house
  climb: at("हैन, अब", 2) - 3, // S06b callback at the tower fence
  validity: at("अचम्म त") - 3, // S07 network failed, validity counting
  why: at("आखिर किन") - 3, // S08a zoom out
  hood: at("बत्ती गयो, टोलभरिको") - 3, // S08 neighbourhood load + traffic jam
  battery: at("त्यसमाथि Tower") - 3, // S09 tower cutaway
  claim: at("तर नेपाल टेलिकम") - 3, // S10 4–5 h backup vs 5 min
  income: at("अनि यिनको") - 3, // S11 53 arba
  law: at("अब कानुनले") - 3, // S12 HelloWokil
  fine: at("पत्यार लागेन") - 3, // S13 Ncell fine
  slow: at("तर Data Slow") - 3, // S14 slow vs down
  proof: at("त्यसैले अर्कोपटक") - 3, // S15 evidence + complaint
  suggest: at("अनि NTC र Ncell") - 3, // S16 offers vs network
  sms: at("हरेक दिन SMS") - 3, // S16b SMS stream
  paid: at("हामीले पैसा") - 3, // S17 4G close-up
  cta: at("तपाईंको Area") - 3, // CTA rooftop, power back
  outro: VOICE_END + 6,
  fin: reelDuration(),
});
