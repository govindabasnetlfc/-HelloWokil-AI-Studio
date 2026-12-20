import data from "./words.json";
import { FPS } from "../traffic-jam/theme";

// Loadshedding reel: word timings of the Viraj take (take-a, long pauses shortened → take-final), in seconds.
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

// take-final: the last word "पाऔँ।" ends at about 102.6 s.
export const VOICE_END = toFrame(102.62);
export const HOLD = 45; // the closing line holds 1.5 s before the logo
export const CTA_FRAMES = 105; // 3.5 s outro, no voice
export const reelDuration = () => VOICE_END + HOLD + CTA_FRAMES;

// Scene starts (absolute frames), each on a spoken word.
export const scenes = () => ({
  hook: 0, // S01 night valley, clusters go dark
  homes: at("अचेल") - 3, // S02 three households
  week: at("हाम्रोतिर") - 2, // S03 seven-day calendar
  demand: at("अनि एउटा कारण") - 3, // S04 cold → heater → demand
  split: at("जाडोमा बिजुलीको") - 3, // S05 citizen vs control room
  notice: at("हुन त दिउँसो") - 3, // S06 daytime notice vs evening silence
  bill: at("बिजुलीको बिल") - 3, // S07 billing system vs information system
  zero: at("हुन त ऊर्जामन्त्रीज्यूको") - 3, // S08 the ministry's zero
  dc: at("यता आफ्नै") - 3, // S09 heater vs data centre
  pm: at("प्रधानमन्त्रीज्यू,") - 3, // S10 suggestion
  dreams: at("अहिले नै") - 2, // S11 big dreams vs basics
  sms: at("पहिला बेलुका") - 3, // S12 lights back + proposed SMS
  flood: at("यो जाडोमा") - 3, // S13 Bhotekoshi
  people: at("कहिलेकाहीँ") - 3, // S14 listen to people
  stunt: at("ठूला कुरा") - 3, // S15 speech, dream, stunt
  vote: at("तपाईंहरूलाई") - 3, // S15b election
  end: at("देश विकसित हुँदै") - 3, // S16 the valley lights up again
  cta: VOICE_END + HOLD,
  fin: reelDuration(),
});
