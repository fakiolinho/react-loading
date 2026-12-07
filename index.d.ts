import * as React from 'react';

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

export interface LoadingProps extends React.HTMLAttributes<HTMLDivElement> {
  color?: string;
  delay?: number;
  height?: number | string;
  width?: number | string;
  type?: LoadingType;
}

export interface LoadingState {
  delayed: boolean;
}

export default class Loading extends React.Component<
  LoadingProps,
  LoadingState
> {
  render(): JSX.Element;
}
