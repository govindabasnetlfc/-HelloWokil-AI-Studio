// ElevenLabs narration for a reel: one request returns the audio and its
// character timestamps, which the reel composition uses for scene timing.
//
// Usage (from remotion/):
//   npm run narration -- <slug> status
//   npm run narration -- <slug> generate --yes
//
// <slug> is a folder in src/reels/ with a narration.json (exact script, voice, model, cues).
// Output: public/narration/<slug>/audio.mp3, alignment.json, meta.json.
//
// The API key is never read from or written to this project. In the cloud environment the
// network proxy adds it to requests to api.elevenlabs.io; elsewhere set ELEVENLABS_API_KEY.
// "generate" is the only paid step. It reuses saved audio when the script, voice and settings
// are unchanged, refuses on the Free plan (no commercial licence) unless --allow-free-plan,
// and needs --yes as the cost approval.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const API = "https://api.elevenlabs.io/v1";
const [slug, command, ...flags] = process.argv.slice(2);
const has = (f) => flags.includes(f);

if (!slug || !["status", "generate"].includes(command)) {
  console.error("Usage: npm run narration -- <slug> status|generate [--yes] [--allow-free-plan]");
  process.exit(1);
}

const specPath = path.join(ROOT, "src", "reels", slug, "narration.json");
const n = JSON.parse(fs.readFileSync(specPath, "utf8"));
const outDir = path.join(ROOT, "public", "narration", n.slug);
const v = n.voice;

// Must match narrationKey() in src/reels/narration-timing.ts.
const key = crypto
  .createHash("sha256")
  .update(JSON.stringify([n.text, v.voiceId, v.modelId, v.languageCode ?? null, v.outputFormat, v.seed ?? null, v.settings ?? null]), "utf8")
  .digest("hex");

const headers = { "xi-api-key": process.env.ELEVENLABS_API_KEY || "proxy-injected", "content-type": "application/json" };
const api = async (p, init = {}) => {
  const res = await fetch(API + p, { ...init, headers: { ...headers, ...(init.headers || {}) } });
  if (!res.ok) {
    let detail = "";
    try { detail = JSON.stringify((await res.json()).detail ?? {}); } catch { /* not JSON */ }
    throw new Error(`ElevenLabs ${p} -> HTTP ${res.status} ${detail.slice(0, 300)}`);
  }
  return res;
};

const checkPhrases = () => {
  const missing = [];
  const find = (phrase, occ = 1) => { let i = -1; for (let k = 0; k < occ; k++) { i = n.text.indexOf(phrase, i + 1); if (i < 0) return false; } return true; };
  for (const [id, c] of Object.entries(n.cues)) if (!find(c.phrase, c.occurrence)) missing.push(`cue ${id}: ${c.phrase}`);
  for (const c of n.captions) if (!find(c.say, c.occurrence)) missing.push(`caption: ${c.say}`);
  return missing;
};

const cached = () => {
  try {
    const meta = JSON.parse(fs.readFileSync(path.join(outDir, "meta.json"), "utf8"));
    return meta.key === key && fs.existsSync(path.join(outDir, meta.audioFile)) ? meta : null;
  } catch { return null; }
};

const characters = Array.from(n.text).length;

const account = async () => {
  const sub = await (await api("/user/subscription")).json();
  const models = await (await api("/models")).json();
  const model = models.find((m) => m.model_id === v.modelId);
  const multiplier = model?.model_rates?.character_cost_multiplier ?? 1;
  return {
    tier: sub.tier,
    remaining: sub.character_limit - sub.character_count,
    credits: Math.ceil(characters * multiplier),
    multiplier,
    modelOk: !!model?.can_do_text_to_speech,
  };
};

const main = async () => {
  const missing = checkPhrases();
  if (missing.length) throw new Error("Cue/caption phrases not in the script:\n  " + missing.join("\n  "));

  console.log(`Reel: ${n.slug} | voice: ${v.name} (${v.voiceId}) | model: ${v.modelId}`);
  console.log(`Script: ${characters} characters`);
  const hit = cached();
  if (hit) {
    console.log(`Saved audio matches this script and voice: public/narration/${n.slug}/${hit.audioFile} (${hit.durationSec.toFixed(2)} s). No new generation needed.`);
    if (command === "generate") return;
  } else {
    console.log("Saved audio: none for this exact script and voice.");
  }

  const acc = await account();
  console.log(`Plan: ${acc.tier} | credits left: ${acc.remaining} | this script: about ${acc.credits} credits (x${acc.multiplier} for ${v.modelId})`);
  if (command === "status") return;

  if (acc.tier === "free" && !has("--allow-free-plan")) {
    throw new Error("The ElevenLabs account is on the Free plan, which has no commercial licence. Upgrade the plan for launch audio, or pass --allow-free-plan for an internal test.");
  }
  if (!has("--yes")) throw new Error(`Cost approval needed: re-run with --yes to spend about ${acc.credits} credits.`);
  if (acc.remaining < acc.credits) throw new Error(`Not enough credits: ${acc.remaining} left, about ${acc.credits} needed.`);

  const body = {
    text: n.text,
    model_id: v.modelId,
    ...(v.languageCode ? { language_code: v.languageCode } : {}),
    ...(v.seed != null ? { seed: v.seed } : {}),
    ...(v.settings ? { voice_settings: v.settings } : {}),
  };
  console.log("Generating audio and timestamps in one request…");
  const res = await api(`/text-to-speech/${v.voiceId}/with-timestamps?output_format=${v.outputFormat}`, {
    method: "POST",
    body: JSON.stringify(body),
  });
  const data = await res.json();
  fs.mkdirSync(outDir, { recursive: true });
  const audioFile = "audio.mp3";
  fs.writeFileSync(path.join(outDir, audioFile), Buffer.from(data.audio_base64, "base64"));
  fs.writeFileSync(path.join(outDir, "alignment.json"), JSON.stringify({ alignment: data.alignment, normalized_alignment: data.normalized_alignment }, null, 1));
  const durationSec = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path.join(outDir, audioFile)]).toString().trim());
  const meta = {
    key,
    audioFile,
    durationSec,
    voice: v,
    characters,
    requestId: res.headers.get("request-id"),
    characterCostHeader: res.headers.get("x-character-count"),
    createdAt: new Date().toISOString(),
  };
  fs.writeFileSync(path.join(outDir, "meta.json"), JSON.stringify(meta, null, 2));
  console.log(`Saved public/narration/${n.slug}/${audioFile} (${durationSec.toFixed(2)} s), alignment.json and meta.json.`);
};

main().catch((e) => {
  console.error("ERROR:", e.message);
  process.exit(1);
});
