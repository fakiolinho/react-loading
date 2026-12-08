import type { ComponentType } from 'react';
import { Balls } from './balls';
import { Bars } from './bars';
import { Blank } from './blank';
import { Bubbles } from './bubbles';
import { Cubes } from './cubes';
import { Cylon } from './cylon';
import { Spin } from './spin';
import { SpinningBubbles } from './spinning-bubbles';
import { Spokes } from './spokes';
import type { AnimationProps, LoadingType } from './types';

export type { AnimationProps, LoadingType };

export const animations: Record<LoadingType, ComponentType<AnimationProps>> = {
  blank: Blank,
  balls: Balls,
  bars: Bars,
  bubbles: Bubbles,
  cubes: Cubes,
  cylon: Cylon,
  spin: Spin,
  spinningBubbles: SpinningBubbles,
  spokes: Spokes,
};
