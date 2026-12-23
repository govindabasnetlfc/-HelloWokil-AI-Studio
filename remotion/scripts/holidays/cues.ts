// Prints every scene start and length: node_modules/.bin/esbuild scripts/holidays/cues.ts --bundle --platform=node --loader:.json=json | node
import { reelDuration, scenes } from "../../src/reels/holidays/timing";
const e = Object.entries(scenes());
e.forEach(([k, v], i) => console.log(k.padEnd(10), String(v).padStart(5), (v / 30).toFixed(2), i + 1 < e.length ? `${((e[i + 1][1] - v) / 30).toFixed(2)} s` : ""));
console.log("total", reelDuration(), (reelDuration() / 30).toFixed(2));
