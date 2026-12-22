import React from 'react';
import {interpolateColors, useCurrentFrame} from 'remotion';
import {S2} from '../TIMING';
import {spr, tw} from '../lib/motion';
import {C, E, F, SPR} from '../theme';
import {AxisBlur} from './Blur';

const CW = 74; // drum width
const CH = 118; // digit pitch on the drum
const R = CH / 2 / Math.tan(Math.PI / 10); // ten faces

// drum order: 9 , 5 0 , 0 0 0
const STATES = [
  [9, 5, 0, 0, 0, 0],
  [8, 7, 5, 0, 0, 0],
  [8, 0, 0, 0, 0, 0],
] as const;

/** Position (in digits, falling) of drum i at frame f, with free spin and a sprung stop. */
const drumPos = (f: number, i: number) => {
  const step = (a: number, b: number, at: number, len: number) => {
    const spins = i >= 3 ? 2 : i >= 1 ? 1 : 0;
    const dist = ((a - b + 10) % 10) + spins * 10;
    if (dist === 0) return 0;
    const start = at + i * 0.5;
    const stop = at + len - (5 - i) * 1.1;
    const p = tw(f, [start, stop], [0, 1], (t) => 1 - (1 - t) ** 2.2);
    const settle = f > stop ? (1 - spr(f, stop, SPR.drum)) * -0.16 : 0;
    return dist * p + settle * Math.min(1, dist);
  };
  return STATES[0][i] - step(STATES[0][i], STATES[1][i], S2.roll1, S2.roll1Len) - step(STATES[1][i], STATES[2][i], S2.roll2, S2.roll2Len);
};

const Drum: React.FC<{i: number; color: string}> = ({i, color}) => {
  const f = useCurrentFrame();
  const pos = drumPos(f, i);
  const vel = Math.abs(drumPos(f + 0.5, i) - drumPos(f - 0.5, i));
  return (
    <div style={{position: 'relative', width: CW, height: CH + 14, borderRadius: 7, overflow: 'hidden', background: '#e9ddc6', boxShadow: '0 0 0 2px #140707'}}>
      <AxisBlur id={`drum${i}`} y={Math.min(13, vel * 15)} style={{position: 'absolute', inset: 0}}>
        <div style={{position: 'absolute', inset: 0, perspective: 620}}>
          <div style={{position: 'absolute', left: 0, top: (CH + 14) / 2, width: CW, height: 0, transformStyle: 'preserve-3d', transform: `translateZ(${-R}px)`}}>
            {Array.from({length: 10}, (_, d) => {
              // shortest signed distance of this face from the window centre
              let a = ((((d - pos) % 10) + 15) % 10) - 5;
              if (Math.abs(a) > 1.6) return null;
              a *= 36;
              return (
                <div
                  key={d}
                  style={{
                    position: 'absolute',
                    top: -CH / 2,
                    width: CW,
                    height: CH,
                    transform: `rotateX(${a}deg) translateZ(${R}px)`,
                    background: 'linear-gradient(180deg,#d8c9ab,#fbf4e4 22%,#fdf8ec 70%,#dccdb0)',
                    fontFamily: F.body,
                    fontWeight: 800,
                    fontSize: 94,
                    lineHeight: `${CH}px`,
                    textAlign: 'center',
                    color,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {d}
                </div>
              );
            })}
          </div>
        </div>
      </AxisBlur>
      {/* cylinder falloff + slot shadow */}
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,rgba(25,6,4,.78) 0%,rgba(25,6,4,.18) 24%,rgba(255,255,255,.14) 44%,rgba(25,6,4,.08) 70%,rgba(25,6,4,.66) 100%)'}} />
    </div>
  );
};

const Comma: React.FC<{color: string}> = ({color}) => (
  <div style={{width: 15, fontFamily: F.body, fontWeight: 800, fontSize: 58, lineHeight: '1', alignSelf: 'flex-end', color, marginBottom: 6, textAlign: 'center'}}>,</div>
);

export const Odometer: React.FC<{x: number; y: number; w: number}> = ({x, y, w}) => {
  const f = useCurrentFrame();
  const lock = tw(f, [S2.lock - 2, S2.lock + 4], [0, 1], E.settle);
  const flare = f >= S2.lock ? Math.exp(-(f - S2.lock) / 7) : 0;
  const rolling = tw(f, [S2.roll2, S2.roll2 + 4, S2.lock - 1, S2.lock + 3], [0, 1, 1, 0]);
  const color = interpolateColors(lock, [0, 1], [C.crimson, '#0A6B3E']);
  const kick = f >= S2.lock ? Math.exp(-(f - S2.lock) / 2.6) * Math.cos((f - S2.lock) * 1.3) : 0;
  const glare = tw(f, [S2.lock, S2.lock + 14], [-30, 130], E.soft);
  const comma = interpolateColors(lock, [0, 1], ['#E9C77C', '#8FF0BE']);
  const H = 196;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: H, transform: `translateY(${kick * 3}px) scale(${1 + kick * 0.018})`}}>
      {/* contact + cast shadow */}
      <div style={{position: 'absolute', inset: '10px 2px -6px 2px', borderRadius: 30, boxShadow: '0 5px 8px rgba(8,0,4,.75),0 24px 34px rgba(8,0,4,.6),0 60px 80px rgba(8,0,4,.45)'}} />
      {/* gold -> emerald glow */}
      <div style={{position: 'absolute', inset: -26, borderRadius: 54, background: 'radial-gradient(60% 70% at 62% 50%,rgba(255,196,92,.75),rgba(255,170,60,0) 100%)', opacity: rolling * 0.5, filter: 'blur(20px)', mixBlendMode: 'screen'}} />
      <div style={{position: 'absolute', inset: -40, borderRadius: 60, background: 'radial-gradient(60% 70% at 62% 50%,rgba(57,229,140,.95),rgba(57,229,140,0) 100%)', opacity: lock * 0.3 + flare * 0.6, filter: 'blur(24px)', mixBlendMode: 'screen'}} />
      {/* brass bezel */}
      <div style={{position: 'absolute', inset: 0, borderRadius: 28, background: 'linear-gradient(172deg,#fbe6ae 0%,#c8963f 16%,#7b4f17 42%,#d9ae58 63%,#8a5a1c 84%,#f0cf85 100%)'}} />
      <div style={{position: 'absolute', inset: 5, borderRadius: 24, background: 'linear-gradient(180deg,#7a4d18,#e2b964)'}} />
      {/* lacquer body */}
      <div style={{position: 'absolute', inset: 9, borderRadius: 21, overflow: 'hidden', background: 'radial-gradient(120% 160% at 20% 0%,#4a141a 0%,#270a0d 46%,#150506 100%)', boxShadow: 'inset 0 6px 16px rgba(0,0,0,.75),inset 0 -2px 0 rgba(255,214,140,.12)'}}>
        <div style={{position: 'absolute', left: 30, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', fontFamily: F.body, fontWeight: 800, fontSize: 27, letterSpacing: '0.07em', lineHeight: 1.28, color: '#F0D397'}}>
          <span>AAPKA</span>
          <span>VENUE</span>
          <span>BILL</span>
        </div>
        <div style={{position: 'absolute', right: 24, top: 0, bottom: 0, display: 'flex', alignItems: 'center', gap: 6}}>
          <div style={{fontFamily: F.body, fontWeight: 800, fontSize: 82, color: comma, marginRight: 6, lineHeight: 1}}>₹</div>
          <Drum i={0} color={color} />
          <Comma color={comma} />
          <Drum i={1} color={color} />
          <Drum i={2} color={color} />
          <Comma color={comma} />
          <Drum i={3} color={color} />
          <Drum i={4} color={color} />
          <Drum i={5} color={color} />
        </div>
        {/* cover glass */}
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,rgba(255,255,255,.20) 0%,rgba(255,255,255,.05) 34%,rgba(255,255,255,0) 36%)'}} />
        <div style={{position: 'absolute', top: -40, bottom: -40, left: `${glare}%`, width: 120, transform: 'skewX(-24deg)', background: 'linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.55),rgba(255,255,255,0))'}} />
      </div>
    </div>
  );
};
