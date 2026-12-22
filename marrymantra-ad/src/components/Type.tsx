import React from 'react';
import {useCurrentFrame} from 'remotion';
import {spr, tw} from '../lib/motion';
import {E, GOLD_TEXT, SPR} from '../theme';

const clip: React.CSSProperties = {WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'};

/** Text filled with foil; `sheen` 0..1 drags a specular band across it. */
export const Foil: React.FC<{text: string; sheen?: number; fill?: string}> = ({text, sheen, fill = GOLD_TEXT}) => (
  <span style={{position: 'relative', display: 'inline-block', padding: '0.04em 0.06em 0.16em', margin: '-0.04em -0.06em -0.16em'}}>
    <span style={{...clip, backgroundImage: fill, padding: 'inherit', margin: '-0.04em -0.06em -0.16em', display: 'inline-block'}}>{text}</span>
    {sheen !== undefined && sheen > 0 && sheen < 1 ? (
      <span
        style={{
          ...clip,
          position: 'absolute',
          inset: 0,
          padding: 'inherit',
          backgroundImage:
            'linear-gradient(108deg,rgba(255,255,255,0) 41%,rgba(255,255,255,.55) 46%,#fff 50%,rgba(255,255,255,.55) 54%,rgba(255,255,255,0) 59%)',
          backgroundSize: '320% 100%',
          backgroundPosition: `${100 - sheen * 100}% 0`,
        }}
      >
        {text}
      </span>
    ) : null}
  </span>
);

/** Words rise out of their own baseline mask, one after another. */
export const MaskLine: React.FC<{
  text: string;
  at: number;
  out?: number;
  stagger?: number;
  gold?: boolean;
  sheen?: readonly [number, number];
  style?: React.CSSProperties;
}> = ({text, at, out, stagger = 3, gold, sheen, style}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const words = text.split(' ');
  return (
    <div style={{whiteSpace: 'nowrap', fontVariantNumeric: 'lining-nums', ...style}}>
      {words.map((w, i) => {
        const p = spr(f, at + i * stagger - 1, SPR.type);
        const o = out === undefined ? 0 : tw(f, [out + i, out + i + 7], [0, 1], E.exit);
        const y = (1 - p) * 112 - o * 118;
        const s = sheen ? tw(f, [sheen[0] + i * 3, sheen[1] + i * 3], [0, 1], E.soft) : undefined;
        return (
          <React.Fragment key={i}>
            <span
              style={{
                display: 'inline-block',
                overflow: 'hidden',
                padding: '0.1em 0.09em 0.24em',
                margin: '-0.1em -0.09em -0.24em',
                verticalAlign: 'baseline',
              }}
            >
              <span
                style={{
                  display: 'inline-block',
                  transform: `translateY(${y}%) rotate(${(1 - p) * 5}deg)`,
                  transformOrigin: '0 100%',
                }}
              >
                {gold ? <Foil text={w} sheen={s} /> : w}
              </span>
            </span>
            {i < words.length - 1 ? ' ' : ''}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export const typeShadow = 'drop-shadow(0 1px 1px rgba(30,4,8,.65)) drop-shadow(0 8px 22px rgba(20,2,8,.55))';
