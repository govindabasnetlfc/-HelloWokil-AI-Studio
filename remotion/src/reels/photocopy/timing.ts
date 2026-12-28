import data from "./words.json";
import { FPS } from "../traffic-jam/theme";

// Photocopy reel: word timings of the Viraj voice (take-final), in seconds. Every beat is looked up by its spoken words.
export type Word = { w: string; s: number; e: number; p?: boolean };
export const WORDS: Word[] = (data as { words: Word[] }).words;
const norm = (s: string) => s.replace(/[।?!,.…“”"]/g, "").trim();
export const toFrame = (sec: number) => Math.round(sec * FPS);
const find = (phrase: string, nth: number, min: number) => {
  const t = phrase.split(/\s+/).map(norm).filter(Boolean);
  let seen = 0;
  for (let i = 0; i + t.length <= WORDS.length; i++) if (toFrame(WORDS[i].s) >= min && t.every((x, k) => norm(WORDS[i + k].w) === x) && ++seen === nth) return { s: WORDS[i].s, e: WORDS[i + t.length - 1].e };
  throw new Error(`Phrase not in narration: ${phrase}`);
};
export const at = (phrase: string, nth = 1) => toFrame(find(phrase, nth, 0).s);
export const endOf = (phrase: string, nth = 1) => toFrame(find(phrase, nth, 0).e);
export const atFrom = (phrase: string, min: number) => toFrame(find(phrase, 1, min).s); // first match at or after a frame
export const endFrom = (phrase: string, min: number) => toFrame(find(phrase, 1, min).e);
export const VOICE_END = toFrame(WORDS[WORDS.length - 1].e);
export const HOLD = 34; // his relief stays up after the last word
export const OUTRO = 100; // 3.3 s, no voice
export const S = {
  hook: 0, // 01 Digital Nepal … the photocopy shop
  loop: at("नागरिकता सरकारले") - 4, // 02 the document loop
  online: at("अझ Online") - 4, // 03 form, upload, print, line
  line: at("आखिर") - 4, // 03b ONLINE → LINE
  day1: at("Office बाट") - 4, // 04 day one
  day2: at("भोलिपल्ट") - 4, // 04b day two
  fine: at("अनि हामीले") - 4, // 05 tax fine against a slow office
  again: at("अर्को दिन") - 3, // 05b back of the line
  law: at("हुन त") - 4, // 06 the real app
  who: at("तर यस्तो") - 3, // 06b who has received it?
  estonia: at("Estonia") - 4, singapore: at("Singapore") - 4, india: at("भारतमै") - 4, // 07
  agenda: at("हाम्रो सरकारले") - 4, // 08 point 29
  think: at("अब एउटा") - 4, // 09
  build: at("यस्तै काममा") - 4, // 09b local companies, proposed system
  wins: at("Startup ले") - 4, // 09c three outcomes
  order: at("सरकार, दुई") - 4, // 10 Rs 200 order
  file: at("सरकारी कार्यालयमा") - 4, // 10b where is the file
  dream: at("Digital Nepal बनेको") - 4, // 11
  smile: at("“Photocopy किन") - 3, // 11b
  outro: VOICE_END + HOLD,
  fin: VOICE_END + HOLD + OUTRO,
};
