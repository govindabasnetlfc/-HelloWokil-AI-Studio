// node tts.mjs <voiceId> <outDir> <textFile> [speed stability style seed]
import fs from "node:fs";
const [voiceId, out, textFile, speed="1.0", stability="0.4", style="0.25", seed="20261206"] = process.argv.slice(2);
const text = fs.readFileSync(textFile, "utf8").trim();
const body = { text, model_id: "eleven_v4", language_code: "ne", seed: Number(seed),
  voice_settings: { speed: Number(speed), stability: Number(stability), style: Number(style) } };
const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/with-timestamps?output_format=mp3_44100_128`,
  { method: "POST", headers: { "xi-api-key": "proxy-injected", "content-type": "application/json" }, body: JSON.stringify(body) });
if (!res.ok) { console.error("HTTP", res.status, (await res.text()).slice(0, 400)); process.exit(1); }
const j = await res.json();
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(`${out}/audio.mp3`, Buffer.from(j.audio_base64, "base64"));
fs.writeFileSync(`${out}/alignment.json`, JSON.stringify(j.alignment));
console.log("ok", out, text.length, "chars");
