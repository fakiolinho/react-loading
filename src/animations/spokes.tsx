import type { AnimationProps } from './types';
import { SvgFrame } from './svg-frame';

const spoke = 'M14 0 H18 V8 H14 z';

function Spoke({ angle, begin }: { angle: number; begin: string }) {
  return (
    <path opacity=".1" d={spoke} transform={`rotate(${angle} 16 16)`}>
      <animate
        attributeName="opacity"
        from="1"
        to=".1"
        dur="1s"
        repeatCount="indefinite"
        begin={begin}
      />
    </path>
  );
}

export function Spokes({ width, height }: AnimationProps) {
  return (
    <SvgFrame width={width} height={height} preserveAspectRatio="xMidYMid meet">
      <Spoke angle={0} begin="0" />
      <Spoke angle={45} begin="0.125s" />
      <Spoke angle={90} begin="0.25s" />
      <Spoke angle={135} begin="0.375s" />
      <Spoke angle={180} begin="0.5s" />
      <Spoke angle={225} begin="0.675s" />
      <Spoke angle={270} begin="0.75s" />
      <Spoke angle={315} begin="0.875s" />
    </SvgFrame>
  );
}
