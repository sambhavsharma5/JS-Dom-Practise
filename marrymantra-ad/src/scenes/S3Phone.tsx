import React from 'react';
import {AbsoluteFill, Img, interpolateColors, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {S2, S3, SAFE_CX} from '../TIMING';
import {breath, spr, tw} from '../lib/motion';
import {C, E, F, SPR} from '../theme';
import {AxisBlur} from '../components/Blur';
import {MaskLine, typeShadow} from '../components/Type';

const PW = 780;
const PH = 1560;
const BZ = 17; // bezel
const SW = PW - BZ * 2;
const BODY = 24; // extruded layers -> 62px deep, true phone proportions
const MSG = '14 Feb, Royal Heritage banquet ka best rate?';

const Ticks: React.FC<{color: string}> = ({color}) => (
  <svg width={34} height={20} viewBox="0 0 34 20" fill="none" stroke={color} strokeWidth={2.7} strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 11l6 6L21 3" />
    <path d="M14 15.5l1.8 1.5L30 3" />
  </svg>
);

const Doodles: React.FC = () => (
  <svg width="100%" height="100%" style={{position: 'absolute', inset: 0}}>
    <pattern id="wa" width={236} height={236} patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">
      <g fill="none" stroke="#d8cec0" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
        <path d="M30 34c-9-13-27 0-17 13l17 16 17-16c10-13-8-26-17-13z" />
        <path d="M104 26h50v34h-50zM104 27l25 20 25-20" />
        <path d="M206 28a20 20 0 1 1-8 36l-12 4 4-11a20 20 0 0 1 16-29z" />
        <path d="M44 122v32a8 8 0 1 1-6-7M44 122l22-6v32a8 8 0 1 1-6-7" />
        <path d="M130 112l7 15 16 2-12 11 3 16-14-8-15 8 3-16-12-11 17-2z" />
        <path d="M192 128c12-14 32-6 32 8s-20 26-32 30c-4-12-10-26 0-38zM205 140v1" />
        <path d="M22 200h38M26 200c0-18 30-18 30 0M41 182v-8" />
        <circle cx={122} cy={202} r={15} />
        <circle cx={140} cy={202} r={15} />
        <path d="M196 190c14 0 14 20 0 20s-14 20 0 20" />
      </g>
    </pattern>
    <rect width="100%" height="100%" fill="url(#wa)" />
  </svg>
);

const Screen: React.FC = () => {
  const f = useCurrentFrame();
  const typing = f >= S3.typing[0] && f < S3.typing[1];
  const tap = f >= S3.sendTap - 2 && f < S3.sendTap + 9 ? Math.exp(-(((f - S3.sendTap) / 2.2) ** 2)) : 0;
  const ring = tw(f, [S3.sendTap, S3.sendTap + 11], [0, 1], E.settle);
  const sent = f >= S3.bubbleOut;
  const fly = tw(f, [S3.bubbleOut, S3.bubbleLand], [0, 1], E.settle);
  const pop = spr(f, S3.bubbleLand - 5, SPR.bubble);
  const tick = interpolateColors(tw(f, [S3.read, S3.read + 4], [0, 1]), [0, 1], ['#8fa08c', '#34A9E8']);
  const caret = Math.floor(f / 15) % 2 === 0;
  return (
    <div style={{position: 'absolute', inset: BZ, borderRadius: 88, overflow: 'hidden', background: '#EFE6DB', fontFamily: F.ui, color: '#101417'}}>
      <Doodles />
      {/* status + chat header */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 206, background: '#F7F5F2', borderBottom: '1px solid #d9d4cc'}}>
        <div style={{position: 'absolute', left: 62, top: 30, fontSize: 32, fontWeight: 650}}>9:41</div>
        <div style={{position: 'absolute', left: SW / 2 - 104, top: 22, width: 208, height: 58, borderRadius: 30, background: '#050505'}} />
        <svg style={{position: 'absolute', right: 50, top: 34}} width={122} height={30} viewBox="0 0 122 30" fill="#101417">
          <rect x={0} y={17} width={6} height={9} rx={2} />
          <rect x={9} y={12} width={6} height={14} rx={2} />
          <rect x={18} y={7} width={6} height={19} rx={2} />
          <rect x={27} y={2} width={6} height={24} rx={2} />
          <path d="M56 26l-5.5-6.6a8.6 8.6 0 0 1 11 0zM46.6 14.6l-3-3.6a19 19 0 0 1 24.8 0l-3 3.6a14 14 0 0 0-18.8 0z" />
          <rect x={77} y={3.5} width={38} height={21} rx={6.5} fill="none" stroke="#101417" strokeOpacity={0.45} strokeWidth={2} />
          <rect x={80.4} y={7} width={31} height={14} rx={3.6} />
          <path d="M117.5 10.5v7c2-.7 3-2 3-3.500s-1-2.800-3-3.500z" fillOpacity={0.5} />
        </svg>
        <svg style={{position: 'absolute', left: 24, top: 124}} width={26} height={44} viewBox="0 0 26 44" fill="none" stroke="#0A7CFF" strokeWidth={5.4} strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 4L5 22l16 18" />
        </svg>
        <div style={{position: 'absolute', left: 68, top: 104, width: 84, height: 84, borderRadius: 42, background: 'radial-gradient(circle at 35% 25%,#5a1220,#2c060f)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <Img src={staticFile('baked/mark.png')} style={{width: 72}} />
        </div>
        <div style={{position: 'absolute', left: 170, top: 104, fontSize: 38, fontWeight: 680, letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: 9}}>
          MarryMantra <Verified s={30} />
        </div>
        <div style={{position: 'absolute', left: 170, top: 152, fontSize: 27, fontWeight: typing ? 560 : 440, color: typing ? '#1B9A5B' : '#6d7276'}}>{typing ? 'typing…' : 'online'}</div>
        <svg style={{position: 'absolute', right: 36, top: 122}} width={140} height={48} viewBox="0 0 140 48" fill="none" stroke="#0A7CFF" strokeWidth={4} strokeLinejoin="round" strokeLinecap="round">
          <rect x={2} y={9} width={40} height={30} rx={8} />
          <path d="M42 21l14-9v24l-14-9" />
          <path d="M100 8l8 2 4 10-6 5a26 26 0 0 0 11 11l5-6 10 4 2 8c-1 3-4 4-7 4C110 45 95 30 95 14c0-3 2-6 5-6z" transform="translate(0 -1)" />
        </svg>
      </div>
      <div style={{position: 'absolute', top: 230, left: SW / 2 - 66, width: 132, textAlign: 'center', padding: '9px 0', borderRadius: 14, background: '#fff', fontSize: 22, fontWeight: 600, color: '#5d6468', boxShadow: '0 1px 2px rgba(0,0,0,.12)'}}>TODAY</div>

      {/* outgoing bubble travels from the field to its place */}
      {sent ? (
        <div
          style={{
            position: 'absolute',
            right: 22,
            top: 298,
            width: 596,
            transformOrigin: '100% 100%',
            transform: `translateY(${(1 - fly) * 1010}px) scale(${0.9 + 0.1 * pop})`,
            background: '#D9FBCF',
            borderRadius: '26px 26px 6px 26px',
            padding: '20px 26px 42px',
            fontSize: 38,
            lineHeight: 1.24,
            letterSpacing: '-0.012em',
            boxShadow: '0 2px 3px rgba(60,40,20,.20)',
          }}
        >
          {MSG}
          <div style={{position: 'absolute', right: 20, bottom: 11, display: 'flex', gap: 7, alignItems: 'center', fontSize: 23, color: '#64785f'}}>
            9:41 {f >= S3.delivered ? <Ticks color={tick} /> : null}
          </div>
        </div>
      ) : null}

      {typing ? <Dots /> : null}

      {/* composer */}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 184, background: '#F7F5F2', borderTop: '1px solid #d9d4cc'}}>
        <div style={{position: 'absolute', left: 26, top: 26, width: 42, height: 60, fontSize: 60, lineHeight: '56px', color: '#0A7CFF', fontWeight: 300}}>+</div>
        <div style={{position: 'absolute', left: 80, right: 118, top: 20, height: 74, borderRadius: 37, background: '#fff', border: '1.5px solid #d8d3cb', overflow: 'hidden', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', justifyContent: sent ? 'flex-start' : 'flex-end', padding: '0 24px', fontSize: 31, letterSpacing: '-0.012em', color: sent ? '#a3a7a9' : '#101417'}}>
          {sent ? 'Message' : MSG}
          {!sent && caret ? <span style={{width: 3, height: 38, background: '#1DAB61', marginLeft: 3, flex: 'none'}} /> : null}
        </div>
        <div style={{position: 'absolute', right: 22, top: 17, width: 80, height: 80, borderRadius: 40, background: '#1DAB61', transform: `scale(${1 - tap * 0.16})`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <svg width={40} height={40} viewBox="0 0 40 40" fill="#fff">
            <path d="M5 5.500l31 14.500L5 34.500l4-11.500 15-3-15-3z" />
          </svg>
        </div>
        {ring > 0 && ring < 1 ? (
          <div style={{position: 'absolute', right: 62 - 40 - ring * 50, top: 57 - 40 - ring * 50, width: 80 + ring * 100, height: 80 + ring * 100, borderRadius: 200, border: `${7 * (1 - ring)}px solid rgba(29,171,97,.8)`, background: `rgba(29,171,97,${0.22 * (1 - ring)})`}} />
        ) : null}
        <div style={{position: 'absolute', left: SW / 2 - 130, bottom: 16, width: 260, height: 9, borderRadius: 5, background: '#111'}} />
      </div>
    </div>
  );
};

const Verified: React.FC<{s: number; c?: string}> = ({s, c = '#1DAB61'}) => (
  <svg width={s} height={s} viewBox="0 0 24 24" style={{flex: 'none'}}>
    <path fill={c} d="M12 .8l2.900 2.200 3.600-.300 1.100 3.400 3 2-1.100 3.400 1.100 3.400-3 2-1.100 3.400-3.600-.300L12 22.200 9.100 20l-3.600.300-1.100-3.400-3-2 1.100-3.400L1.400 8.100l3-2 1.100-3.400 3.600.300z" />
    <path d="M7.200 11.900l3.200 3.200 6.300-6.400" fill="none" stroke="#fff" strokeWidth={2.300} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Dots: React.FC = () => {
  const f = useCurrentFrame();
  const p = spr(f, S3.typing[0], SPR.bubble);
  return (
    <div style={{position: 'absolute', left: 22, top: 492, transformOrigin: '0 100%', transform: `scale(${p})`, background: '#fff', borderRadius: '26px 26px 26px 6px', padding: '27px 28px', display: 'flex', gap: 12, boxShadow: '0 2px 3px rgba(60,40,20,.18)'}}>
      {[0, 1, 2].map((i) => {
        const w = Math.max(0, Math.sin((f - S3.typing[0]) * 0.42 - i * 0.95));
        return <div key={i} style={{width: 17, height: 17, borderRadius: 9, background: interpolateColors(w, [0, 1], ['#b9bec1', '#6d7479']), transform: `translateY(${-w * 10}px)`}} />;
      })}
    </div>
  );
};

/** The offer physically leaves the glass: own Z, own shadow on the screen below. */
const Offer: React.FC = () => {
  const f = useCurrentFrame();
  if (f < S3.offer) return null;
  const p = spr(f, S3.offer, SPR.heavyCard);
  const z = 96 * spr(f, S3.offer + 1, SPR.bubble);
  const lock = spr(f, S3.priceLock - 4, SPR.stamp);
  const glow = f >= S3.priceLock ? 0.34 + 0.5 * Math.exp(-(f - S3.priceLock) / 8) : 0;
  const sh = tw(f, S3.shimmer, [-60, 170], E.soft);
  const float = Math.sin((f - S3.offer) / 17) * 3;
  const box: React.CSSProperties = {position: 'absolute', left: BZ + 20, top: BZ + 512, width: 664};
  return (
    <>
      <div style={{...box, height: 432, transform: `translateZ(2px) translate(${z * 0.2}px,${z * 0.52}px) scale(${0.55 + 0.45 * p})`, transformOrigin: '0 100%', opacity: Math.min(1, p * 1.4), borderRadius: 60, background: 'rgba(48,26,10,.60)', filter: `blur(${8 + z * 0.27}px)`}} />
      <div style={{...box, height: 432, transform: `translateZ(3px) scale(1.09)`, borderRadius: 80, background: C.glow, opacity: glow * 0.6, filter: 'blur(46px)'}} />
      <div style={{...box, transformOrigin: '0 100%', transform: `translateZ(${z}px) translateY(${float}px) scale(${0.55 + 0.45 * p})`, opacity: Math.min(1, p * 3)}}>
        <div style={{position: 'relative', background: 'linear-gradient(180deg,#ffffff,#fbf9f5)', borderRadius: '30px 30px 30px 8px', padding: '22px 26px 20px', fontFamily: F.ui, color: '#101417', boxShadow: `inset 0 0 0 1.500px rgba(255,255,255,.9),0 0 0 1px rgba(80,60,40,.10)`}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 9, fontSize: 31, fontWeight: 680, color: '#0f7a4a', letterSpacing: '-0.015em'}}>
            MarryMantra <Verified s={27} c="#0f8a52" />
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: 20, marginTop: 13, background: '#F3EFE8', borderRadius: 18, padding: 11}}>
            <Img src={staticFile('baked/thumb.jpg')} style={{width: 104, height: 88, borderRadius: 11, objectFit: 'cover'}} />
            <div>
              <div style={{fontSize: 36, fontWeight: 680, letterSpacing: '-0.022em', lineHeight: 1.15}}>Royal Heritage Banquet</div>
              <div style={{fontSize: 28, color: '#6d7276', marginTop: 3}}>14 Feb</div>
            </div>
          </div>
          <div style={{fontSize: 36, marginTop: 17, letterSpacing: '-0.015em', fontWeight: 460}}>Locked direct rate:</div>
          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 5}}>
            <div style={{fontSize: 88, fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 1.08, color: C.emerald, transformOrigin: '0 60%', transform: `scale(${f < S3.priceLock - 4 ? 0.94 : 0.94 + 0.06 * lock})`, fontVariantNumeric: 'tabular-nums'}}>₹8,00,000</div>
            <div style={{position: 'relative', overflow: 'hidden', borderRadius: 13, padding: '13px 17px', background: 'linear-gradient(170deg,#179a5d,#0b6b3f)', color: '#fff', fontSize: 30, fontWeight: 720, letterSpacing: '-0.02em', whiteSpace: 'nowrap'}}>
              Save ₹1.5L
              <div style={{position: 'absolute', top: -10, bottom: -10, width: 64, left: `${sh}%`, transform: 'skewX(-22deg)', background: 'linear-gradient(90deg,transparent,rgba(255,255,255,.75),transparent)'}} />
            </div>
          </div>
          <div style={{textAlign: 'right', fontSize: 23, color: '#858b8f', marginTop: 5}}>9:42</div>
        </div>
      </div>
    </>
  );
};

export const S3Phone: React.FC = () => {
  const f = useCurrentFrame();
  const cam = breath(f, 's3', 1);
  const wy = tw(f, [S3.phoneIn, S2.whip[1]], [1100, 0], E.settle);
  const wv = Math.abs(wy - tw(f + 1, [S3.phoneIn, S2.whip[1]], [1100, 0], E.settle));
  const rise = spr(f, S3.phoneIn, SPR.phone);
  const push = tw(f, S3.push, [0, 1], E.glide);
  const scale = 0.835 + push * 0.27; // x1.32 push-in
  const topWide = 424;
  const topClose = 86;
  const top = topWide + (topClose - topWide) * push + (1 - rise) * 1150;
  const t = tw(f, [S3.phoneIn, 352], [0, 1]);
  const ry = -9 - (1 - rise) * 16 + push * 4.5 + Math.sin(t * 5) * 0.8;
  const rx = 6 + (1 - rise) * 16 - push * 3 + Math.cos(t * 4) * 0.5;
  const rz = -0.8 + push * 0.8 + (1 - rise) * 3;
  const sweep = tw(f, [240, 268, 296, 346], [-60, 150, -60, 150], E.soft);
  const drag = (topWide - top + (1 - rise) * 1150) * 1;
  const headO = tw(f, [S3.headOut - 9, S3.headOut], [1, 0]);
  return (
    <AbsoluteFill style={{background: '#2a1410', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${1.08 + push * 0.1}) translate(${cam.x * 2}px,${cam.y * 2 + wy * 0.25}px)`}}>
        <Sequence from={S3.from} layout="none">
          <OffthreadVideo src={staticFile('plates/court_blur.mp4')} muted style={{width: 1080, height: 1920}} />
        </Sequence>
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg,rgba(58,8,22,.86) 0%,rgba(58,10,20,.62) 30%,rgba(38,8,14,.42) 60%,rgba(24,4,10,.72) 100%)'}} />
      <AxisBlur id="whip3" y={wv * 0.13} style={{position: 'absolute', inset: 0, transform: `translateY(${wy}px)`}}>
        <AbsoluteFill style={{filter: typeShadow, opacity: headO, transform: `translateY(${-Math.max(0, drag)}px)`}}>
          <MaskLine text="Bas 1 WhatsApp message." at={S3.head} stagger={3} style={{position: 'absolute', top: 292, left: SAFE_CX - 470, width: 940, textAlign: 'center', fontFamily: F.display, fontWeight: 700, fontSize: 72, lineHeight: 1.1, color: C.ivory, letterSpacing: '-0.01em'}} />
        </AbsoluteFill>
        <AbsoluteFill style={{perspective: 1400, perspectiveOrigin: `${SAFE_CX + 560 - push * 120}px ${1500 - push * 250}px`, transform: `translate(${cam.x}px,${cam.y}px) rotate(${cam.r}deg)`}}>
          <div style={{position: 'absolute', left: SAFE_CX - PW / 2, top, width: PW, height: PH, transformOrigin: '50% 0', transformStyle: 'preserve-3d', transform: `scale(${scale}) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`}}>
            <div style={{position: 'absolute', inset: '30px -10px -40px', borderRadius: 140, background: 'rgba(10,2,4,.62)', filter: 'blur(60px)', transform: 'translateZ(-90px) translate(46px,60px)'}} />
            {/* extruded titanium body */}
            {Array.from({length: BODY}, (_, i) => (
              <div key={i} style={{position: 'absolute', inset: i === 0 || i === BODY - 1 ? 1.5 : 0, borderRadius: 106, transform: `translateZ(${-(i + 1) * 2.6}px)`, background: i < 2 || i > BODY - 3 ? 'linear-gradient(160deg,#fff0d4,#c9ae86 22%,#f0dbb6 50%,#a98d66 74%,#ffeccb)' : 'linear-gradient(160deg,#dcc6a2,#8f7757 24%,#c4ab84 52%,#75603f 80%,#d3ba92)'}} />
            ))}
            <div style={{position: 'absolute', left: PW - 3, top: 330, width: 6, height: 150, borderRadius: 3, background: 'linear-gradient(180deg,#cdb591,#6d583f)', transform: 'translateZ(-30px)'}} />
            <div style={{position: 'absolute', inset: 0, borderRadius: 106, background: '#0b0a0b', boxShadow: 'inset 0 0 0 2.500px #57483a,inset 0 0 0 5px #171315'}} />
            <Screen />
            {/* glass: slow diagonal reflection */}
            <div style={{position: 'absolute', inset: BZ, borderRadius: 88, overflow: 'hidden', transform: 'translateZ(1px)'}}>
              <div style={{position: 'absolute', top: -200, bottom: -200, width: 300, left: `${sweep}%`, transform: 'rotate(22deg)', background: 'linear-gradient(90deg,rgba(255,255,255,0),rgba(255,246,228,.34) 40%,rgba(255,255,255,.10) 62%,rgba(255,255,255,.26) 78%,rgba(255,255,255,0))'}} />
              <div style={{position: 'absolute', inset: 0, borderRadius: 88, boxShadow: 'inset 0 0 0 1.500px rgba(255,255,255,.28),inset 0 0 26px rgba(40,20,10,.22)'}} />
            </div>
            <Offer />
          </div>
        </AbsoluteFill>
      </AxisBlur>
    </AbsoluteFill>
  );
};
