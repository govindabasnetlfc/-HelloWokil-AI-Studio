// Writes qr-whatsapp.svg for the WhatsApp link (run from this folder: node make-qr.cjs).
// Uses the QR encoder that ships inside npm (qrcode-terminal's vendor copy), so nothing is installed.
const fs = require("fs");
const path = require("path");
const npmRoot = path.join(path.dirname(process.execPath), "..", "lib", "node_modules", "npm", "node_modules");
const vendor = path.join(npmRoot, "qrcode-terminal", "vendor", "QRCode");
const QRCode = require(vendor);
const ECL = require(path.join(vendor, "QRErrorCorrectLevel"));
const url = process.argv[2] || "https://wa.me/9779823946988";
const out = process.argv[3] || "qr-whatsapp.svg";
const qr = new QRCode(-1, ECL.M);
qr.addData(url);
qr.make();
const n = qr.getModuleCount();
const q = 4; // quiet zone
let d = "";
for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += `M${c + q} ${r + q}h1v1h-1z`;
const size = n + 2 * q;
fs.writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges"><rect width="${size}" height="${size}" fill="#fff"/><path d="${d}" fill="#0B1838"/></svg>\n`);
console.log("ok", out, url, `${n}x${n}`);
