import React from 'react';
import {Composition} from 'remotion';
import {Ad} from './Ad';
import {AudioTimeline} from './AudioTimeline';
import {DURATION, FPS, HEIGHT, WIDTH} from './TIMING';

export const Root: React.FC = () => (
  <>
    <Composition id="MarryMantraAd" component={Ad} durationInFrames={DURATION} fps={FPS} width={WIDTH} height={HEIGHT} />
    {/* sound only, so the mix can be re-rendered in seconds */}
    <Composition id="Mix" component={AudioTimeline} durationInFrames={DURATION} fps={FPS} width={64} height={64} />
  </>
);
