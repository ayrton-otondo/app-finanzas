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
  /** Short value shown above the bar. */
  value: string;
  /** Exact value, for screen readers. */
  fullValue: string;
  /** Height against the tallest bar, from 0 to 1. */
  level: number;
  label: string;
  empty?: boolean;
  /** Close to or over the budget. */
  warning?: boolean;
  selected?: boolean;
  /** Another category is selected. */
  dimmed?: boolean;
  onPress?: () => void;
};

const HEIGHT = 96;
/** Keeps a category without entries visible. */
const MIN_HEIGHT = 4;

/** Bars stand free on the background, so their heights can be compared. */
export function CategoryBar({ icon, value, fullValue, level, label, empty, warning, selected = false, dimmed, onPress }: Props) {
  const reduceMotion = useReducedMotion();
  // Starts at the bottom so the bar grows when it appears.
  const [shown, setShown] = useState(reduceMotion);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, []);
  const height = shown ? Math.max(MIN_HEIGHT, Math.min(level, 1) * HEIGHT) : MIN_HEIGHT;
  return (
    <PressableScale
      accessibilityLabel={`${label}: ${fullValue}${warning ? ', cerca o por encima del presupuesto' : ''}`}
      accessibilityState={{ selected }}
      onPress={onPress}>
      <Animated.View style={[styles.column, { opacity: dimmed ? 0.45 : 1 }, transition(['opacity'])]}>
        <View style={styles.clip}>
          <Animated.View
            style={[styles.mover, { transform: [{ translateY: HEIGHT - height }] }, reduceMotion ? null : transition(['transform'], 350)]}>
            <Text
              numberOfLines={1}
              style={[fitNumber(type.captionStrong, value, 10), styles.center, empty && styles.muted, warning && styles.warning]}>
              {value}
            </Text>
            <View style={[styles.bar, selected && styles.barSelected]} />
          </Animated.View>
        </View>
        <CategoryIcon value={icon} size={28} />
        <Text numberOfLines={1} style={[type.small, styles.center, styles.name, selected && styles.nameSelected]}>
          {label}
        </Text>
      </Animated.View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  column: { width: 80, alignItems: 'center', gap: gap['2xs'] },
  clip: { alignSelf: 'stretch', overflow: 'hidden' },
  mover: { gap: gap['2xs'] },
  center: { textAlign: 'center' },
  muted: { color: colors.textMuted },
  warning: { color: colors.warning },
  bar: { height: HEIGHT, marginHorizontal: padding.xs, borderTopLeftRadius: radius.xs, borderTopRightRadius: radius.xs, backgroundColor: colors.bar },
  barSelected: { backgroundColor: colors.barSelected },
  name: { alignSelf: 'stretch', color: colors.textSecondary },
  nameSelected: { color: colors.textPrimary },
});
