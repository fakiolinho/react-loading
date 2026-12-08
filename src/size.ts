import type { CSSProperties } from 'react';

/**
 * Match 2.x: numeric strings such as "64" become numbers so React adds "px".
 * Percentages and other non-numeric strings stay as written.
 */
export function toCssSize(value: number | string): number | string {
  const numeric = Number(value);
  return numeric || value;
}

/**
 * Pixel lengths go on the SVG itself. Any other CSS size stays on the wrapper,
 * and the SVG fills that box so a percentage is not applied twice.
 */
export function svgLength(value: CSSProperties['width']): number | string {
  return typeof value === 'number' ? value : '100%';
}
