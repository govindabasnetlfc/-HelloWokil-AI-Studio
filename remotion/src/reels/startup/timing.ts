import data from "./words.json";
import { FPS } from "../traffic-jam/theme";

// Startup reel: word timings of the Viraj voice (take-final), in seconds.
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

// First match at or after a frame: for phrases that also occur earlier in the script.
export const atFrom = (phrase: string, min: number): number => {
  for (let n = 1; ; n++) {
    const a = at(phrase, n);
    if (a >= min) return a;
  }
};
export const VOICE_END = toFrame(WORDS[WORDS.length - 1].e);
export const HOLD = 26; // the question stays up after the last word
export const OUTRO_FRAMES = 102; // 3.4 s, no voice
export const reelDuration = () => VOICE_END + HOLD + OUTRO_FRAMES;

// Scene starts (absolute frames), each on a spoken word.
export const scenes = () => ({
  open: 0, // 01 idea bulb → लालपुर्जा
  bank: at("पत्याउनुभएन") + 1, // 02 the bank counter (a touch late, so "चाहिन्छ!" can be read)
  data: at("धितो छैन") - 3, // 02b DATA / SALES / VALUATION
  investor: at("Investor भेट्नुस्") - 3, // 03 the meeting
  loop: at("नेपालमा नयाँ") - 3, // 04 the loop
  agri: at("ल Agriculture") - 3, // 05 fields
  farm: at("तर यहाँ") - 3, // 05b shortage coverage, checklist, battery
  loan: at("हुन त") - 3, // 06 the startup loan
  law: at("अझ औद्योगिक") - 3, // 07 the real app, दफा ४क(२)
  tubic: at("त्रिभुवन") - 3, // 08 the centre and its activities
  site: at("तर Official") - 3, // 08b the two empty pages
  versus: at("Training कतिले") - 3, // 08c training vs business
  solve: at("अब राम्रो") - 3, // 09 the solution journey
  leave: at("आज पैसा") - 3, // 10 closing the laptop, the suitcase
  airport: at("अनि हामी") - 3, // 10b the airport
  speech: at("देशमै केही") - 3, // 11 small businesses at work
  again: at("यस्तो वातावरण") - 3, // 11b the same bank counter
  ask: at("तपाईंसँग पनि") - 3, // 12 the comment box
  outro: VOICE_END + HOLD,
  fin: reelDuration(),
});
