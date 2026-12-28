// Writes the subtitles from the same pages as the on-screen captions. Bundle with esbuild, run with node.
import { buildPages } from "../../src/reels/photocopy/Captions";
const t = (s: number) => { const ms = Math.round(s * 1000), p = (n: number, w = 2) => String(n).padStart(w, "0"); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
const P = buildPages();
console.log(P.map((p, i) => `${i + 1}\n${t(p.s)} --> ${t(Math.min(p.e + 0.25, P[i + 1]?.s ?? p.e + 0.8))}\n${p.words.map((w) => w.w).join(" ")}\n`).join("\n"));
