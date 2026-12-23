import data from "./words.json";

// The owner's own take (Ameya – Energetic, Indian Social Media, eleven_v4, 23 Dec 2026), parts 1–10,
// with the script's display words mapped onto the Scribe word times. Every cue is a spoken phrase.
export const FPS = 30;
export const W = 1920;
export const H = 1080;
export type Word = { w: string; s: number; e: number };
// A display word like "HelloWokil ले" (one spoken word) is split so phrases match word by word.
export const WORDS: Word[] = (data as { words: Word[] }).words.flatMap((w) => {
  const parts = w.w.split(/\s+/).filter(Boolean);
  if (parts.length < 2) return [w];
  const d = (w.e - w.s) / parts.length;
  return parts.map((p, i) => ({ w: p, s: w.s + d * i, e: w.s + d * (i + 1) }));
});
export const VOICE_CUT = (data as { cutAfter: number }).cutAfter; // end of part 10 in the take

const norm = (s: string) => s.replace(/[।?!,.:"“”]/g, "").trim();

export const find = (phrase: string, nth = 1) => {
  const toks = phrase.split(/\s+/).map(norm).filter(Boolean);
  let seen = 0;
  for (let i = 0; i + toks.length <= WORDS.length; i++) {
    let ok = true;
    for (let k = 0; k < toks.length; k++) if (norm(WORDS[i + k].w) !== toks[k]) { ok = false; break; }
    if (ok && ++seen === nth) return { i, s: WORDS[i].s, e: WORDS[i + toks.length - 1].e };
  }
  return null;
};
export const f = (sec: number) => Math.round(sec * FPS);
export const at = (phrase: string, nth = 1) => {
  const r = find(phrase, nth);
  if (!r) throw new Error(`Phrase not in narration: ${phrase}`);
  return f(r.s);
};
export const endOf = (phrase: string, nth = 1) => {
  const r = find(phrase, nth);
  if (!r) throw new Error(`Phrase not in narration: ${phrase}`);
  return f(r.e);
};

export const CHAPTERS = [
  { n: 1, title: "स्वागत", first: "नमस्ते" },
  { n: 2, title: "Login", first: "पहिले browser" },
  { n: 3, title: "आज page", first: "Login गर्नासाथ" },
  { n: 4, title: "नजिर खोज", first: "अब सबैभन्दा धेरै" },
  { n: 5, title: "नीति AI र कागजात", first: "अब भेटौँ" },
  { n: 6, title: "कानून", first: "मेनुमा कानून थिच्नुहोस्" },
  { n: 7, title: "मस्यौदा", first: "अब घण्टौँको" },
  { n: 8, title: "मुद्दा र पेशी", first: "वकिलको सबैभन्दा" },
  { n: 9, title: "नोट्स", first: "मेनुमा नोट्स" },
  { n: 10, title: "कम्पनी दर्ता", first: "सेवाग्राहीलाई नयाँ कम्पनी" },
  { n: 11, title: "उपकरण", first: "अन्तिम feature, तर" },
  { n: 12, title: "छिटो टिप्स", first: "बधाई छ" },
] as const;

export const VOICE_END = f(VOICE_CUT);
export const TAIL = 45; // breath after the last available word (parts 11–12 come in a second take)
export const chapterStarts = () => CHAPTERS.map((c) => (c.first && find(c.first) ? Math.max(0, at(c.first) - 8) : Infinity));
// The owner's second take (parts 11–12), placed after part 10 when it is merged into words.json.
export const TAKE2 = (data as { take2?: { file: string; offset: number } }).take2;
export const LAST_WORD = f(WORDS[WORDS.length - 1].e);
export const totalFrames = () => VOICE_END + TAIL;
