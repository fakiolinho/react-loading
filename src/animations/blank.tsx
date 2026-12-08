import type { AnimationProps } from './types';
import { SvgFrame } from './svg-frame';

export function Blank({ width, height }: AnimationProps) {
  return (
    <SvgFrame
      width={width}
      height={height}
      preserveAspectRatio="xMidYMid meet"
      className="icon-blank"
    />
  );
}
