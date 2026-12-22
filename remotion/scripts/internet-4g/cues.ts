// Prints every cue with its frame and the word spoken there: npx esbuild scripts/internet-4g/cues.ts --bundle --platform=node --outfile=/tmp/cues.cjs --log-level=error && node /tmp/cues.cjs
import * as Film from "../../src/reels/internet-4g/Film";
import * as Op from "../../src/reels/internet-4g/Opening";
import * as Story from "../../src/reels/internet-4g/Story";
import * as Ev from "../../src/reels/internet-4g/Evidence";
import { netCues } from "../../src/reels/internet-4g/NetCues";
import { WORDS, scenes } from "../../src/reels/internet-4g/timing";
const near = (f: number) => { const t = f / 30; let b = WORDS[0]; for (const w of WORDS) if (Math.abs(w.s - t) < Math.abs(b.s - t)) b = w; return `${b.w}${(f - b.s * 30).toFixed(0)}`; };
const all: Record<string, () => Record<string, unknown>> = { scenes, netCues: netCues as never };
for (const m of [Film, Op, Story, Ev] as Record<string, unknown>[]) for (const k of Object.keys(m)) if (/Cues$/.test(k)) all[k] = m[k] as never;
for (const k of Object.keys(all)) {
  try { const o = all[k](); console.log(k + ": " + Object.entries(o).map(([n, v]) => typeof v === "number" ? `${n}=${v}[${near(v)}]` : `${n}=${JSON.stringify(v)}`).join(" ")); }
  catch (e) { console.log(k + ": ERROR " + (e as Error).message); }
}
