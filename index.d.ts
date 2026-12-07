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
  type?: LoadingType;
  height?: number | string;
  width?: number | string;
  // The runtime component is still a class, so ref points at that instance.
  // It is declared here so callers can pass ref without a second @types/react
  // making the class instance type fail JSX checking (#66).
  ref?: React.Ref<any>;
}

export interface LoadingState {
  delayed: boolean;
}

// A class whose render() returns ReactNode is not a valid JSX element when an
// app has two copies of @types/react: ReactNode from one copy is not assignable
// to ReactNode from the other (#66). A function returning any stays valid.
declare function Loading(props: LoadingProps): any;

export default Loading;
