import React from 'react';
import {Img, staticFile, useCurrentFrame} from 'remotion';
import {FPS} from '../TIMING';
import {flutter, tw} from '../lib/motion';

export type PetalSpec = {
  k: 0 | 1 | 2;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  speed: number;
  sway: number;
  blur?: '' | 'm' | 'x';
};

/** A real petal photo tumbling in 3D: separate front and back faces, lit by its angle. */
export const Petal: React.FC<PetalSpec & {id: string; t0?: number; focus?: number; opacity?: number}> = ({
  k, x, y, vx, vy, size, speed, sway, blur = '', id, t0 = 0, focus = 0, opacity = 1,
}) => {
  const f = useCurrentFrame() - t0;
  const t = f / FPS;
  const m = flutter(f, id, speed);
  // soft-focus petals never go edge-on: a blurred sliver reads as a scratch on the print
  const rx = blur === '' ? m.rx : 48 * Math.sin((m.rx * Math.PI) / 180);
  const ry = blur === '' ? m.ry : m.ry * 0.6;
  const px = x + vx * t + m.sx * sway;
  const py = y + vy * t + Math.cos(t * speed * 2 + k) * sway * 0.35;
  const lum = 0.86 + 0.34 * Math.abs(Math.cos((rx * Math.PI) / 180));
  const wide = 720 / 420; // blurred sprites carry extra padding
  const face = (file: string, back: boolean, w: number, o: number) =>
    o <= 0 ? null : (
      <Img
        src={staticFile(`baked/${file}.png`)}
        style={{
          position: 'absolute',
          left: (size - w) / 2,
          top: (size - w) / 2,
          width: w,
          height: w,
          opacity: o,
          backfaceVisibility: 'hidden',
          transform: back ? 'rotateY(180deg)' : undefined,
          filter: `brightness(${lum})`,
        }}
      />
    );
  return (
    <div
      style={{
        position: 'absolute',
        left: px - size / 2,
        top: py - size / 2,
        width: size,
        height: size,
        opacity,
        transformStyle: 'preserve-3d',
        transform: `perspective(1200px) rotateZ(${m.rz}deg) rotateX(${rx}deg) rotateY(${ry}deg)`,
      }}
    >
      {blur === '' || focus > 0 ? (
        <>
          {face(`petal${k}`, false, size, blur === '' ? 1 : focus)}
          {face(`petal${k}b`, true, size, blur === '' ? 1 : focus)}
        </>
      ) : null}
      {blur !== '' && focus < 1 ? (
        <>
          {face(`petal${k}${blur}`, false, size * wide, 1 - focus)}
          {face(`petal${k}${blur}`, true, size * wide, 1 - focus)}
        </>
      ) : null}
    </div>
  );
};

/** One giant out-of-focus petal passes the lens and hides the cut. */
export const LensPetal: React.FC<{window: readonly [number, number, number]}> = ({window: [a, mid, b]}) => {
  const f = useCurrentFrame();
  if (f < a || f > b) return null;
  const p = f < mid ? tw(f, [a, mid], [-1, 0], (t) => 1 - (1 - t) ** 1.5) : tw(f, [mid, b], [0, 1], (t) => t ** 1.5);
  const S = 1300;
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
      <Img
        src={staticFile('baked/lens.png')}
        style={{
          position: 'absolute',
          width: S,
          height: S,
          left: 540 - S / 2,
          top: 960 - S / 2,
          transform: `translate(${-p * 2300}px,${-p * 2700}px) rotate(${-32 + p * 46}deg) scale(3.7)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: tw(f, [mid - 2, mid - 0.5, mid + 0.5, mid + 2], [0, 1, 1, 0]),
          background: 'radial-gradient(120% 80% at 42% 38%,#a40d22 0%,#7c0618 45%,#4b0310 100%)',
        }}
      />
    </div>
  );
};
