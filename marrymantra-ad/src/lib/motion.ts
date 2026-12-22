import {interpolate, spring, random} from 'remotion';
import {noise2D} from '@remotion/noise';
import {FPS} from '../TIMING';

export const tw = (
  f: number,
  range: readonly number[],
  out: readonly number[],
  easing?: (t: number) => number,
) => interpolate(f, range as number[], out as number[], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing});

export const spr = (f: number, at: number, config: {mass: number; damping: number; stiffness: number}) =>
  f <= at ? 0 : spring({frame: f - at, fps: FPS, config});

/** Handheld breath: +-2px and +-0.28deg, never periodic. */
export const breath = (f: number, seed: string, amp = 1) => ({
  x: noise2D(seed + 'x', f / 47, 0) * 2 * amp,
  y: noise2D(seed + 'y', f / 53, 7) * 2 * amp,
  r: noise2D(seed + 'r', f / 71, 3) * 0.28 * amp,
});

/** Damped camera shake after an impact; dies within ~5 frames. */
export const shake = (f: number, hits: readonly {at: number; amp: number}[]) => {
  let x = 0;
  let y = 0;
  let r = 0;
  for (const h of hits) {
    const d = f - h.at;
    if (d < 0 || d > 7) continue;
    const k = h.amp * Math.exp(-d / 1.55);
    x += k * (random(`sx${h.at}${Math.floor(d)}`) * 2 - 1) * 0.8;
    y += k * Math.cos(d * 2.4);
    r += k * 0.028 * (random(`sr${h.at}${Math.floor(d)}`) * 2 - 1);
  }
  return {x, y, r};
};

export const flutter = (f: number, seed: string, speed: number) => {
  const p = random(seed) * 10;
  const t = f / FPS;
  return {
    sx: Math.sin(t * speed + p) + 0.4 * Math.sin(t * speed * 2.3 + p * 1.7),
    rx: (t * speed * 74 + random(seed + 'a') * 360) % 360,
    ry: Math.sin(t * speed * 1.4 + p) * 62,
    rz: random(seed + 'b') * 360 + t * speed * 34,
  };
};
