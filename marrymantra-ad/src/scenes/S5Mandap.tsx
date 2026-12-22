import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {S5, SAFE_CX} from '../TIMING';
import {breath, spr, tw} from '../lib/motion';
import {C, E, F, GOLD_TEXT, SPR} from '../theme';
import {Foil, MaskLine, typeShadow} from '../components/Type';
import {Petal} from '../components/Petals';
import {Court, Motes} from './Court';

export const S5Plate: React.FC = () => {
  const f = useCurrentFrame();
  const cam = breath(f, 's5', tw(f, [S5.from, S5.from + 24], [0, 1]));
  return (
    <AbsoluteFill style={{transform: `translate(${cam.x}px,${cam.y}px) rotate(${cam.r}deg) scale(${tw(f, [S5.from, S5.from + 24, S5.to], [1, 1.008, 1.05])})`, transformOrigin: '46% 47%'}}>
      <Court />
    </AbsoluteFill>
  );
};

const WA: React.FC<{s: number}> = ({s}) => (
  <svg width={s} height={s} viewBox="0 0 32 32" fill="#fff" style={{flex: 'none', filter: 'drop-shadow(0 2px 3px rgba(0,30,15,.5))'}}>
    <path d="M16.040 3C8.900 3 3.080 8.800 3.080 15.920c0 2.280.600 4.500 1.740 6.460L3 29l6.800-1.780a13 13 0 0 0 6.230 1.580C23.170 28.800 29 23 29 15.880 29 12.440 27.650 9.200 25.210 6.770A12.900 12.900 0 0 0 16.040 3zm0 23.620c-1.940 0-3.840-.520-5.500-1.500l-.400-.230-4.040 1.050 1.080-3.920-.260-.400a10.700 10.700 0 0 1-1.650-5.700c0-5.920 4.840-10.740 10.780-10.740 2.880 0 5.580 1.120 7.620 3.150a10.660 10.660 0 0 1 3.150 7.600c0 5.920-4.840 10.690-10.780 10.690zm5.910-8.020c-.320-.160-1.920-.940-2.210-1.050-.300-.110-.520-.160-.730.160-.220.320-.840 1.050-1.030 1.270-.190.210-.380.240-.700.080-.320-.160-1.370-.500-2.600-1.600a9.700 9.700 0 0 1-1.800-2.230c-.200-.320-.020-.500.140-.660.140-.140.320-.380.490-.560.160-.190.210-.320.320-.540.110-.210.050-.400-.030-.560-.080-.160-.730-1.750-1-2.400-.260-.630-.530-.540-.730-.550h-.620c-.210 0-.560.080-.860.400-.300.320-1.130 1.100-1.130 2.690s1.160 3.120 1.320 3.330c.160.220 2.280 3.470 5.530 4.870.770.330 1.370.530 1.840.680.780.250 1.480.210 2.040.130.620-.090 1.920-.780 2.190-1.540.270-.750.270-1.400.190-1.540-.080-.130-.300-.210-.620-.380z" />
  </svg>
);

const Cta: React.FC = () => {
  const f = useCurrentFrame();
  if (f < S5.cta) return null;
  const p = spr(f, S5.cta, SPR.heavyCard);
  const press = Math.exp(-(((f - S5.tap) / 2.4) ** 2));
  const after = f > S5.tap ? Math.exp(-(f - S5.tap) / 4) * Math.sin((f - S5.tap) * 0.9) : 0;
  const s = (0.72 + 0.28 * p) * (1 - press * 0.055 + after * 0.02);
  const sweep = tw(f, S5.sweep, [-25, 125], E.soft);
  const sweep2 = tw(f, [S5.pulse2 - 4, S5.to], [-25, 125], E.soft);
  const W = 780;
  const H = 142;
  const ring = (at: number, i: number) => {
    const q = tw(f, [at, at + 20], [0, 1], E.settle);
    return q > 0 && q < 1 ? <div key={i} style={{position: 'absolute', inset: -q * 44, borderRadius: 140, border: `${5 * (1 - q) + 1}px solid rgba(120,255,190,${0.75 * (1 - q)})`}} /> : null;
  };
  const touch = tw(f, [S5.tap - 6, S5.tap - 1, S5.tap + 3, S5.tap + 12], [0, 1, 1, 0]);
  const tr = tw(f, [S5.tap, S5.tap + 14], [0, 1], E.settle);
  return (
    <div style={{position: 'absolute', left: SAFE_CX - W / 2, top: 1204, width: W, height: H, transform: `translateY(${(1 - p) * 90}px) scale(${s})`, opacity: Math.min(1, p * 2)}}>
      <div style={{position: 'absolute', inset: '26px 24px -20px', borderRadius: 90, background: 'rgba(8,2,4,.7)', filter: 'blur(22px)', transform: `scaleY(${1 - press * 0.2})`}} />
      <div style={{position: 'absolute', inset: -18, borderRadius: 100, background: 'rgba(38,214,124,.55)', filter: 'blur(34px)', opacity: 0.5 + 0.16 * Math.sin(f / 7) + press * 0.5}} />
      {ring(S5.tap, 0)}
      {ring(S5.pulse2, 1)}
      {/* champagne rim, then emerald glass */}
      <div style={{position: 'absolute', inset: 0, borderRadius: 71, background: 'linear-gradient(174deg,#fff3cf,#c99b4c 30%,#8f6325 56%,#e8c785 78%,#fff0c4)'}} />
      <div style={{position: 'absolute', inset: 2, borderRadius: 69, overflow: 'hidden', background: 'radial-gradient(90% 150% at 50% -30%,#38d08a 0%,#149258 34%,#0a6a3f 64%,#064a2b 100%)', boxShadow: 'inset 0 3px 3px rgba(255,255,255,.35),inset 0 -16px 26px rgba(0,30,16,.5),inset 0 -2px 2px rgba(150,255,206,.35)'}}>
        <div style={{position: 'absolute', left: 26, right: 26, top: 7, height: 50, borderRadius: 50, background: 'linear-gradient(180deg,rgba(255,255,255,.42),rgba(255,255,255,.03))'}} />
        {[sweep, sweep2].map((v, i) => (
          <div key={i} style={{position: 'absolute', top: -20, bottom: -20, width: 130, left: `${v}%`, transform: 'skewX(-24deg)', background: 'linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.62),rgba(255,255,255,0))'}} />
        ))}
        <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, fontFamily: F.body, fontWeight: 800, fontSize: 60, letterSpacing: '-0.015em', color: '#fff', textShadow: '0 2px 4px rgba(0,36,18,.6)'}}>
          <WA s={72} />
          Chat on WhatsApp
        </div>
        {tr > 0 && tr < 1 ? <div style={{position: 'absolute', left: W * 0.72 - tr * 330, top: H / 2 - tr * 330, width: tr * 660, height: tr * 660, borderRadius: 400, background: `rgba(255,255,255,${0.4 * (1 - tr)})`}} /> : null}
      </div>
      {touch > 0 ? <div style={{position: 'absolute', left: W * 0.72 - 40, top: H / 2 - 40, width: 80, height: 80, borderRadius: 40, opacity: touch, transform: `scale(${1.5 - 0.5 * touch - press * 0.18})`, background: 'radial-gradient(circle,rgba(255,255,255,.72),rgba(255,255,255,.34) 62%,rgba(255,255,255,.85) 66%,rgba(255,255,255,0) 72%)', boxShadow: '0 5px 16px rgba(0,30,16,.45)'}} /> : null}
    </div>
  );
};

const Strand: React.FC<{img: string; x: number; y: number; h: number; flip?: boolean; seed: number}> = ({img, x, y, h, flip, seed}) => {
  const f = useCurrentFrame();
  const inn = tw(f, [S5.rack[0], S5.rack[1] + 14], [1, 0], E.settle);
  const a = Math.sin(f / 26 + seed) * 1.7 + Math.sin(f / 11 + seed * 2) * 0.35;
  return <Img src={staticFile(`baked/${img}.png`)} style={{position: 'absolute', left: x + (flip ? 1 : -1) * inn * 300, top: y - tw(f, [S5.from, S5.to], [0, 46]), height: h, transformOrigin: '50% 0', transform: `rotate(${a}deg)`, filter: 'brightness(.78)'}} />;
};

export const S5Copy: React.FC = () => {
  const f = useCurrentFrame();
  if (f < S5.rack[0]) return null;
  const cam = breath(f, 's5t', 0.6);
  const logo = spr(f, S5.logo, SPR.type);
  const lift = tw(f, [S5.from, S5.to], [0, 1]);
  const pr = spr(f, S5.price, SPR.type);
  const box: React.CSSProperties = {position: 'absolute', left: SAFE_CX - 450, width: 900, textAlign: 'center', fontFamily: F.display, lineHeight: 1.12};
  return (
    <AbsoluteFill>
      <Motes from={S5.rack[0]} />
      <Strand img="strand0" x={-120} y={-150} h={1180} seed={0} />
      <Strand img="strand1" x={925} y={-190} h={820} seed={2} flip />
      <AbsoluteFill style={{transform: `translate(${cam.x}px,${cam.y}px) scale(${1 + lift * 0.012})`, transformOrigin: '46% 40%'}}>
        <AbsoluteFill style={{filter: typeShadow}}>
          <div style={{...box, top: 262, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, opacity: Math.min(1, logo * 1.6), transform: `translateY(${(1 - logo) * 26}px)`, fontWeight: 700, fontSize: 66}}>
            <Img src={staticFile('baked/mark.png')} style={{width: 104, height: 104}} />
            <Foil text="MarryMantra" sheen={tw(f, [S5.logo + 8, S5.logo + 34], [0, 1], E.soft)} />
          </div>
          <MaskLine text="Venue book karne se pehle," at={S5.line1} stagger={3} style={{...box, top: 408, fontWeight: 600, fontSize: 66, color: C.ivory, letterSpacing: '-0.01em'}} />
          <MaskLine text="MarryMantra se baat karo." at={S5.line2} stagger={3} gold sheen={[S5.line2 + 12, S5.line2 + 34]} style={{...box, top: 496, fontWeight: 700, fontStyle: 'italic', fontSize: 71, letterSpacing: '-0.015em'}} />
        </AbsoluteFill>
        <Cta />
        {f >= S5.price ? (
          <div style={{position: 'absolute', left: SAFE_CX - 450, width: 900, top: 1386, textAlign: 'center', fontFamily: F.body, fontSize: 45, fontWeight: 700, color: C.ivory, whiteSpace: 'nowrap', opacity: Math.min(1, pr * 1.5), transform: `translateY(${(1 - pr) * 30}px)`, filter: typeShadow, lineHeight: 1.2, fontVariantNumeric: 'tabular-nums'}}>
            <span style={{backgroundImage: GOLD_TEXT, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', fontWeight: 800}}>Best Price Pakka</span> · +91 93585 77721
          </div>
        ) : null}
      </AbsoluteFill>
      <Petal id="c1" k={1} x={1010} y={640} vx={-26} vy={120} size={66} speed={1.2} sway={26} t0={S5.from} />
      <Petal id="c2" k={0} x={34} y={940} vx={-5} vy={110} size={58} speed={1.4} sway={22} t0={S5.from} />
      <Petal id="c3" k={2} x={90} y={1560} vx={46} vy={95} size={330} speed={0.7} sway={36} blur="x" t0={S5.from} opacity={0.8 * tw(f, [S5.from, S5.from + 16], [0, 1])} />
    </AbsoluteFill>
  );
};
