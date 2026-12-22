import {bundle} from '@remotion/bundler';
import {existsSync, readdirSync} from 'node:fs';
import path from 'node:path';

export const root = path.resolve(import.meta.dirname, '..');
export const ID = 'MarryMantraAd';
/** Use a pre-installed headless shell when there is one; otherwise let Remotion fetch its own. */
export const browserExecutable = (() => {
  if (process.env.CHROME_BIN) return process.env.CHROME_BIN;
  const base = '/opt/pw-browsers';
  if (!existsSync(base)) return null;
  const dir = readdirSync(base).find((d) => d.startsWith('chromium_headless_shell'));
  if (!dir) return null;
  for (const p of ['chrome-headless-shell-linux64/chrome-headless-shell', 'chrome-linux/headless_shell']) {
    const full = path.join(base, dir, p);
    if (existsSync(full)) return full;
  }
  return null;
})();
export const makeBundle = () => bundle({entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, 'public')});
