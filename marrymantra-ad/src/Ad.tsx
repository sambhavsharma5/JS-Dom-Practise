import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {S1, S2, S3, S4, S5} from './TIMING';
import {S1Hook} from './scenes/S1Hook';
import {S2Velvet} from './scenes/S2Velvet';
import {S3Phone} from './scenes/S3Phone';
import {S4Invite} from './scenes/S4Invite';
import {S5Copy, S5Plate} from './scenes/S5Mandap';
import {LensPetal} from './components/Petals';
import {Finish} from './components/Finish';
import {AudioTimeline} from './AudioTimeline';

export const Ad: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#16030a'}}>
      {f < S1.to ? <S1Hook /> : null}
      {f >= S2.from && f < S2.to ? <S2Velvet /> : null}
      {f >= S3.from && f < S4.cover + 1 ? <S3Phone /> : null}
      {f >= S4.from && f < S4.handover ? <S4Invite /> : null}
      {f >= S5.from ? <S5Plate /> : null}
      <S5Copy />
      <LensPetal window={S1.wipe} />
      <Finish />
      <AudioTimeline />
    </AbsoluteFill>
  );
};
