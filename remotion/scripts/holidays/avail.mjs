// Lists the footage and captures that exist, so scenes can fall back cleanly while assets arrive.
// node scripts/holidays/avail.mjs  -> src/reels/holidays/avail.json
import fs from "node:fs";
const out = [];
const walk = (dir, rel) => {
  if (!fs.existsSync(dir)) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) walk(`${dir}/${e.name}`, `${rel}${e.name}/`);
    else out.push(`${rel}${e.name}`);
  }
};
walk("public/footage/holidays", "holidays/");
walk("public/reels/holidays", "reels/holidays/");
// licensed clips already logged for earlier reels, reused here (each once)
for (const d of ["loadshedding", "silicon-valley", "traffic-jam", "emergency-response", "safe-nepal", "internet-4g"]) walk(`public/footage/${d}`, `${d}/`);
fs.writeFileSync("src/reels/holidays/avail.json", JSON.stringify(out.filter((x) => !x.includes("/thumbs/") && !x.includes("/raw/")), null, 0));
console.log(out.length, "files");
