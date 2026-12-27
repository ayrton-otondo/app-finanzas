import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

import { transition } from '@/motion';
import { colors, fitNumber, gap, radius, type } from '@/theme';

import { CategoryIcon } from './category-icon';
import { PressableScale } from './pressable-scale';

type Props = {
  /** Category emoji. */
  icon: string;
  value: string;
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

const HEIGHT = 160;
/** Keeps a category without entries visible. */
const MIN_HEIGHT = 6;

/** Bars stand free on the background, so their heights can be compared. */
export function CategoryBar({ icon, value, level, label, empty, warning, selected = false, dimmed, onPress }: Props) {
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
      accessibilityLabel={`${label}: ${value}${warning ? ', cerca o por encima del presupuesto' : ''}`}
      accessibilityState={{ selected }}
      onPress={onPress}>
      <Animated.View style={[styles.column, { opacity: dimmed ? 0.35 : 1 }, transition(['opacity'])]}>
        <View style={styles.clip}>
          <Animated.View
            style={[
              styles.mover,
              { transform: [{ translateY: HEIGHT - height }] },
              reduceMotion ? null : transition(['transform'], 350),
            ]}>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={[fitNumber(type.captionStrong, value, 9), styles.value, empty && styles.muted, warning && styles.warning]}>
              {value}
            </Text>
            <LinearGradient colors={[colors.barTop, colors.barBottom]} style={styles.bar} />
          </Animated.View>
        </View>
        <CategoryIcon value={icon} size={28} />
      </Animated.View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  column: { width: 64, alignItems: 'center', gap: gap.xs },
  clip: { alignSelf: 'stretch', overflow: 'hidden', borderBottomLeftRadius: radius.xs, borderBottomRightRadius: radius.xs },
  mover: { gap: gap['2xs'] },
  value: { textAlign: 'center' },
  muted: { color: colors.textMuted },
  warning: { color: colors.warning },
  bar: { height: HEIGHT, borderTopLeftRadius: radius.sm, borderTopRightRadius: radius.sm },
});
