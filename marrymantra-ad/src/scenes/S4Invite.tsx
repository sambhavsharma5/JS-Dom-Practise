import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import {S4} from '../TIMING';
import {breath, shake, spr, tw} from '../lib/motion';
import {E, F, SPR} from '../theme';
import {AxisBlur} from '../components/Blur';
import {Foil} from '../components/Type';
import {Velvet} from './S2Velvet';
import {Court} from './Court';

const CW = 900;
const CH = 1600;
const K = 1080 / CW; // camera scale at which the aperture is the frame
const FOIL_INK = 'linear-gradient(174deg,#8a5414 0%,#c08a35 24%,#7a470f 48%,#b98030 70%,#6b3c0b 100%)';

const Split: React.FC<{i: number; top: number; l: string; r: string; gap: number; foil?: boolean; style: React.CSSProperties}> = ({i, top, l, r, gap, foil, style}) => {
  const f = useCurrentFrame();
  const t = spr(f, S4.textIn + i * 2, SPR.type);
  const base: React.CSSProperties = {...style, position: 'absolute', top, width: CW / 2, fontFamily: F.display, whiteSpace: 'nowrap', opacity: Math.min(1, t * 1.5), transform: `translateY(${(1 - t) * 22}px)`};
  return (
    <>
      <div style={{...base, left: -gap, textAlign: 'right'}}>{foil ? <Foil text={l} fill={FOIL_INK} /> : l}</div>
      <div style={{...base, left: CW / 2 + gap, textAlign: 'left'}}>{foil ? <Foil text={r} fill={FOIL_INK} /> : r}</div>
    </>
  );
};

/** Printed face of the invite; drawn twice, once per door, each showing its half. */
const Face: React.FC = () => {
  const f = useCurrentFrame();
  const glint = tw(f, [S4.land - 3, S4.crack + 2], [-20, 120], E.soft);
  const t = (i: number) => spr(f, S4.textIn + i * 2, SPR.type);
  const mask = `linear-gradient(112deg,transparent ${glint - 15}%,#000 ${glint}%,transparent ${glint + 15}%)`;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: CW, height: CH}}>
      <Img src={staticFile('baked/invite.jpg')} style={{position: 'absolute', width: CW, height: CH, filter: 'brightness(.915) contrast(1.05) sepia(.06)'}} />
      {/* raking light travels over the foil line-work only */}
      <div style={{position: 'absolute', inset: 0, WebkitMaskImage: mask, maskImage: mask}}>
        <Img src={staticFile('baked/foil.png')} style={{width: CW, height: CH, filter: 'drop-shadow(0 0 5px rgba(255,226,140,.95))'}} />
      </div>
      <Img src={staticFile('baked/mark.png')} style={{position: 'absolute', left: CW / 2 - 95, top: 318, width: 190, opacity: Math.min(1, t(0) * 1.5), transform: `scale(${0.86 + 0.14 * t(0)})`, filter: 'brightness(.74) saturate(1.250) drop-shadow(0 1px 0 rgba(255,255,255,.8))'}} />
      {/* type is set around the seam, so the doors part between words and never through a letter */}
      <Split i={1} top={520} l="Marry" r="Mantra" gap={5} style={{fontWeight: 700, fontSize: 106, letterSpacing: '-0.015em', lineHeight: 1.1, filter: 'drop-shadow(0 1px 0 rgba(255,255,255,.85))'}} foil />
      <Split i={2} top={668} l="Shaadi" r="tumhari," gap={18} style={{fontStyle: 'italic', fontWeight: 600, fontSize: 66, lineHeight: 1.2, color: '#5b0f1d'}} />
      <Split i={3} top={748} l="planning" r="hamari." gap={18} style={{fontStyle: 'italic', fontWeight: 600, fontSize: 66, lineHeight: 1.2, color: '#5b0f1d'}} />
    </div>
  );
};

const Door: React.FC<{side: -1 | 1; angle: number; light: number; dim: number}> = ({side, angle, light, dim}) => {
  const w = CW / 2;
  const left = side === -1;
  const rad = (angle * Math.PI) / 180;
  const T = 9; // board thickness
  return (
    <div style={{position: 'absolute', left: left ? 0 : w, top: 0, width: w, height: CH, transformStyle: 'preserve-3d', transformOrigin: left ? '0 50%' : '100% 50%', transform: `rotateY(${side * angle}deg)`}}>
      {/* printed front */}
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden', backfaceVisibility: 'hidden', transform: `translateZ(${T / 2}px)`}}>
        <div style={{position: 'absolute', left: left ? 0 : -w, top: 0}}>
          <Face />
        </div>
        <div style={{position: 'absolute', inset: 0, background: '#4a1a10', mixBlendMode: 'multiply', opacity: dim}} />
        <div style={{position: 'absolute', inset: 0, background: `linear-gradient(${left ? 270 : 90}deg,rgba(255,214,140,${0.75 * light}) 0%,rgba(255,200,120,${0.18 * light}) 16%,rgba(255,200,120,0) 40%)`}} />
        <div style={{position: 'absolute', inset: 0, background: `linear-gradient(${left ? 90 : 270}deg,rgba(40,14,4,${0.12 + 0.5 * Math.sin(rad)}),rgba(40,14,4,${0.30 * Math.sin(rad)}))`, opacity: Math.sin(rad)}} />
        <div style={{position: 'absolute', top: 0, bottom: 0, [left ? 'right' : 'left']: 0, width: angle > 1 ? 4 : 1, background: angle > 1 ? 'linear-gradient(180deg,#e9c987,#a97a35,#f3dca5,#9a6a28)' : 'rgba(96,62,28,.55)'}} />
      </div>
      {/* foil-stamped lining */}
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden', backfaceVisibility: 'hidden', transform: `rotateY(180deg) translateZ(${T / 2}px)`}}>
        <Img src={staticFile('baked/lining.jpg')} style={{position: 'absolute', left: left ? -w : 0, top: 0, width: CW, height: CH}} />
        <div style={{position: 'absolute', inset: 0, background: `linear-gradient(${left ? 90 : 270}deg,rgba(255,196,110,.50),rgba(60,8,16,.35) 70%)`, mixBlendMode: 'soft-light'}} />
      </div>
      {/* gilt edge */}
      <div style={{position: 'absolute', top: 0, height: CH, width: T, left: left ? w - T / 2 : -T / 2, transform: 'rotateY(90deg)', background: 'linear-gradient(180deg,#fff0c0,#c58f3a 18%,#f6d88f 40%,#8f5f1e 62%,#f0cd80 84%,#b17a2b)'}} />
    </div>
  );
};

export const S4Invite: React.FC = () => {
  const f = useCurrentFrame();
  if (f < S4.from) return null;
  const cam = breath(f, 's4', 1 - tw(f, [S4.swing, S4.handover], [0, 1]));
  const sk = shake(f, [{at: S4.land, amp: 9}, {at: S4.crack, amp: 3}]);
  // enters from behind the lens, already covering the frame at S4.cover
  const fall = tw(f, [S4.from, S4.land], [0, 1], E.settle);
  const land = f >= S4.land ? 0.016 * Math.exp(-(f - S4.land) / 2.6) * Math.cos((f - S4.land) * 1.1) : 0;
  const z = 1 + (1 - fall) * 3.1 - land;
  const rise = (g: number) => (1 - tw(g, [S4.from, S4.cover], [0, 1], E.settle)) * 3000;
  const smear = Math.min(46, Math.abs(rise(f) - rise(f - 1)) * 0.13);
  const defocus = tw(f, [S4.from, S4.land], [20, 0], E.settle);
  const camS = f < S4.swing + 6 ? tw(f, [S4.land, S4.swing + 6], [1, 1.04], E.soft) : tw(f, [S4.swing + 6, S4.handover], [1.04, K], (t) => t * t * (1.6 - 0.6 * t));
  // latch gives a few degrees, holds a breath, then the doors swing
  const crack = 5.5 * spr(f, S4.crack, SPR.paper);
  const angle = crack + tw(f, [S4.swing, S4.open], [0, 101.5], E.door);
  const light = tw(f, [S4.crack - 1, S4.crack + 5, S4.swing + 10, S4.open], [0, 1, 0.85, 0.2], E.soft);
  const burst = tw(f, [S4.crack, S4.swing + 6, S4.open + 2], [0, 1, 0], E.soft);
  const seam = tw(f, [S4.crack - 1, S4.crack + 3, S4.swing, S4.swing + 12], [0, 10, 18, 240], E.soft);
  const dim = tw(f, [S4.dim[0], S4.dim[1], S4.swing + 4, S4.open - 6], [0, 0.66, 0.5, 0], E.soft);
  const flick = 0.9 + 0.1 * noise2D('fl', f / 4, 0);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {f >= S4.cover ? <Velvet x={620} y={900 + (f - S4.cover) * 3} spot={1.15} /> : null}
      {f >= S4.cover ? <AbsoluteFill style={{background: '#14030a', opacity: dim}} /> : null}
      <AbsoluteFill style={{transform: `translate(${cam.x + sk.x}px,${cam.y + sk.y}px) rotate(${cam.r + sk.r}deg) scale(${camS})`}}>
        {/* near-white stock: a directional blur, because stacked 1/N copies band on ivory */}
        <AxisBlur id="card" y={smear} style={{position: 'absolute', inset: 0}}>
          <Card angle={angle} light={light} dim={dim} z={z} ty={rise(f)} tilt={(1 - fall) * -7} defocus={defocus} open={f >= S4.crack - 1} />
        </AxisBlur>
        {/* volumetric light spilling out of the seam */}
        {f >= S4.crack - 1 ? (
          <AbsoluteFill style={{mixBlendMode: 'screen', opacity: light * flick * 0.88}}>
            <Img src={staticFile('baked/rays0.png')} style={{position: 'absolute', left: -360, top: 0, width: 1800, height: 1920, opacity: burst, transform: `scaleY(${1 + 0.05 * Math.sin(f / 7)})`}} />
            <Img src={staticFile('baked/rays1.png')} style={{position: 'absolute', left: -360, top: 0, width: 1800, height: 1920, opacity: burst * 0.8, transform: `scaleY(${-1 - 0.05 * Math.sin(f / 6)})`}} />
            <div style={{position: 'absolute', left: 540 - seam * 1.6, width: seam * 3.2, top: 170, height: 1580, background: 'linear-gradient(90deg,rgba(255,190,96,0),rgba(255,226,160,.9) 46%,#fffdf2 50%,rgba(255,226,160,.9) 54%,rgba(255,190,96,0))', filter: 'blur(7px)', opacity: tw(f, [S4.swing, S4.swing + 14], [1, 0])}} />
          </AbsoluteFill>
        ) : null}
      </AbsoluteFill>
      <AbsoluteFill style={{mixBlendMode: 'screen', opacity: burst * 0.26, background: 'radial-gradient(70% 55% at 50% 50%,rgba(255,216,146,1),rgba(255,160,70,.28) 60%,rgba(255,140,60,0) 100%)'}} />
    </AbsoluteFill>
  );
};

const Card: React.FC<{angle: number; light: number; dim: number; z: number; ty: number; tilt: number; defocus: number; open: boolean}> = ({angle, light, dim, z, ty, tilt, defocus, open}) => (
  <div style={{position: 'absolute', left: 540 - CW / 2, top: 960 - CH / 2, width: CW, height: CH, transform: `translateY(${ty}px) rotate(${tilt}deg) scale(${z})`, filter: defocus > 0.3 ? `blur(${defocus / z}px)` : undefined}}>
    <div style={{position: 'absolute', inset: 6, borderRadius: 4, boxShadow: `0 6px 10px rgba(8,0,4,.7),0 34px 50px rgba(8,0,4,.62),0 80px 120px rgba(8,0,4,.5)`}} />
    {open ? (
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${CW / 1080})`, transformOrigin: '0 0'}}>
          <Court />
        </div>
        <div style={{position: 'absolute', inset: 0, opacity: tw01(angle, 100, 30), boxShadow: 'inset 0 0 90px rgba(40,10,4,.85)'}} />
      </div>
    ) : null}
    <div style={{position: 'absolute', inset: 0, perspective: 1900, perspectiveOrigin: '50% 46%'}}>
      <div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d'}}>
        <Door side={-1} angle={angle} light={light} dim={dim} />
        <Door side={1} angle={angle} light={light} dim={dim} />
      </div>
    </div>
  </div>
);

const tw01 = (v: number, zero: number, one: number) => Math.max(0, Math.min(1, (v - zero) / (one - zero)));
