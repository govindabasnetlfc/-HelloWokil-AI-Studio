import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
const frames = process.argv.slice(3).map(Number);
const out = process.argv[2];
const browserExecutable = process.env.CHROME;
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id: 'SnookerStress', browserExecutable});
for (const f of frames) {
  await renderStill({serveUrl, composition, frame: f, output: `${out}/f${String(f).padStart(4,'0')}.jpg`, imageFormat: 'jpeg', jpegQuality: 80, scale: 0.4, browserExecutable});
  console.log('done', f);
}
