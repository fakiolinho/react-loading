import type { AnimationProps } from './types';
import { SvgFrame } from './svg-frame';

const resting = 'M0 12 V20 H4 V12z';
const values = `${resting}; M0 4 V28 H4 V4z; ${resting}; ${resting}`;

export function Bars({ width, height }: AnimationProps) {
  return (
    <SvgFrame width={width} height={height} preserveAspectRatio="none">
      <path transform="translate(2)" d={resting}>
        <animate
          attributeName="d"
          values={values}
          dur="1.2s"
          repeatCount="indefinite"
          begin="0"
          keyTimes="0;.2;.5;1"
          keySplines="0.2 0.2 0.4 0.8;0.2 0.6 0.4 0.8;0.2 0.8 0.4 0.8"
          calcMode="spline"
        />
      </path>
      <path transform="translate(8)" d={resting}>
        <animate
          attributeName="d"
          values={values}
          dur="1.2s"
          repeatCount="indefinite"
          begin="0.2"
          keyTimes="0;.2;.5;1"
          keySplines="0.2 0.2 0.4 0.8;0.2 0.6 0.4 0.8;0.2 0.8 0.4 0.8"
          calcMode="spline"
        />
      </path>
      <path transform="translate(14)" d={resting}>
        <animate
          attributeName="d"
          values={values}
          dur="1.2s"
          repeatCount="indefinite"
          begin="0.4"
          keyTimes="0;.2;.5;1"
          keySplines="0.2 0.2 0.4 0.8;0.2 0.6 0.4 0.8;0.2 0.8 0.4 0.8"
          calcMode="spline"
        />
      </path>
      <path transform="translate(20)" d={resting}>
        <animate
          attributeName="d"
          values={values}
          dur="1.2s"
          repeatCount="indefinite"
          begin="0.6"
          keyTimes="0;.2;.5;1"
          keySplines="0.2 0.2 0.4 0.8;0.2 0.6 0.4 0.8;0.2 0.8 0.4 0.8"
          calcMode="spline"
        />
      </path>
      <path transform="translate(26)" d={resting}>
        <animate
          attributeName="d"
          values={values}
          dur="1.2s"
          repeatCount="indefinite"
          begin="0.8"
          keyTimes="0;.2;.5;1"
          keySplines="0.2 0.2 0.4 0.8;0.2 0.6 0.4 0.8;0.2 0.8 0.4 0.8"
          calcMode="spline"
        />
      </path>
    </SvgFrame>
  );
}
