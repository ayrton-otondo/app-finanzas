import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

import { transition } from '@/motion';
import { colors, fitNumber, gap, padding, radius, type } from '@/theme';

import { CategoryIcon } from './category-icon';
import { PressableScale } from './pressable-scale';

type Props = {
  /** Category emoji. */
  icon: string;
  /** Short value shown inside the bar, under the emoji. */
  value: string;
  /** Exact value, for screen readers. */
  fullValue: string;
  /** Height against the tallest bar, from 0 to 1. */
  level: number;
  /** Category name, only for screen readers. */
  label: string;
  empty?: boolean;
  /** Close to or over the budget. */
  warning?: boolean;
  selected?: boolean;
  /** Another category is selected. */
  dimmed?: boolean;
  onPress?: () => void;
};

const HEIGHT = 144;
/** The emoji and the amount always fit. */
const MIN_HEIGHT = 60;

/** Bars stand free on the background, so their heights can be compared. */
export function CategoryBar({ icon, value, fullValue, level, label, empty, warning, selected = false, dimmed, onPress }: Props) {
  const reduceMotion = useReducedMotion();
  // Starts at the bottom so the bar grows when it appears.
  const [shown, setShown] = useState(reduceMotion);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, []);
  const height = MIN_HEIGHT + (shown ? Math.max(0, Math.min(level, 1)) * (HEIGHT - MIN_HEIGHT) : 0);
  return (
    <PressableScale
      accessibilityLabel={`${label}: ${fullValue}${warning ? ', cerca o por encima del presupuesto' : ''}`}
      accessibilityState={{ selected }}
      onPress={onPress}>
      <Animated.View style={[styles.column, { opacity: dimmed ? 0.45 : 1 }, transition(['opacity'])]}>
        <View style={styles.clip}>
          <Animated.View
            style={[styles.bar, selected && styles.barSelected, { transform: [{ translateY: HEIGHT - height }] }, reduceMotion ? null : transition(['transform'], 350)]}>
            <CategoryIcon value={icon} size={24} />
            <Text
              numberOfLines={1}
              style={[fitNumber(type.captionStrong, value, 8), styles.center, empty && !selected && styles.muted, warning && styles.warning]}>
              {value}
            </Text>
          </Animated.View>
        </View>
      </Animated.View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  column: { width: 80 },
  clip: { overflow: 'hidden' },
  center: { textAlign: 'center' },
  muted: { color: colors.textMuted },
  warning: { color: colors.warning },
  bar: {
    height: HEIGHT,
    alignItems: 'center',
    gap: gap['2xs'],
    paddingTop: padding.xs,
    marginHorizontal: padding['2xs'],
    borderTopLeftRadius: radius.xs,
    borderTopRightRadius: radius.xs,
    backgroundColor: colors.bar,
  },
  barSelected: { backgroundColor: colors.barSelected },
});
