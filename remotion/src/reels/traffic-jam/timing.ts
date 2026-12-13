import data from "./words.json";
import { FPS } from "./theme";

// Word timings of the narration take (seconds), built from ElevenLabs character timestamps by
// scripts/tools/words-from-alignment.py. Every visual beat is looked up here by its spoken words,
// so a new take only needs a new words.json.
export type Word = { w: string; s: number; e: number };
export const WORDS: Word[] = (data as { words: Word[] }).words;

const norm = (s: string) => s.replace(/[।?!,.…]/g, "").trim();

// Start/end (seconds) of the nth occurrence of a phrase (whole words, punctuation ignored).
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

// Frame where a phrase starts (or ends), with fallbacks when a phrase was cut from the take.
export const at = (phrases: string | string[], nth = 1): number => {
  for (const p of Array.isArray(phrases) ? phrases : [phrases]) {
    const r = findPhrase(p, nth);
    if (r) return toFrame(r.s);
  }
  throw new Error(`Phrase not in narration: ${phrases}`);
};
export const endOf = (phrases: string | string[], nth = 1): number => {
  for (const p of Array.isArray(phrases) ? phrases : [phrases]) {
    const r = findPhrase(p, nth);
    if (r) return toFrame(r.e);
  }
  throw new Error(`Phrase not in narration: ${phrases}`);
};
export const has = (phrase: string) => findPhrase(phrase) !== null;

export const VOICE_END = toFrame(WORDS[WORDS.length - 1].e);

// Named beats (absolute frames). Scene files get these as local offsets from their own start.
export const beats = () => ({
  open: 0,
  trafficJam: at("traffic jam"),
  option: at("एउटै option"),
  sleep: at("Office मै सुत्ने"),
  wake: at("बिहान उठ्ने"),
  work: at("अनि काम सुरु"),
  dashain: at("दशैंपछि"),
  notice: at("notice"),
  last: at("अझ last"),
  week: at("एक हप्ता"),
  what: at("के भएको हो?"),
  think: at("अब एकपटक"),
  sat: at("Saturday"),
  sun: at("Sunday"),
  bida: at("Sunday बिदा"),
  monday: at("Monday देखि"),
  nine: at("९ बजेबाट"),
  govt: at("Government office"),
  same1: at("त्यही time मा", 1),
  school: at("school bus"),
  same2: at("त्यही time मा", 2),
  child: at("बच्चा drop"),
  parents: at("parents"),
  priv: at("private office"),
  it: at("IT company"),
  uhi: at("उही time मा"),
  hatar: at("हतार।"),
  evening: at("अनि बेलुका"),
  sameStory: at("same story!"),
  problems: at(["त्यसमाथि", "कतै road construction"]),
  construction: at("road construction"),
  parking: at("random parking"),
  busStop: at("कतै बीच बाटोमै"),
  passenger: at("passenger"),
  law: at("जबकि"),
  dafa: at("दफा"),
  asar: at("असर नपर्ने"),
  parkLaw: at("parking र bus stop"),
  manage: at("manage"),
  lawEnd: endOf("गर्नुपर्छ।"),
  solution: at("अब school"),
  timing: at(["timing आधा–एक", "timing आधा"]),
  farak: at("फरक गरेर"),
  keJancha: at("के जान्छ र?"),
  flex: at("flexible working hours"),
  implement: at("implement"),
  sarcasm: at(["सबैलाई", "solution चाहिँ"]),
  solutionWord: at("solution चाहिँ"),
  ghar: at("घरबाट"),
  re: at("निस्किनुस् रे!"),
  final: at("हरेक दिन"),
  alarm: at("alarm change"),
  ki: at("कि अब"),
  sarkar: at("सरकारले"),
  timing2: at("timing change", 1),
  voiceEnd: VOICE_END,
});
export type Beats = ReturnType<typeof beats>;
