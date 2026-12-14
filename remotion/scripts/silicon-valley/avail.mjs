// Lists the footage and captures that exist, so scenes can fall back cleanly while assets arrive.
// node scripts/silicon-valley/avail.mjs  -> src/reels/silicon-valley/avail.json
import fs from "node:fs";
const out = [];
const walk = (dir, rel) => {
  if (!fs.existsSync(dir)) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) walk(`${dir}/${e.name}`, `${rel}${e.name}/`);
    else out.push(`${rel}${e.name}`);
  }
};
for (const d of ["silicon-valley", "traffic-jam", "emergency-response", "safe-nepal"]) walk(`public/footage/${d}`, `${d}/`);
walk("public/reels/silicon-valley", "reels/silicon-valley/");
fs.writeFileSync("src/reels/silicon-valley/avail.json", JSON.stringify(out.filter((x) => !x.includes("/thumbs/") && !x.includes("/raw/")), null, 0));
console.log(out.length, "files");
