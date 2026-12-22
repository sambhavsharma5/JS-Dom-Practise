import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {DURATION, FPS, S1, S2, S3, S4, S5, VO} from './TIMING';
import {tw} from './lib/motion';

/** `lead` = seconds from the start of the prepared file to its audible hit. */
const LIB = {
  slide: 0.149, drop: 0.073, stamp: 0.022, thud: 0.051, sub: 0.034, flip: 0.03, silk: 0.24, silk2: 0.449,
  send: 0.118, recv: 0.022, typing: 0.03, chime: 0.02, crease: 0.094, creak: 0.08, ghungroo: 0.02, whoosh: 0.457,
  chimesup: 0.3, sitar_a: 0.03, sitar_b: 0.06, latch: 0.079, click: 0.007,
} as const;
type Name = keyof typeof LIB;

/** Each cue names the picture event it belongs to; nothing here carries its own clock. */
const CUES: readonly (readonly [Name, number, number])[] = [
  // hook
  ['silk', 5, 0.5],
  ['sitar_a', S1.priceA + 5, 0.62],
  ['click', S1.priceA + 8, 0.3],
  ['flip', S1.roll, 0.34],
  ['sitar_b', S1.priceBLand, 0.5],
  ['silk2', S1.wipe[1] - 1, 0.95],
  // slips
  ['slide', S2.slip1.in + 4, 0.6],
  ['thud', S2.slip1.land, 0.32],
  ['slide', S2.slip2.in + 4, 0.6],
  ['thud', S2.slip2.land, 0.32],
  ['flip', S2.roll1, 0.46],
  ['click', S2.roll1 + S2.roll1Len, 0.5],
  ['stamp', S2.stamp1, 0.95],
  ['sub', S2.stamp1, 0.75],
  ['stamp', S2.stamp2, 0.95],
  ['sub', S2.stamp2, 0.75],
  ['drop', S2.slip3.land, 0.75],
  ['sub', S2.slip3.land, 0.85],
  ['flip', S2.roll2 + 1, 0.46],
  ['latch', S2.lock, 0.7],
  ['chime', S2.lock + 1, 0.55],
  ['whoosh', S2.to - 1, 0.62],
  // chat
  ['click', S3.sendTap, 0.75],
  ['send', S3.bubbleOut + 1, 0.55],
  ['typing', S3.typing[0] + 2, 0.22],
  ['recv', S3.offer + 3, 0.6],
  ['chimesup', S3.priceLock, 0.5],
  ['whoosh', S4.cover, 0.55],
  // invite
  ['thud', S4.land, 0.6],
  ['crease', S4.land + 1, 0.4],
  ['latch', S4.crack, 0.6],
  ['creak', S4.crack + 3, 0.42],
  ['sitar_b', S4.swing, 0.95],
  ['ghungroo', S4.swing + 2, 0.62],
  ['chimesup', S4.swing + 8, 0.55],
  // CTA
  ['silk', S5.rack[0] + 6, 0.24],
  ['recv', S5.ctaLand - 3, 0.32],
  ['click', S5.tap, 0.85],
  ['chime', S5.tap + 1, 0.5],
  ['ghungroo', S5.pulse2 - 4, 0.32],
];

const db = (v: number) => 10 ** (v / 20);
const DUCK = db(-6);
const BED = 0.42;

/** Bed: -6 dB under every spoken phrase, +6 dB as the doors open, short tail. */
const bedVolume = (f: number) => {
  const duck = VO.reduce((a, v) => Math.min(a, 1 - (1 - DUCK) * tw(f, [v.at - 5, v.at, v.at + v.len, v.at + v.len + 7], [0, 1, 1, 0])), 1);
  const swell = db(tw(f, [S4.crack - 6, S4.swing + 4, S5.line1 - 8, S5.line1], [0, 6, 6, 0])); // +3 dB was still under the spoken level
  const dip = 1 - 0.25 * tw(f, [S4.land + 4, S4.crack - 4, S4.crack, S4.swing], [0, 1, 1, 0]); // breath before the reveal
  return BED * duck * swell * dip * tw(f, [DURATION - 14, DURATION - 1], [1, 0]);
};

export const AudioTimeline: React.FC = () => (
  <>
    <Audio src={staticFile('audio/bed.wav')} volume={bedVolume} />
    {VO.map((v) => (
      <Sequence key={v.file} from={v.at} layout="none">
        <Audio src={staticFile(`audio/${v.file}.wav`)} volume={1} />
      </Sequence>
    ))}
    {CUES.map(([name, at, gain], i) => {
      const from = Math.round(at - LIB[name] * FPS);
      return (
        <Sequence key={i} name={`${name} @${at}`} from={from} layout="none">
          <Audio src={staticFile(`audio/${name}.wav`)} volume={gain * 0.62} />
        </Sequence>
      );
    })}
  </>
);
