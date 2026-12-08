import type { AnimationProps } from './types';
import { SvgFrame } from './svg-frame';

function Bubble({ x, begin }: { x: number; begin: string }) {
  return (
    <circle transform={`translate(${x} 0)`} cx="0" cy="16" r="0">
      <animate
        attributeName="r"
        values="0; 4; 0; 0"
        dur="1.2s"
        repeatCount="indefinite"
        begin={begin}
        keyTimes="0;0.2;0.7;1"
        keySplines="0.2 0.2 0.4 0.8;0.2 0.6 0.4 0.8;0.2 0.6 0.4 0.8"
        calcMode="spline"
      />
    </circle>
  );
}

export function Bubbles({ width, height }: AnimationProps) {
  return (
    <SvgFrame width={width} height={height} preserveAspectRatio="none">
      <Bubble x={8} begin="0" />
      <Bubble x={16} begin="0.3" />
      <Bubble x={24} begin="0.6" />
    </SvgFrame>
  );
}
