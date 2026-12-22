import React from 'react';
import {AbsoluteFill, random, staticFile, useCurrentFrame} from 'remotion';

/** Film finish that sits above every scene. Bloom/halation is added in scripts/render.mjs. */
export const Finish: React.FC = () => {
  const f = useCurrentFrame();
  const seed = Math.floor(f / 2); // 35mm grain, new pattern every 2 frames
  const ox = Math.floor(random(`gx${seed}`) * 540);
  const oy = Math.floor(random(`gy${seed}`) * 540);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {/* golden-hour print: warm highlights, wine shadows */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#ffb765,#c76a3a)', mixBlendMode: 'soft-light', opacity: 0.13}} />
      <AbsoluteFill style={{background: '#2a0612', mixBlendMode: 'lighten', opacity: 0.32}} />
      <AbsoluteFill style={{background: 'radial-gradient(118% 62% at 47% 47%,rgba(0,0,0,0) 56%,rgba(16,2,8,.22) 82%,rgba(12,1,6,.50) 118%)'}} />
      <AbsoluteFill
        style={{
          backgroundImage: `url(${staticFile(`baked/grain${seed % 8}.png`)})`,
          backgroundSize: '540px 540px',
          backgroundPosition: `${ox}px ${oy}px`,
          mixBlendMode: 'overlay',
          opacity: 0.12,
        }}
      />
    </AbsoluteFill>
  );
};
