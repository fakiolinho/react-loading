'use client';

import {
  forwardRef,
  useEffect,
  useState,
  type CSSProperties,
  type HTMLAttributes,
} from 'react';
import { animations, type LoadingType } from './animations';
import { svgLength, toCssSize } from './size';

export type { LoadingType };

function resolveType(type: string): LoadingType {
  if (Object.prototype.hasOwnProperty.call(animations, type)) {
    return type as LoadingType;
  }
  return 'blank';
}

export interface ReactLoadingProps extends HTMLAttributes<HTMLDivElement> {
  /** Which animation to draw. Defaults to `balls`. */
  type?: LoadingType;
  /** SVG fill, inherited by the drawing. Defaults to `#fff`. */
  color?: string;
  /** Height of the loader. A number is pixels. Defaults to `64`. */
  height?: number | string;
  /** Width of the loader. A number is pixels. Defaults to `64`. */
  width?: number | string;
  /** Milliseconds to show `blank` before `type`. Defaults to `0`. */
  delay?: number;
}

export const ReactLoading = forwardRef<HTMLDivElement, ReactLoadingProps>(
  function ReactLoading(
    {
      type = 'balls',
      color = '#fff',
      height = 64,
      width = 64,
      delay = 0,
      style,
      ...rest
    },
    ref,
  ) {
    const [delayed, setDelayed] = useState(() => delay > 0);

    useEffect(() => {
      if (!(delay > 0)) {
        setDelayed(false);
        return undefined;
      }

      setDelayed(true);
      const timeout = setTimeout(() => {
        setDelayed(false);
      }, delay);

      return () => {
        clearTimeout(timeout);
      };
    }, [delay]);

    const selected = resolveType(delayed ? 'blank' : type);
    const Animation = animations[selected];
    const mergedStyle: CSSProperties = {
      fill: color,
      height: toCssSize(height),
      width: toCssSize(width),
      ...style,
    };

    return (
      <div ref={ref} {...rest} style={mergedStyle}>
        <Animation
          width={svgLength(mergedStyle.width)}
          height={svgLength(mergedStyle.height)}
        />
      </div>
    );
  },
);

export default ReactLoading;
