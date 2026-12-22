import React from 'react';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {useCurrentFrame} from 'remotion';

/** 180-degree shutter, but only while something is actually moving fast. */
export const Blur: React.FC<{
  windows: readonly (readonly [number, number])[];
  samples?: number;
  children: React.ReactNode;
}> = ({windows, samples = 8, children}) => {
  const f = useCurrentFrame();
  const on = windows.some(([a, b]) => f >= a && f <= b);
  if (!on) return <>{children}</>;
  return (
    <CameraMotionBlur shutterAngle={180} samples={samples}>
      {children}
    </CameraMotionBlur>
  );
};

/** One-axis blur for whip moves and spinning drums (amount in px). */
export const AxisBlur: React.FC<{
  id: string;
  x?: number;
  y?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({id, x = 0, y = 0, style, children}) => {
  const on = x > 0.4 || y > 0.4;
  return (
    <div style={{...style, filter: on ? `url(#${id})` : undefined}}>
      {on ? (
        <svg width={0} height={0} style={{position: 'absolute'}}>
          <filter id={id} x="-5%" y="-25%" width="110%" height="150%" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation={`${x} ${y}`} />
          </filter>
        </svg>
      ) : null}
      {children}
    </div>
  );
};
