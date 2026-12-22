import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import {S2, SAFE_CX} from '../TIMING';
import {breath, shake, spr, tw} from '../lib/motion';
import {C, E, F, SPR} from '../theme';
import {AxisBlur, Blur} from '../components/Blur';
import {MaskLine, typeShadow} from '../components/Type';
import {InkFilter, Slip, SlipPrint, Stamp} from '../components/Paper';
import {Burst} from '../components/Burst';
import {Odometer} from '../components/Odometer';
import {Petal} from '../components/Petals';

const W = 840;
const X = SAFE_CX - W / 2;
const HITS = [
  {at: S2.slip1.land, amp: 2.5},
  {at: S2.slip2.land, amp: 2.5},
  {at: S2.stamp1, amp: 13},
  {at: S2.stamp2, amp: 13},
  {at: S2.slip3.land, amp: 17},
  {at: S2.lock, amp: 5},
] as const;

export const Velvet: React.FC<{x: number; y: number; spot: number}> = ({x, y, spot}) => {
  const size: React.CSSProperties = {position: 'absolute', left: -54, top: -96, width: 1188, height: 2112};
  const mask = `radial-gradient(${620 * spot}px ${760 * spot}px at ${x}px ${y}px,#000 0%,rgba(0,0,0,.62) 45%,transparent 100%)`;
  return (
    <>
      <Img src={staticFile('baked/velvet.jpg')} style={size} />
      <Img src={staticFile('baked/velvet_lit.jpg')} style={{...size, WebkitMaskImage: mask, maskImage: mask}} />
      <AbsoluteFill style={{background: `radial-gradient(520px 640px at ${x - 54}px ${y - 96}px,rgba(255,168,92,.17),rgba(255,140,70,0) 100%)`, mixBlendMode: 'screen'}} />
    </>
  );
};

/** Petal lying on the velvet, with its own contact shadow. */
const Rest: React.FC<{k: number; x: number; y: number; s: number; r: number}> = ({k, x, y, s, r}) => (
  <Img src={staticFile(`baked/petal${k}.png`)} style={{position: 'absolute', left: x, top: y, width: s, height: s, transform: `rotate(${r}deg)`, filter: 'brightness(.8) drop-shadow(0 0 2px rgba(8,0,4,.7)) drop-shadow(0 6px 7px rgba(8,0,4,.65))'}} />
);

/** Fills the gaps between the shutter samples so a fast slide smears instead of strobing. */
const slideStep = (f: number, m: {in: number; land: number}) => {
  const x = (g: number) => tw(g, [m.in, m.land + 3], [1120, 0], E.settle);
  return (Math.max(Math.abs(x(f) - x(f - 1)), Math.abs(x(f + 1) - x(f))) / 2 / 8) * 0.75;
};

const SavedTag: React.FC = () => {
  const f = useCurrentFrame();
  if (f < S2.savedTag) return null;
  const p = spr(f, S2.savedTag, SPR.bubble);
  const sh = tw(f, [S2.lock, S2.lock + 12], [-40, 140], E.soft);
  return (
    <div style={{position: 'absolute', right: 26, top: 112, transform: `rotate(${-5 + (1 - p) * 14}deg) scale(${0.4 + 0.6 * p})`, transformOrigin: '92% 50%', opacity: Math.min(1, p * 2.4)}}>
      <div style={{position: 'relative', overflow: 'hidden', borderRadius: 14, padding: '15px 24px 16px', fontFamily: F.body, fontWeight: 800, fontSize: 36, letterSpacing: '0.005em', lineHeight: 1, color: '#FDF7E3', background: 'linear-gradient(168deg,#1d9a62,#0b6a40 48%,#064a2b)', boxShadow: '0 0 0 2px #e7c274,0 3px 5px rgba(20,6,6,.45),0 14px 22px rgba(20,6,6,.42)'}}>
        ₹1,50,000 SAVED
        <div style={{position: 'absolute', top: -10, bottom: -10, width: 70, left: `${sh}%`, transform: 'skewX(-22deg)', background: 'linear-gradient(90deg,transparent,rgba(255,255,255,.6),transparent)'}} />
      </div>
    </div>
  );
};

export const S2Velvet: React.FC = () => {
  const f = useCurrentFrame();
  const cam = breath(f, 's2', 1);
  const sk = shake(f, HITS);
  const drift = tw(f, [S2.from, S2.to], [0, 1], E.soft);
  const wy = tw(f, [S2.whip[0], S2.to], [0, -1250], E.exit);
  const wv = Math.abs(wy - tw(f - 1, [S2.whip[0], S2.to], [0, -1250], E.exit));
  const spotX = 300 + drift * 430 + noise2D('sp', f / 60, 0) * 40;
  const spotY = 620 + Math.sin(drift * Math.PI) * 220 + drift * 260;
  return (
    <AbsoluteFill style={{background: '#16030a', overflow: 'hidden'}}>
      <AxisBlur id="whip2" y={wv * 0.16} style={{position: 'absolute', inset: 0, transform: `translateY(${wy}px)`}}>
        <AbsoluteFill style={{transform: `translate(${cam.x + sk.x}px,${cam.y + sk.y}px) rotate(${cam.r + sk.r}deg) scale(${1.03 + drift * 0.035})`, transformOrigin: '46% 44%'}}>
          <Velvet x={spotX} y={spotY} spot={1} />
          <AbsoluteFill style={{background: 'radial-gradient(90% 60% at 46% 42%,rgba(0,0,0,0) 45%,rgba(14,1,6,.34) 100%)'}} />
          <InkFilter />
          <AbsoluteFill style={{filter: typeShadow}}>
            <div style={{position: 'absolute', top: 300, left: X + 6, width: W, display: 'flex', alignItems: 'baseline', gap: 24, fontFamily: F.display, fontSize: 84, lineHeight: 1.12, letterSpacing: '-0.01em'}}>
              <MaskLine text="Same hall." at={S2.headA} stagger={3} style={{fontWeight: 700, color: C.ivory}} />
              <MaskLine text="Alag rate?" at={S2.headB} stagger={3} gold sheen={[S2.headB + 10, S2.headB + 30]} style={{fontWeight: 700, fontStyle: 'italic'}} />
            </div>
          </AbsoluteFill>
          <Odometer x={X} y={1240} w={W} />
          <Blur windows={[[S2.slip1.in, S2.slip1.land]]}>
            <AxisBlur id="sl1" x={slideStep(f, S2.slip1)} style={{position: 'absolute', inset: 0}}>
            <Slip img="slip1" x={X} y={474} w={W} h={196} tilt={-1.4} move={S2.slip1} from={{x: 1120, y: 90, r: 9}} hits={[S2.stamp1]}>
              <SlipPrint label="Direct Walk-In" price="₹9,50,000" />
              <Stamp text="+₹1.5L EXTRA" at={S2.stamp1} x={436} y={82} rot={-7} />
            </Slip>
            </AxisBlur>
          </Blur>
          <Blur windows={[[S2.slip2.in, S2.slip2.land]]}>
            <AxisBlur id="sl2" x={slideStep(f, S2.slip2)} style={{position: 'absolute', inset: 0}}>
            <Slip img="slip2" x={X} y={712} w={W} h={196} tilt={0.8} move={S2.slip2} from={{x: -1120, y: 70, r: -9}} hits={[S2.stamp2]}>
              <SlipPrint label="Local Broker" price="₹8,75,000" />
              <Stamp text="BROKER CUT" at={S2.stamp2} x={462} y={84} rot={5} />
            </Slip>
            </AxisBlur>
          </Blur>
          <Blur windows={[[S2.slip3.in, S2.slip3.land]]}>
            <Slip img="slip3" x={X - 12} y={950} w={864} h={220} tilt={-0.4} move={S2.slip3} from="lens">
              <SlipPrint
                big
                priceColor={C.emerald}
                price="₹8,00,000"
                label={
                  <>
                    <Img src={staticFile('baked/mark.png')} style={{width: 40, height: 40, filter: 'brightness(.72) saturate(1.2)'}} />
                    MarryMantra Direct
                  </>
                }
              />
              <SavedTag />
            </Slip>
          </Blur>
          <Burst at={S2.stamp1} x={X + 640} y={596} seed="b1" colors={['#7d0f16', '#b3161f', '#4a0a0e']} />
          <Burst at={S2.stamp2} x={X + 640} y={833} seed="b2" colors={['#7d0f16', '#b3161f', '#4a0a0e']} />
          <Burst at={S2.slip3.land} x={X + 420} y={1160} seed="b3" n={26} spread={330} size={6} colors={['#f3e6c8', '#d9b469', '#8a5a5f']} />
          <Rest k={0} x={842} y={1560} s={150} r={24} />
          <Rest k={2} x={770} y={1664} s={138} r={148} />
          <Rest k={1} x={330} y={1610} s={146} r={-62} />
          <Rest k={0} x={214} y={1742} s={128} r={204} />
          <Petal id="v1" k={1} x={1040} y={1380} vx={-22} vy={52} size={92} speed={0.7} sway={16} t0={S2.from} />
          <Petal id="v2" k={0} x={60} y={1500} vx={14} vy={40} size={78} speed={0.8} sway={14} t0={S2.from} />
        </AbsoluteFill>
        <Petal id="v3" k={2} x={-60} y={1180} vx={95} vy={210} size={430} speed={0.7} sway={40} blur="x" t0={S2.from} opacity={0.85} />
      </AxisBlur>
    </AbsoluteFill>
  );
};
