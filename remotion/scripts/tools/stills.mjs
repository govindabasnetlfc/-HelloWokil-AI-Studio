// Render a few stills of one composition for a quick visual check (run from remotion/).
//   node scripts/tools/stills.mjs <CompositionId> <outDir> <frame,frame,...> [scale=0.5] [propsJSON]
//   ENTRY=src/reels/<reel>/entry-a.tsx node … Part <outDir> <frames>  -> a work-in-progress entry with only some scenes
// Files are named fNNNN.png so scripts/tools/sheet.py can make a contact sheet from them.
import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const [id, outDir, list, scale = "0.5", props = "{}"] = process.argv.slice(2);
if (!id || !outDir || !list) {
  console.error("Usage: node scripts/tools/stills.mjs <CompositionId> <outDir> <frame,frame,...> [scale] [propsJSON]");
  process.exit(1);
}
const frames = list.split(",").map(Number);
const inputProps = JSON.parse(props);
const pw = "/opt/pw-browsers";
const dir = fs.readdirSync(pw).find((d) => /^chromium_headless_shell-\d+$/.test(d));
const browserExecutable = path.join(pw, dir, "chrome-headless-shell-linux64", "chrome-headless-shell");
fs.mkdirSync(outDir, { recursive: true });
// public/ is large: link it instead of copying it into every temporary bundle, and remove the bundle at the end.
const serveUrl = await bundle({ entryPoint: path.resolve(process.env.ENTRY ?? "src/index.ts"), symlinkPublicDir: true });
process.on("exit", () => fs.rmSync(serveUrl, { recursive: true, force: true }));
const composition = await selectComposition({ serveUrl, id, inputProps, browserExecutable });
console.log("duration", composition.durationInFrames);
for (const frame of frames) {
  const output = path.join(outDir, `f${String(frame).padStart(4, "0")}.png`);
  try {
    await renderStill({ serveUrl, composition, frame, output, scale: Number(scale), inputProps, browserExecutable });
    console.log("ok", frame);
  } catch (e) {
    console.log("ERR", frame, String(e.message).slice(0, 400));
  }
}
