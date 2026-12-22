// node scripts/stills.mjs <outDir> <frame> [frame...]   -> frames straight from the composition
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import {mkdirSync} from 'node:fs';
import {browserExecutable, ID, makeBundle} from './lib.mjs';

const [out, ...rest] = process.argv.slice(2);
const frames = rest.map(Number);
mkdirSync(out, {recursive: true});
const serveUrl = await makeBundle();
const browser = await openBrowser('chrome', {browserExecutable});
const composition = await selectComposition({timeoutInMilliseconds: 110000, serveUrl, id: ID, puppeteerInstance: browser, browserExecutable});
const queue = [...frames];
await Promise.all(
  Array.from({length: Number(process.env.JOBS ?? 3)}, async () => {
    while (queue.length) {
      const frame = queue.shift();
      const t = Date.now();
      await renderStill({timeoutInMilliseconds: 110000, composition, serveUrl, frame, imageFormat: 'jpeg', jpegQuality: 92, output: `${out}/f${String(frame).padStart(4, '0')}.jpg`, puppeteerInstance: browser, browserExecutable, onBrowserLog: (l) => l.type === 'error' && console.log(l.text)});
      console.log(`f${frame} ${((Date.now() - t) / 1000).toFixed(1)}s`);
    }
  }),
);
await browser.close({silent: true});
