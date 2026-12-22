// node scripts/render.mjs [out/file.mp4]
// 1. picture (muted) and audio from the same composition  2. halation/bloom  3. two-pass loudness master
import {openBrowser, renderMedia, selectComposition} from '@remotion/renderer';
import {execFileSync, spawnSync} from 'node:child_process';
import {mkdirSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {browserExecutable, ID, makeBundle, root} from './lib.mjs';

const only = process.env.ONLY; // "audio" | "video" | undefined
const out = path.resolve(process.argv[2] ?? path.join(root, 'out/marrymantra-ad.mp4'));
const tmp = path.join(root, 'out/tmp');
mkdirSync(tmp, {recursive: true});
mkdirSync(path.dirname(out), {recursive: true});
const LUFS = -14;
const PEAK = -1.5;

// The picture is rendered in independent 45-frame segments, each worker with its own browser
// (tabs of one browser share a single compositor process and stall each other without a GPU).
// FRAMES=93-230,340-411 re-renders only the segments touching that range.
const TOTAL = 540;
const SEG = 45;
const wanted = (process.env.FRAMES ?? `0-${TOTAL - 1}`).split(',').map((r) => r.split('-').map(Number));
const segs = Array.from({length: TOTAL / SEG}, (_, i) => ({i, range: [i * SEG, i * SEG + SEG - 1], file: `${tmp}/seg${String(i).padStart(2, '0')}.mp4`}));

if (only !== 'finish') {
  const serveUrl = await makeBundle();
  const session = async (id) => {
    const browser = await openBrowser('chrome', {browserExecutable});
    const opts = {serveUrl, puppeteerInstance: browser, browserExecutable, timeoutInMilliseconds: 150000, logLevel: 'error'};
    return {browser, opts, composition: await selectComposition({...opts, id})};
  };
  const jobs = [];
  if (only !== 'video') {
    jobs.push(
      (async () => {
        const {browser, opts, composition} = await session('Mix');
        await renderMedia({...opts, composition, codec: 'wav', outputLocation: `${tmp}/mix.wav`});
        await browser.close({silent: true});
      })(),
    );
  }
  if (only !== 'audio') {
    const queue = segs.filter((x) => wanted.some(([a, b]) => x.range[1] >= a && x.range[0] <= b));
    for (let w = 0; w < Number(process.env.JOBS ?? 4); w++) {
      jobs.push(
        (async () => {
          const {browser, opts, composition} = await session(ID);
          while (queue.length) {
            const seg = queue.shift();
            const t = Date.now();
            await renderMedia({...opts, composition, codec: 'h264', muted: true, crf: 9, x264Preset: 'veryfast', imageFormat: 'jpeg', jpegQuality: 96, colorSpace: 'bt709', concurrency: 1, frameRange: seg.range, outputLocation: seg.file});
            console.log(`segment ${seg.i} [${seg.range}] ${((Date.now() - t) / 1000).toFixed(0)}s`);
          }
          await browser.close({silent: true});
        })(),
      );
    }
  }
  await Promise.all(jobs);
}
if (only === 'audio' || only === 'video') process.exit(0);

const ff = (args) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], {stdio: ['ignore', 'inherit', 'inherit']});

writeFileSync(`${tmp}/segs.txt`, segs.map((x) => `file '${x.file}'`).join('\n'));
ff(['-f', 'concat', '-safe', '0', '-i', `${tmp}/segs.txt`, '-c', 'copy', `${tmp}/picture.mp4`]);

// loudness: measure, then apply linearly
const probe = spawnSync('ffmpeg', ['-hide_banner', '-i', `${tmp}/mix.wav`, '-af', `loudnorm=I=${LUFS}:TP=${PEAK}:LRA=9:print_format=json`, '-f', 'null', '-'], {encoding: 'utf8'}).stderr;
const m = JSON.parse(probe.slice(probe.lastIndexOf('{'), probe.lastIndexOf('}') + 1));
ff(['-i', `${tmp}/mix.wav`, '-af', `loudnorm=I=${LUFS}:TP=${PEAK}:LRA=9:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true,aresample=48000`, `${tmp}/master.wav`]);

// halation: highlights only, warm-shifted, wide blur, screened back
const grade = [
  '[0:v]scale=in_color_matrix=bt709:in_range=tv,format=gbrp,split=2[a][b]',
  "[b]scale=540:960:flags=area,curves=all='0/0 0.60/0 0.82/0.45 1/1',colorchannelmixer=rr=1:gg=.70:bb=.40,gblur=sigma=17:steps=2,scale=1080:1920:flags=bicubic,format=gbrp[h]",
  '[a][h]blend=all_mode=screen:all_opacity=0.30,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v]',
].join(';');
ff(['-i', `${tmp}/picture.mp4`, '-i', `${tmp}/master.wav`, '-filter_complex', grade, '-map', '[v]', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-maxrate', '16M', '-bufsize', '24M', '-profile:v', 'high', '-pix_fmt', 'yuv420p',
  '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-t', '18', '-movflags', '+faststart', out]);
console.log(out);
process.exit(0);
