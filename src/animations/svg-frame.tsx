import type { ReactNode } from 'react';
import type { AnimationProps, AspectRatio } from './types';

type SvgFrameProps = AnimationProps & {
  preserveAspectRatio: AspectRatio;
  className?: string;
  children?: ReactNode;
};

export function SvgFrame({
  width,
  height,
  preserveAspectRatio,
  className,
  children,
}: SvgFrameProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      width={width}
      height={height}
      preserveAspectRatio={preserveAspectRatio}
      className={className}
    >
      {children}
    </svg>
  );
}
