// Like stills.mjs, but bundles once and renders several frames at a time (run from remotion/).
//   node scripts/tools/stills-fast.mjs <CompositionId> <outDir> <frame,frame,...> [scale=0.4] [parallel=4]
import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";

const [id, outDir, list, scale = "0.4", par = "4"] = process.argv.slice(2);
const pw = "/opt/pw-browsers", dir = fs.readdirSync(pw).find((d) => /^chromium_headless_shell-\d+$/.test(d));
const browserExecutable = path.join(pw, dir, "chrome-headless-shell-linux64", "chrome-headless-shell");
fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), symlinkPublicDir: true });
process.on("exit", () => fs.rmSync(serveUrl, { recursive: true, force: true }));
const puppeteerInstance = await openBrowser("chrome", { browserExecutable });
const composition = await selectComposition({ serveUrl, id, puppeteerInstance, browserExecutable });
const q = list.split(",").map(Number);
await Promise.all(Array.from({ length: Number(par) }, async () => {
  while (q.length) {
    const frame = q.shift();
    try { await renderStill({ serveUrl, composition, frame, output: path.join(outDir, `f${String(frame).padStart(4, "0")}.png`), scale: Number(scale), puppeteerInstance, browserExecutable }); }
    catch (e) { console.log("FAILED", frame, e.message.slice(0, 300)); }
  }
}));
await puppeteerInstance.close({ silent: true });
console.log("done");
process.exit(0);
