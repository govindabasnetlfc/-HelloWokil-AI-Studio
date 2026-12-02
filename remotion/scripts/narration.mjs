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
//
// Optional "pauses" in narration.json ([{ after, occurrence?, gapSec }]) add silence after a
// phrase (for example after a question, so viewers can guess). They are applied to the saved
// ElevenLabs audio (audio-raw.mp3) without a new request: the voice itself is never sped up or
// changed, and every later timestamp is shifted by the same gap.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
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
  for (const p of n.pauses ?? []) if (!find(p.after, p.occurrence)) missing.push(`pause after: ${p.after}`);
  return missing;
};

const pauses = n.pauses ?? [];
const pausesKey = pauses.length ? JSON.stringify(pauses.map((p) => [p.after, p.occurrence ?? 1, p.gapSec])) : null;
const rawAudio = pauses.length ? "audio-raw.mp3" : "audio.mp3";
const rawAlignment = pauses.length ? "alignment-raw.json" : "alignment.json";

const cached = () => {
  try {
    const meta = JSON.parse(fs.readFileSync(path.join(outDir, "meta.json"), "utf8"));
    const raw = meta.rawAudioFile ?? meta.audioFile;
    return meta.key === key && fs.existsSync(path.join(outDir, raw)) ? meta : null;
  } catch { return null; }
};

const probeDuration = (file) =>
  Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).toString().trim());

// Adds the pauses to audio-raw.mp3 / alignment-raw.json -> audio.mp3 / alignment.json.
const applyPauses = (meta) => {
  const rawFile = path.join(outDir, meta.rawAudioFile);
  const raw = JSON.parse(fs.readFileSync(path.join(outDir, "alignment-raw.json"), "utf8"));
  const chars = raw.alignment.characters;
  const text = chars.join("");
  // ffmpeg prints silencedetect to stderr.
  const sd = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", rawFile, "-af", "silencedetect=noise=-40dB:d=0.08", "-f", "null", "-"], { encoding: "utf8" });
  const gaps = [];
  for (const m of sd.stderr.matchAll(/silence_start: ([\d.]+)[\s\S]*?silence_end: ([\d.]+)/g)) gaps.push([Number(m[1]), Number(m[2])]);

  const points = pauses.map((p) => {
    let i = -1;
    for (let k = 0; k < (p.occurrence ?? 1); k++) { i = text.indexOf(p.after, i + 1); if (i < 0) throw new Error(`Pause phrase not in the audio alignment: ${p.after}`); }
    const last = i + p.after.length - 1;
    let next = last + 1;
    while (next < chars.length && /\s/.test(chars[next])) next++;
    const end = raw.alignment.character_end_times_seconds[last];
    const nextStart = next < chars.length ? raw.alignment.character_start_times_seconds[next] : end;
    // The real silence overlapping [end - 0.25, nextStart + 0.25]; fall back to the timestamp midpoint.
    const g = gaps.find(([a, b]) => b > end - 0.25 && a < nextStart + 0.25);
    const at = g ? (Math.max(g[0], end - 0.25) + Math.min(g[1], nextStart + 0.25)) / 2 : (end + nextStart) / 2;
    return { after: p.after, occurrence: p.occurrence ?? 1, gapSec: p.gapSec, atSec: Number(at.toFixed(3)), naturalGapSec: Number((nextStart - end).toFixed(3)) };
  }).sort((a, b) => a.atSec - b.atSec);

  // ffmpeg: cut the raw audio at each point and put silence in between (no speed change).
  const parts = [];
  const filters = [];
  let prev = 0;
  points.forEach((pt, k) => {
    filters.push(`[0:a]atrim=start=${prev}:end=${pt.atSec},asetpts=PTS-STARTPTS[a${k}]`);
    filters.push(`aevalsrc=0:c=mono:s=44100:d=${pt.gapSec}[s${k}]`);
    parts.push(`[a${k}]`, `[s${k}]`);
    prev = pt.atSec;
  });
  filters.push(`[0:a]atrim=start=${prev},asetpts=PTS-STARTPTS[a${points.length}]`);
  parts.push(`[a${points.length}]`);
  filters.push(`${parts.join("")}concat=n=${parts.length}:v=0:a=1,aformat=sample_rates=44100:channel_layouts=mono[out]`);
  const outFile = path.join(outDir, "audio.mp3");
  execFileSync("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", "-i", rawFile, "-filter_complex", filters.join(";"), "-map", "[out]", "-c:a", "libmp3lame", "-b:a", "192k", outFile]);

  const shift = (al) => {
    if (!al) return al;
    const moved = (t) => t + points.filter((pt) => t >= pt.atSec).reduce((s, pt) => s + pt.gapSec, 0);
    return {
      ...al,
      character_start_times_seconds: al.character_start_times_seconds.map(moved),
      character_end_times_seconds: al.character_end_times_seconds.map(moved),
    };
  };
  fs.writeFileSync(path.join(outDir, "alignment.json"), JSON.stringify({ alignment: shift(raw.alignment), normalized_alignment: shift(raw.normalized_alignment) }, null, 1));
  const next = { ...meta, audioFile: "audio.mp3", durationSec: probeDuration(outFile), pausesKey, pauses: points };
  fs.writeFileSync(path.join(outDir, "meta.json"), JSON.stringify(next, null, 2));
  for (const pt of points) console.log(`Pause: +${pt.gapSec}s at ${pt.atSec}s after "${pt.after}" (natural gap ${pt.naturalGapSec}s)`);
  console.log(`Saved public/narration/${n.slug}/audio.mp3 with pauses (${next.durationSec.toFixed(2)} s).`);
  return next;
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
    if (command === "generate") {
      if (pausesKey && hit.pausesKey !== pausesKey) applyPauses(hit);
      return;
    }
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
  const audioFile = rawAudio;
  fs.writeFileSync(path.join(outDir, audioFile), Buffer.from(data.audio_base64, "base64"));
  fs.writeFileSync(path.join(outDir, rawAlignment), JSON.stringify({ alignment: data.alignment, normalized_alignment: data.normalized_alignment }, null, 1));
  const durationSec = probeDuration(path.join(outDir, audioFile));
  const meta = {
    key,
    audioFile,
    ...(pausesKey ? { rawAudioFile: audioFile } : {}),
    durationSec,
    voice: v,
    characters,
    requestId: res.headers.get("request-id"),
    characterCostHeader: res.headers.get("x-character-count"),
    createdAt: new Date().toISOString(),
  };
  fs.writeFileSync(path.join(outDir, "meta.json"), JSON.stringify(meta, null, 2));
  console.log(`Saved public/narration/${n.slug}/${audioFile} (${durationSec.toFixed(2)} s), ${rawAlignment} and meta.json.`);
  if (pausesKey) applyPauses(meta);
};

main().catch((e) => {
  console.error("ERROR:", e.message);
  process.exit(1);
});
