import { useState } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

import { EASE_OUT } from '@/motion';

type Props = Omit<PressableProps, 'style' | 'children'> & {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
};

/** Press feedback for every tappable element: a short, subtle scale down. */
export function PressableScale({ children, style, onPressIn, onPressOut, ...props }: Props) {
  const [pressed, setPressed] = useState(false);
  const reduceMotion = useReducedMotion();
  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={{ top: 4, bottom: 4, left: 2, right: 2 }}
      {...props}
      style={style}
      onPressIn={(event) => {
        setPressed(true);
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        setPressed(false);
        onPressOut?.(event);
      }}>
      <Animated.View
        style={{
          transform: [{ scale: pressed && !reduceMotion ? 0.97 : 1 }],
          opacity: pressed && reduceMotion ? 0.7 : 1,
          transitionProperty: ['transform', 'opacity'],
          transitionDuration: 120,
          transitionTimingFunction: EASE_OUT,
        }}>
        {children}
      </Animated.View>
    </Pressable>
  );
}
