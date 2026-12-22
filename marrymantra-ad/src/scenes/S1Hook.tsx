import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {S1, SAFE_CX} from '../TIMING';
import {breath, tw} from '../lib/motion';
import {C, E, F} from '../theme';
import {Blur} from '../components/Blur';
import {Foil, MaskLine, typeShadow} from '../components/Type';
import {Petal, PetalSpec} from '../components/Petals';

// near plane: big, quick, out of focus
const NEAR: PetalSpec[] = [
  {k: 0, x: 150, y: 1610, vx: -70, vy: 230, size: 560, speed: 0.75, sway: 36, blur: 'x'},
  {k: 1, x: 1150, y: 200, vx: 14, vy: 330, size: 460, speed: 0.9, sway: 26, blur: 'x'},
  {k: 2, x: -110, y: -330, vx: -4, vy: 300, size: 420, speed: 1.0, sway: 26, blur: 'x'},
  {k: 0, x: 1120, y: -760, vx: 6, vy: 400, size: 390, speed: 0.85, sway: 24, blur: 'm'},
];
// subject plane: sharp, kept to the edges so faces and copy stay clear
const MID: PetalSpec[] = [
  {k: 1, x: 96, y: 300, vx: 6, vy: 205, size: 82, speed: 1.5, sway: 30},
  {k: 2, x: 985, y: 90, vx: -8, vy: 240, size: 74, speed: 1.8, sway: 26},
  {k: 0, x: 60, y: -180, vx: 16, vy: 255, size: 66, speed: 1.7, sway: 34},
  {k: 1, x: 1010, y: 760, vx: -4, vy: 190, size: 88, speed: 1.35, sway: 24},
  {k: 0, x: 250, y: -420, vx: -12, vy: 270, size: 60, speed: 1.9, sway: 30},
  {k: 2, x: 900, y: -360, vx: 14, vy: 235, size: 64, speed: 1.6, sway: 32},
];

const R = 150; // radius of the price drum
const PRICE_H = 250;

const PriceFace: React.FC<{text: string; a: number; sheen?: number}> = ({text, a, sheen}) => {
  const c = Math.cos((a * Math.PI) / 180);
  if (c <= 0.02) return null;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `translateZ(${-R}px) rotateX(${a}deg) translateZ(${R}px)`,
        opacity: Math.min(1, c * 1.7),
        filter: `brightness(${0.45 + 0.55 * c})`,
        fontFamily: F.display,
        fontWeight: 800,
        fontVariantNumeric: 'lining-nums',
        fontSize: 170,
        letterSpacing: '-0.02em',
        lineHeight: 1,
        whiteSpace: 'nowrap',
      }}
    >
      <Foil text={text} sheen={sheen} />
    </div>
  );
};

const over = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2; // back-out, small overshoot

const PriceRoll: React.FC = () => {
  const f = useCurrentFrame();
  const inA = tw(f, [S1.priceA, S1.priceA + 11], [-100, 0], over);
  const wind = tw(f, [S1.roll - 4, S1.roll], [0, -7], E.soft); // anticipation dip
  const out = tw(f, [S1.roll, S1.priceBLand], [0, 107], over);
  const a = f < S1.roll - 4 ? inA : wind + out;
  const pulse = 1 + 0.028 * Math.exp(-(((f - S1.priceAPulse - 5) / 5) ** 2));
  return (
    <div
      style={{
        position: 'absolute',
        left: SAFE_CX - 470,
        width: 940,
        top: 1108,
        height: PRICE_H,
        perspective: 1100,
        transform: `scale(${pulse})`,
        WebkitMaskImage: 'linear-gradient(180deg,transparent 0,#000 13%,#000 86%,transparent 100%)',
        maskImage: 'linear-gradient(180deg,transparent 0,#000 13%,#000 86%,transparent 100%)',
      }}
    >
      <div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d'}}>
        <PriceFace text="₹9.5 lakh?" a={a} sheen={tw(f, S1.sheenA, [0, 1], E.soft)} />
        <PriceFace text="Ya ₹8 lakh?" a={a - 100} sheen={tw(f, S1.sheenB, [0, 1], E.soft)} />
      </div>
    </div>
  );
};

export const S1Hook: React.FC = () => {
  const f = useCurrentFrame();
  const cam = breath(f, 's1', 1);
  const rack = tw(f, S1.rackFocus, [9, 0], E.soft); // focus travels petals -> couple
  const nearFocus = tw(f, [0, 10], [1, 0], E.soft);
  const push = tw(f, [S1.wipe[0], S1.to], [1, 1.07], (t) => t * t);
  return (
    <AbsoluteFill style={{background: '#2b1712'}}>
      <AbsoluteFill style={{transform: `translate(${cam.x}px,${cam.y}px) rotate(${cam.r}deg) scale(${1.018 * push})`}}>
        <AbsoluteFill style={{filter: rack > 0.15 ? `blur(${rack}px)` : undefined, transform: `scale(${1 + rack * 0.004})`}}>
          <OffthreadVideo src={staticFile('plates/couple.mp4')} muted />
        </AbsoluteFill>
        {/* sun from upper right wrapping the pair */}
        <AbsoluteFill style={{background: `radial-gradient(60% 36% at ${64 + Math.sin(f / 40) * 3}% 3%,rgba(255,206,130,.55),rgba(255,180,90,0) 100%)`, mixBlendMode: 'screen'}} />
        {MID.map((p, i) => (
          <Petal key={i} id={`mid${i}`} {...p} />
        ))}
      </AbsoluteFill>
      {/* copy scrim: wine, not black */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg,rgba(43,6,16,0) 44%,rgba(43,6,16,.50) 57%,rgba(38,5,14,.72) 72%,rgba(26,3,10,.86) 100%)'}} />
      <AbsoluteFill style={{filter: typeShadow}}>
        <MaskLine
          text="Same wedding venue."
          at={S1.line1}
          stagger={2}
          style={{position: 'absolute', top: 1022, left: SAFE_CX - 470, width: 940, textAlign: 'center', fontFamily: F.display, fontStyle: 'italic', fontWeight: 600, fontSize: 76, lineHeight: 1.1, color: C.ivory}}
        />
        <Blur windows={[[S1.priceA, S1.priceA + 8], [S1.roll, S1.priceBLand]]}>
          <PriceRoll />
        </Blur>
      </AbsoluteFill>
      {NEAR.map((p, i) => (
        <Petal key={i} id={`near${i}`} {...p} focus={i < 2 ? nearFocus : 0} opacity={0.94} />
      ))}
    </AbsoluteFill>
  );
};
