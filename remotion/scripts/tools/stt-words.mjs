// node stt-words.mjs <audio.mp3> <out.json>  -> ElevenLabs Scribe transcript with word timings (Nepali).
// The proxy adds the API key; this script never holds it.
import fs from "node:fs";
const [file, out] = process.argv.slice(2);
const fd = new FormData();
fd.append("model_id", "scribe_v1");
fd.append("language_code", "nep");
fd.append("timestamps_granularity", "word");
fd.append("file", new Blob([fs.readFileSync(file)], { type: "audio/mpeg" }), "a.mp3");
const res = await fetch("https://api.elevenlabs.io/v1/speech-to-text", { method: "POST", headers: { "xi-api-key": "proxy-injected" }, body: fd });
if (!res.ok) { console.error("HTTP", res.status, (await res.text()).slice(0, 300)); process.exit(1); }
const j = await res.json();
fs.writeFileSync(out, JSON.stringify(j, null, 1));
const words = (j.words || []).filter((w) => w.type === "word");
console.log(`${words.length} words, last at ${words.length ? words[words.length - 1].end : "?"} s`);
console.log(j.text.slice(-300));
