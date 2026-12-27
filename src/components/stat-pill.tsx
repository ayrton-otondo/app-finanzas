import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { transition } from '@/motion';
import { colors, fitNumber, gap, padding, radius, type } from '@/theme';

import { Amount } from './amount';
import { GlassThumb } from './glass-thumb';
import { PressableScale } from './pressable-scale';

type Props = { kind: 'expense' | 'income'; value: string; active?: boolean; onPress?: () => void };

/** One side of the switch in Inicio. The dot gives the kind; screen readers get its name. */
export function StatPill({ kind, value, active = false, onPress }: Props) {
  const text = fitNumber(type.body, value, 13);
  return (
    <PressableScale
      style={styles.shrink}
      onPress={onPress}
      accessibilityState={{ selected: active }}
      accessibilityLabel={`${kind === 'expense' ? 'Gastos' : 'Ingresos'}: ${value}`}>
      <View style={styles.pill}>
        <GlassThumb active={active} />
        <View style={[styles.dot, { backgroundColor: colors[kind] }]} />
        <Animated.Text
          numberOfLines={1}
          style={[text, { color: active ? colors.textPrimary : colors.textSecondary }, transition(['color'])]}>
          <Amount value={value} style={text} />
        </Animated.Text>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  shrink: { flexShrink: 1 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: gap.xs, minHeight: 44, paddingHorizontal: padding.lg },
  dot: { width: 8, height: 8, borderRadius: radius.full },
});
