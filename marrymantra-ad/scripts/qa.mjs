// node scripts/qa.mjs [video] -> out/qa/*.jpg (12 stills), out/qa/safe.jpg (safe-zone overlay sheet), motion + loudness report
import {execFileSync, spawnSync} from 'node:child_process';
import {mkdirSync} from 'node:fs';
import path from 'node:path';
import {root} from './lib.mjs';

const video = path.resolve(process.argv[2] ?? path.join(root, 'out/marrymantra-ad.mp4'));
const dir = path.join(root, 'out/qa');
mkdirSync(dir, {recursive: true});
const TIMES = [0.5, 2.7, 3.3, 5.2, 6.5, 7.5, 8.8, 10.5, 12.6, 13.3, 15.5, 17.2];
const FPS = 30;
const ff = (a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);
await Promise.all(TIMES.map((t) => ff(['-ss', String(t), '-i', video, '-frames:v', '1', '-q:v', '2', `${dir}/t${t.toFixed(1)}.jpg`])));
// platform chrome: bottom 22%, right rail 14%, top 13%
const sel = TIMES.map((t) => `eq(n\\,${Math.round(t * FPS)})`).join('+');
ff(['-i', video, '-vf', `select='${sel}',drawbox=0:1498:1080:422:cyan@0.22:fill,drawbox=929:0:151:1498:cyan@0.22:fill,drawbox=0:0:929:250:cyan@0.14:fill,scale=480:-1,tile=6x2`, '-frames:v', '1', '-q:v', '2', `${dir}/safe.jpg`]);

// frozen frames and unintended flashes: mean luma difference between neighbours
const W = 108, H = 192;
const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', video, '-vf', `gblur=sigma=4,scale=${W}:${H}:flags=area,format=gray`, '-f', 'rawvideo', '-'], {maxBuffer: 1 << 28});
const n = raw.length / (W * H);
const d = [];
for (let f = 1; f < n; f++) {
  let s = 0;
  for (let i = 0; i < W * H; i++) s += Math.abs(raw[f * W * H + i] - raw[(f - 1) * W * H + i]);
  d.push(s / (W * H));
}
console.log(`frames ${n}, median change ${[...d].sort((a, b) => a - b)[n >> 1].toFixed(2)}, min ${Math.min(...d).toFixed(3)} @${d.indexOf(Math.min(...d)) + 1}`);
console.log('frozen (<0.04):', d.flatMap((v, i) => (v < 0.04 ? [i + 1] : [])).join(' ') || 'none');
console.log('largest jumps:', d.map((v, i) => [i + 1, v]).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([f, v]) => `${f}:${v.toFixed(0)}`).join('  '));
const e = spawnSync('ffmpeg', ['-hide_banner', '-i', video, '-af', 'ebur128=peak=true', '-f', 'null', '-'], {encoding: 'utf8'}).stderr;
console.log(e.slice(e.lastIndexOf('Summary')).match(/(I|LRA|Peak): +-?[\d.]+ \S+/g).join('   '));
