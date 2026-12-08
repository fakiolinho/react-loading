export type LoadingType =
  | 'blank'
  | 'balls'
  | 'bars'
  | 'bubbles'
  | 'cubes'
  | 'cylon'
  | 'spin'
  | 'spinningBubbles'
  | 'spokes';

export type AnimationProps = {
  width?: number | string;
  height?: number | string;
};

/** Linear loaders stretch to the box. Circular ones stay square inside it. */
export type AspectRatio = 'none' | 'xMidYMid meet';
