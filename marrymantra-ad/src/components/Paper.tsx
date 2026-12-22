import React from 'react';
import {Img, staticFile, useCurrentFrame} from 'remotion';
import {spr, tw} from '../lib/motion';
import {C, E, F, SPR} from '../theme';

export type SlipMove = {in: number; land: number};

/** How far the slip is pressed down by a stamp landing on it (1 -> 0). */
const press = (f: number, hits: readonly number[]) =>
  hits.reduce((a, h) => (f >= h && f < h + 12 ? a + Math.exp(-(f - h) / 2.2) * Math.cos((f - h) * 1.1) : a), 0);

export const Slip: React.FC<{
  img: 'slip1' | 'slip2' | 'slip3';
  x: number;
  y: number;
  w: number;
  h: number;
  tilt: number;
  move: SlipMove;
  from: {x: number; y: number; r: number} | 'lens';
  hits?: readonly number[];
  children: React.ReactNode;
}> = ({img, x, y, w, h, tilt, move, from, hits = [], children}) => {
  const f = useCurrentFrame();
  if (f < move.in) return null;
  let tx = 0, ty = 0, rot = tilt, sc = 1, lift = 0;
  if (from === 'lens') {
    // falls from the camera on to the desk: accelerates, hits, compresses
    const p = tw(f, [move.in, move.land], [0, 1], E.drop);
    lift = 1 - p;
    const d = f - move.land;
    const squash = d >= 0 ? 0.022 * Math.exp(-d / 2.4) * Math.cos(d * 1.2) : 0;
    sc = 1 + lift * 0.27 - squash;
    rot = tilt + lift * -6;
    tx = lift * 50;
    ty = lift * 150;
  } else {
    // slides across velvet: fast in, friction takes it, corner over-rotates and relaxes
    const p = tw(f, [move.in, move.land + 3], [1, 0], E.settle);
    const relax = spr(f, move.land - 5, SPR.paper);
    tx = from.x * p;
    ty = from.y * p;
    rot = tilt + from.r * p + (f > move.land - 5 ? (1 - relax) * -Math.sign(from.r) * 1.5 : -Math.sign(from.r) * 1.5);
    lift = tw(f, [move.land - 6, move.land + 2], [0.5, 0], E.settle);
  }
  const pr = press(f, hits);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        transform: `translate(${tx}px,${ty + pr * 3}px) rotate(${rot + pr * 0.35}deg) scale(${sc - pr * 0.012})`,
      }}
    >
      <Img
        src={staticFile(`baked/${img}_sh.png`)}
        style={{
          position: 'absolute',
          left: -90,
          top: -90,
          width: w + 180,
          height: h + 180,
          transform: `translate(${lift * 46 - pr * 2}px,${lift * 92 - pr * 4}px) scale(${1 + lift * 0.06})`,
          opacity: 1 - lift * 0.45,
          filter: lift > 0.02 ? `blur(${lift * 18}px)` : undefined,
        }}
      />
      <Img src={staticFile(`baked/${img}.png`)} style={{position: 'absolute', inset: 0, width: w, height: h}} />
      {children}
    </div>
  );
};

export const SlipPrint: React.FC<{
  label: React.ReactNode;
  price: string;
  priceColor?: string;
  big?: boolean;
}> = ({label, price, priceColor = C.ink, big}) => (
  <div style={{position: 'absolute', inset: 0, padding: big ? '24px 40px 0 44px' : '20px 38px 0 44px', fontFamily: F.body, color: C.ink, mixBlendMode: 'multiply'}}>
    <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 23, fontWeight: 700, letterSpacing: '0.09em', color: C.inkSoft, paddingBottom: 9, borderBottom: '2px dotted rgba(106,74,60,.42)'}}>
      <span>ROYAL HERITAGE BANQUET</span>
      <span>14 FEB</span>
    </div>
    <div style={{fontSize: 33, fontWeight: 600, marginTop: big ? 12 : 9, lineHeight: 1.1, display: 'flex', alignItems: 'center', gap: 10}}>{label}</div>
    <div style={{fontSize: big ? 86 : 74, fontWeight: 800, letterSpacing: '-0.025em', lineHeight: 1, marginTop: big ? 4 : 2, color: priceColor, fontVariantNumeric: 'tabular-nums'}}>{price}</div>
  </div>
);

/** Rubber stamp: wind-up, slam, squash, bleeding ink. */
export const Stamp: React.FC<{text: string; at: number; x: number; y: number; rot: number; size?: number}> = ({text, at, x, y, rot, size = 45}) => {
  const f = useCurrentFrame();
  const start = at - 4;
  if (f < start) return null;
  const inAir = f < at;
  const s = inAir ? tw(f, [start, at], [2.4, 0.95], E.drop) : 0.95 + 0.05 * spr(f, at, SPR.stamp);
  const op = inAir ? tw(f, [start, at], [0.25, 0.9]) : 1;
  const wet = tw(f, [at, at + 22], [1, 0], E.soft);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `rotate(${rot + (inAir ? (1 - tw(f, [start, at], [0, 1])) * -6 : 0)}deg) scale(${s})`, opacity: op, mixBlendMode: 'multiply', filter: inAir ? 'blur(2px)' : 'url(#ink-rough)'}}>
      <div
        style={{
          fontFamily: F.body,
          fontWeight: 900,
          fontSize: size,
          letterSpacing: '0.035em',
          lineHeight: 1,
          whiteSpace: 'nowrap',
          color: C.stamp,
          padding: '15px 20px 16px',
          border: `5px solid ${C.stamp}`,
          borderRadius: 10,
          boxShadow: `inset 0 0 0 4px rgba(0,0,0,0), inset 0 0 0 6px ${C.stamp}`,
          WebkitMaskImage: `url(${staticFile('baked/ink.png')})`,
          maskImage: `url(${staticFile('baked/ink.png')})`,
          WebkitMaskSize: '620px 245px',
          maskSize: '620px 245px',
          maskPosition: `${-x % 160}px ${-at % 90}px`,
          WebkitMaskPosition: `${-x % 160}px ${-at % 90}px`,
          filter: `brightness(${1 - wet * 0.22}) saturate(${1 + wet * 0.3})`,
        }}
      >
        {text}
      </div>
    </div>
  );
};

/** feTurbulence edge break-up shared by all stamps; mounted once per scene. */
export const InkFilter: React.FC = () => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    <filter id="ink-rough" x="-5%" y="-10%" width="110%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves={3} seed={4} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale={5} xChannelSelector="R" yChannelSelector="G" />
    </filter>
  </svg>
);
