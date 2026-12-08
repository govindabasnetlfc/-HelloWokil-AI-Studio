// node stt.mjs <audio.mp3>  -> prints Scribe transcript (Nepali)
import fs from "node:fs";
const file = process.argv[2];
const fd = new FormData();
fd.append("model_id", "scribe_v1");
fd.append("language_code", "nep");
fd.append("file", new Blob([fs.readFileSync(file)], { type: "audio/mpeg" }), "a.mp3");
const res = await fetch("https://api.elevenlabs.io/v1/speech-to-text", { method: "POST", headers: { "xi-api-key": "proxy-injected" }, body: fd });
if (!res.ok) { console.error("HTTP", res.status, (await res.text()).slice(0, 300)); process.exit(1); }
const j = await res.json();
console.log(j.text);
