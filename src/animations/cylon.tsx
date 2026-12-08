import type { AnimationProps } from './types';
import { SvgFrame } from './svg-frame';

const bar = 'M0 12 V20 H4 V12z';
const travel = '0 0; 28 0; 0 0; 0 0';

export function Cylon({ width, height }: AnimationProps) {
  return (
    <SvgFrame width={width} height={height} preserveAspectRatio="none">
      <path transform="translate(0 0)" d={bar}>
        <animateTransform
          attributeName="transform"
          type="translate"
          values={travel}
          dur="1.5s"
          begin="0"
          repeatCount="indefinite"
          keyTimes="0;0.3;0.6;1"
          keySplines="0.2 0.2 0.4 0.8;0.2 0.2 0.4 0.8;0.2 0.2 0.4 0.8"
          calcMode="spline"
        />
      </path>
      <path opacity="0.5" transform="translate(0 0)" d={bar}>
        <animateTransform
          attributeName="transform"
          type="translate"
          values={travel}
          dur="1.5s"
          begin="0.1s"
          repeatCount="indefinite"
          keyTimes="0;0.3;0.6;1"
          keySplines="0.2 0.2 0.4 0.8;0.2 0.2 0.4 0.8;0.2 0.2 0.4 0.8"
          calcMode="spline"
        />
      </path>
      <path opacity="0.25" transform="translate(0 0)" d={bar}>
        <animateTransform
          attributeName="transform"
          type="translate"
          values={travel}
          dur="1.5s"
          begin="0.2s"
          repeatCount="indefinite"
          keyTimes="0;0.3;0.6;1"
          keySplines="0.2 0.2 0.4 0.8;0.2 0.2 0.4 0.8;0.2 0.2 0.4 0.8"
          calcMode="spline"
        />
      </path>
    </SvgFrame>
  );
}
