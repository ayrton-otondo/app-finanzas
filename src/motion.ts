import { Easing } from 'react-native-reanimated';

/** Curves from the animate-expo skill. Strong ease-out for UI; never ease-in. */
export const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';
export const EASE_SHEET = Easing.bezier(0.32, 0.72, 0, 1);
export const EASE_OUT_WORKLET = Easing.bezier(0.23, 1, 0.32, 1);

/** Props for a state change that should fade between two looks. */
export const transition = (properties: string[], duration = 180) =>
  ({ transitionProperty: properties, transitionDuration: duration, transitionTimingFunction: EASE_OUT }) as const;
