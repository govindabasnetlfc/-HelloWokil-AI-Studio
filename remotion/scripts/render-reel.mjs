// Renders a reel to a 1080x1920, 30 fps, H.264 MP4 in one command.
//
// Usage (from remotion/):
//   npm run render:reel -- <slug>
//
// <slug> is a folder in src/reels/ with a narration.json. If public/narration/<slug>/ holds
// audio made for the exact current script and voice, the reel uses it and its timestamps
// (output: ../exports/<slug>-reel.mp4). Otherwise it renders a silent motion preview on
// estimated timing (output: ../exports/<slug>-reel.silent-preview.mp4).
// Rendering never calls ElevenLabs; generate audio first with `npm run narration`.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const slug = process.argv[2];
if (!slug) {
  console.error("Usage: npm run render:reel -- <slug>");
  process.exit(1);
}
const n = JSON.parse(fs.readFileSync(path.join(ROOT, "src", "reels", slug, "narration.json"), "utf8"));
const v = n.voice;
const key = crypto
  .createHash("sha256")
  .update(JSON.stringify([n.text, v.voiceId, v.modelId, v.languageCode ?? null, v.outputFormat, v.seed ?? null, v.settings ?? null]), "utf8")
  .digest("hex");

let hasAudio = false;
try {
  const meta = JSON.parse(fs.readFileSync(path.join(ROOT, "public", "narration", n.slug, "meta.json"), "utf8"));
  hasAudio = meta.key === key && fs.existsSync(path.join(ROOT, "public", "narration", n.slug, meta.audioFile));
} catch { /* no audio yet */ }

const out = path.join(ROOT, "..", "exports", `${n.slug}-reel${hasAudio ? "" : ".silent-preview"}.mp4`);
console.log(hasAudio
  ? `Narration: saved ElevenLabs audio (${v.name}, ${v.modelId}).`
  : "Narration: no audio for this exact script yet. Rendering a SILENT MOTION PREVIEW on estimated timing.");

// Use the Chrome Headless Shell already installed in this environment (no browser download).
const args = ["remotion", "render", n.composition, out, "--codec=h264"];
const pw = "/opt/pw-browsers";
if (fs.existsSync(pw)) {
  const dir = fs.readdirSync(pw).find((d) => /^chromium_headless_shell-\d+$/.test(d));
  const bin = dir && path.join(pw, dir, "chrome-headless-shell-linux64", "chrome-headless-shell");
  if (bin && fs.existsSync(bin)) args.push(`--browser-executable=${bin}`);
}
const r = spawnSync("npx", ["--no-install", ...args], { cwd: ROOT, stdio: "inherit" });
if (r.status !== 0) process.exit(r.status ?? 1);
console.log(`\nDone: ${path.relative(path.join(ROOT, ".."), out)}${hasAudio ? "" : "  (silent motion preview)"}`);
