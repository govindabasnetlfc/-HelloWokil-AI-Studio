import data from "./words.json";

// "हजुरहरूको डेटा कति सुरक्षित छ?": word timings of the approved Viraj take (take-a), in seconds.
// Every beat is looked up by its spoken words, so visuals land on the word.
export const FPS = 30;
export const W = 1920;
export const H = 1080;
export type Word = { w: string; s: number; e: number };
export const WORDS: Word[] = (data as { words: Word[] }).words;
const norm = (s: string) => s.replace(/[।?!,.…“”"—]/g, "").trim();
export const toFrame = (sec: number) => Math.round(sec * FPS);
const find = (phrase: string, nth: number, min: number) => {
  const t = phrase.split(/\s+/).map(norm).filter(Boolean);
  let seen = 0;
  for (let i = 0; i + t.length <= WORDS.length; i++) if (toFrame(WORDS[i].s) >= min && t.every((x, k) => norm(WORDS[i + k].w) === x) && ++seen === nth) return { s: WORDS[i].s, e: WORDS[i + t.length - 1].e };
  throw new Error(`Phrase not in narration: ${phrase}`);
};
export const at = (phrase: string, nth = 1) => toFrame(find(phrase, nth, 0).s);
export const endOf = (phrase: string, nth = 1) => toFrame(find(phrase, nth, 0).e);
export const atFrom = (phrase: string, min: number) => toFrame(find(phrase, 1, min).s);
export const VOICE_END = toFrame(WORDS[WORDS.length - 1].e);
// the take was re-voiced from "अब कसैले" to "…Cloudflare … छौँ।" (take-c) and spliced in: recordings timed to the old
// take after that point move by this much
export const SPLICE = { at: 92.2, by: 21.51 };
export const shiftSec = (s: number) => (s >= SPLICE.at ? s + SPLICE.by : s);
export const HOLD = 105; // the final frame holds 3.5 s after the last word
export const S = {
  open: 0,
  title: at("तर कहिल्यै"),
  enc: at("पहिलो") - 6,
  wa: at("WhatsApp"),
  what: at("Encryption भनेको"),
  hwEnc: at("HelloWokil मा पनि"),
  acc: at("दोस्रो") - 6,
  ten: at("दस जना"),
  two: at("दुई जनालाई"),
  possible: at("HelloWokil मा त्यो"),
  view: at("कसले फाइल हेर्न"),
  edit: at("कसले सम्पादन"),
  none: at("कसले पहुँच"),
  log: at("तेस्रो") - 6,
  who: at("कसले कुन समयमा"),
  shot: at("यतिसम्म"),
  shotKey: at("Screenshot लिन"),
  auth: at("अब कसैले") - 6,
  tfa: at("Two-Factor"),
  pk: at("Passkey जस्ता"),
  how: at("Two-Factor Authentication खोलेपछि"),
  code: at("Authenticator"),
  roll: at("फेरिरहने"),
  type: at("हाल्नुपर्छ"),
  other: at("त्यसैले Password"),
  noPhone: at("खुल्दैन"),
  pk2: at("Passkey ले"),
  fp: at("Fingerprint"),
  infra: at("अनि हजुरहरूको") - 6,
  contabo: at("विश्वभर"),
  cf: at("साथै बाह्य"),
  cfName: at("Cloudflare"),
  ai: at("अर्को धेरैले") - 6,
  q: at("मेरो कागजात"),
  no: at("दिइँदैन"),
  pathA: at("AI सुविधा"),
  pathB: at("तर हजुरले चाहनुभयो"),
  future: at("र हामी यतिमै") - 6,
  ktm: at("काठमाडौंमै"),
  local: at("Local AI"),
  more: at("यीबाहेक"),
  close: at("किनभने") - 6,
  trust: at("त्यही विश्वास"),
  end: at("HelloWokil हजुरहरूको विश्वास"),
  fin: VOICE_END + HOLD,
};
