// Render a long reel in parts, so a fix in one scene only renders that part again (run from remotion/).
//   node scripts/tools/render-parts.mjs <CompositionId> <outDir> <a-b,a-b,...> [concurrency=4]   -> pAAAA-BBBB.mkv, no sound
//   node scripts/tools/render-parts.mjs <CompositionId> <outDir> audio                            -> audio.wav, the whole sound
// Then join the parts in order with ffmpeg's concat list and add the mastered sound.
import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const [id, outDir, list, conc = "4"] = process.argv.slice(2);
if (!id || !outDir || !list) {
  console.error("Usage: node scripts/tools/render-parts.mjs <CompositionId> <outDir> <a-b,a-b,...|audio> [concurrency]");
  process.exit(1);
}
const pw = "/opt/pw-browsers";
const dir = fs.readdirSync(pw).find((d) => /^chromium_headless_shell-\d+$/.test(d));
const browserExecutable = path.join(pw, dir, "chrome-headless-shell-linux64", "chrome-headless-shell");
fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve(process.env.ENTRY ?? "src/index.ts"), symlinkPublicDir: true });
process.on("exit", () => fs.rmSync(serveUrl, { recursive: true, force: true }));
const composition = await selectComposition({ serveUrl, id, browserExecutable });
// The decoder cache defaults to half the memory per process; four renders at once then run out of it.
const base = { serveUrl, composition, browserExecutable, concurrency: Number(conc), logLevel: "error", offthreadVideoCacheSizeInBytes: 200 * 1024 * 1024 };
if (list === "audio") {
  await renderMedia({ ...base, codec: "wav", outputLocation: path.join(outDir, "audio.wav") });
  console.log("ok audio");
} else {
  for (const r of list.split(",")) {
    const [a, b] = r.split("-").map(Number);
    const t = Date.now();
    await renderMedia({ ...base, codec: "h264-mkv", crf: 16, muted: true, frameRange: [a, b], outputLocation: path.join(outDir, `p${String(a).padStart(4, "0")}-${String(b).padStart(4, "0")}.mkv`) });
    console.log("ok", r, ((Date.now() - t) / 1000).toFixed(0) + " s");
  }
}
