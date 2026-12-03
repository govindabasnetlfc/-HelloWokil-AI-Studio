// Builds the word timings of a Zoteva reel voiceover from its ElevenLabs forced alignment.
//   ne: public/narration/zoteva-multimodal/alignment.raw.json    -> src/reels/zoteva-multimodal/words.json
//   en: public/narration/zoteva-multimodal-en/alignment.raw.json -> src/reels/zoteva-multimodal/words-en.json
//   automation: public/narration/zoteva-automation/alignment.raw.json -> src/reels/zoteva-automation/words.json
//   automation-en: public/narration/zoteva-automation-en/stt.raw.json -> src/reels/zoteva-automation/words-en.json
//     (no script was supplied for this voice, so its words and times come from ElevenLabs speech-to-text)
// In the Nepali voice the aligner squeezed the spoken numbers ("एक सय बीस" ...); OVERRIDES put them
// back on the audio, measured from the waveform's syllable gaps.
// Usage (from remotion/): node scripts/zoteva-words.mjs [ne|en|automation|automation-en]
import fs from "node:fs";
const lang = process.argv[2] ?? "ne";
const { dir, out, stt } = {
  ne: { dir: "zoteva-multimodal", out: "zoteva-multimodal/words.json" },
  en: { dir: "zoteva-multimodal-en", out: "zoteva-multimodal/words-en.json" },
  automation: { dir: "zoteva-automation", out: "zoteva-automation/words.json" },
  "automation-en": { dir: "zoteva-automation-en", out: "zoteva-automation/words-en.json", stt: true },
}[lang];
const raw = JSON.parse(fs.readFileSync(`public/narration/${dir}/${stt ? "stt" : "alignment"}.raw.json`, "utf8"));
const words = raw.words
  .filter((w) => w.text.trim() !== "" && (!stt || w.type === "word"))
  .map((w) => ({ text: w.text.trim(), start: w.start, end: w.end }));
const OVERRIDES = {
  // index: [start, end] in seconds
};
const fix = (text, occurrence, start, end) => {
  let n = 0;
  const i = words.findIndex((w) => w.text.replace(/[,।?“”]/g, "") === text && ++n === occurrence);
  if (i < 0) throw new Error(`No ${text} #${occurrence}`);
  OVERRIDES[i] = [start, end];
};
if (lang === "ne") {
  fix("१२०", 1, 41.32, 42.02);
  fix("१५०", 1, 42.34, 43.02);
  fix("र", 4, 43.24, 43.46);
  fix("२००", 1, 43.52, 43.94);
  fix("१२०", 2, 45.15, 45.82);
}
for (const [i, [s, e]] of Object.entries(OVERRIDES)) Object.assign(words[i], { start: s, end: e });
fs.writeFileSync(`src/reels/${out}`, JSON.stringify(words, null, 1) + "\n");
words.forEach((w, i) => process.stdout.write(`${i}:${w.text}@${w.start} `));
console.log(`\n${words.length} words, speech ends ${words.at(-1).end}s`);
