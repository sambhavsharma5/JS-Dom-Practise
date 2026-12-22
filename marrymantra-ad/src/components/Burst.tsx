import React from 'react';
import {random, useCurrentFrame} from 'remotion';

/** Ink dust / paper lint thrown out by an impact. Ballistic, drag-limited, gone in ~16 frames. */
export const Burst: React.FC<{at: number; x: number; y: number; n?: number; spread?: number; colors: readonly string[]; seed: string; size?: number}> = ({
  at, x, y, n = 22, spread = 190, colors, seed, size = 7,
}) => {
  const f = useCurrentFrame();
  const d = f - at;
  if (d < 0 || d > 18) return null;
  return (
    <>
      {Array.from({length: n}, (_, i) => {
        const a = random(`${seed}a${i}`) * Math.PI * 2;
        const v = (0.35 + random(`${seed}v${i}`) * 0.85) * spread;
        const e = 1 - Math.exp(-d / 3.6);
        const s = size * (0.35 + random(`${seed}s${i}`));
        const px = x + Math.cos(a) * v * e * 1.5;
        const py = y + Math.sin(a) * v * e * 0.7 + d * d * 0.22;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: px,
              top: py,
              width: s * (1 + random(`${seed}w${i}`) * 1.2),
              height: s,
              borderRadius: '46% 54% 60% 40%',
              transform: `rotate(${(a * 180) / Math.PI + d * 9}deg)`,
              background: colors[i % colors.length],
              opacity: Math.max(0, 1 - d / (9 + random(`${seed}l${i}`) * 9)) * 0.85,
            }}
          />
        );
      })}
    </>
  );
};
