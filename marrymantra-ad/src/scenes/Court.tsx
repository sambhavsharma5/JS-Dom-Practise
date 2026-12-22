import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import {random} from 'remotion';
import {S5} from '../TIMING';
import {tw} from '../lib/motion';
import {E} from '../theme';

/**
 * The mandap plate. Drawn once inside the invite's aperture (S4) and then full
 * frame (S5) from the same clock, so the hand-over is pixel-identical.
 */
export const Court: React.FC = () => {
  const f = useCurrentFrame();
  const rack = tw(f, S5.rack, [0, 1], E.soft);
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#6b4a2e'}}>
      <AbsoluteFill style={{filter: rack > 0.03 ? `blur(${rack * 2.4}px)` : undefined, transform: `scale(${1.012 + rack * 0.012})`}}>
        <Sequence from={S5.plateStart} layout="none">
          <OffthreadVideo src={staticFile('plates/courtyard.mp4')} muted />
        </Sequence>
      </AbsoluteFill>
      {/* dusk grade: wine sky for the copy, mandap left glowing, wine floor for the button */}
      <AbsoluteFill style={{mixBlendMode: 'multiply', opacity: rack, background: 'linear-gradient(180deg,#4a0a1c 0%,#5c1021 22%,#7d2a2c 29%,#f3c896 36%,#fff0d2 44%,#ffe6c0 54%,#b9684a 61%,#5a1420 70%,#3a0816 100%)'}} />
      <AbsoluteFill style={{mixBlendMode: 'screen', opacity: rack * (0.85 + 0.1 * noise2D('lamp', f / 9, 0)), background: 'radial-gradient(330px 300px at 500px 905px,rgba(255,176,84,.5),rgba(255,140,60,0) 100%)'}} />
    </AbsoluteFill>
  );
};

export const Motes: React.FC<{from: number; n?: number}> = ({from, n = 30}) => {
  const f = useCurrentFrame();
  const o = tw(f, [from, from + 22], [0, 1]);
  return (
    <AbsoluteFill style={{mixBlendMode: 'screen', opacity: o}}>
      {Array.from({length: n}, (_, i) => {
        const d = 0.3 + random(`md${i}`) * 0.7; // depth
        const s = 8 + d * d * 34;
        const x = random(`mx${i}`) * 1180 - 50 + noise2D(`nx${i}`, f / 60, i) * 60 * d;
        const y = 1700 - ((random(`my${i}`) * 1700 + (f - from) * (0.5 + d * 1.3)) % 1700) + noise2D(`ny${i}`, f / 50, i) * 30;
        const tw2 = 0.45 + 0.55 * Math.abs(Math.sin(f / (9 + (i % 7) * 3) + i));
        return <Img key={i} src={staticFile('baked/mote.png')} style={{position: 'absolute', left: x, top: y, width: s, height: s, opacity: tw2 * (0.35 + d * 0.5)}} />;
      })}
    </AbsoluteFill>
  );
};
