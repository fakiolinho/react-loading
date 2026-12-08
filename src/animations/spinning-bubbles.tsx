import type { AnimationProps } from './types';
import { SvgFrame } from './svg-frame';

function Dot({ angle, begin }: { angle: number; begin: string }) {
  return (
    <circle
      transform={angle === 0 ? undefined : `rotate(${angle} 16 16)`}
      cx="16"
      cy="3"
      r="0"
    >
      <animate
        attributeName="r"
        values="0;3;0;0"
        dur="1s"
        repeatCount="indefinite"
        begin={begin}
        keySplines="0.2 0.2 0.4 0.8;0.2 0.2 0.4 0.8;0.2 0.2 0.4 0.8"
        calcMode="spline"
      />
    </circle>
  );
}

export function SpinningBubbles({ width, height }: AnimationProps) {
  return (
    <SvgFrame width={width} height={height} preserveAspectRatio="xMidYMid meet">
      <Dot angle={0} begin="0" />
      <Dot angle={45} begin="0.125s" />
      <Dot angle={90} begin="0.25s" />
      <Dot angle={135} begin="0.375s" />
      <Dot angle={180} begin="0.5s" />
      <Dot angle={225} begin="0.625s" />
      <Dot angle={270} begin="0.75s" />
      <Dot angle={315} begin="0.875s" />
      {/* The original drawing repeats the 180 degree bubble. */}
      <Dot angle={180} begin="0.5s" />
    </SvgFrame>
  );
}
