import { StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { transition } from '@/motion';
import { colors, fitNumber, gap, padding, radius, type } from '@/theme';

import { PressableScale } from './pressable-scale';

type Props = { kind: 'expense' | 'income'; value: string; active?: boolean; onPress?: () => void };

export function StatPill({ kind, value, active = false, onPress }: Props) {
  const name = kind === 'expense' ? 'Gastos' : 'Ingresos';
  return (
    <PressableScale style={styles.grow} onPress={onPress} accessibilityState={{ selected: active }} accessibilityLabel={`${name}: ${value}`}>
      <Animated.View style={[styles.pill, { backgroundColor: active ? colors.glassFillStrong : 'transparent' }, transition(['backgroundColor'])]}>
        <View style={styles.name}>
          <View style={[styles.dot, { backgroundColor: colors[kind] }]} />
          <Text style={[type.caption, styles.secondary]}>{name}</Text>
        </View>
        <Text numberOfLines={1} style={fitNumber(type.headline, value, 14)}>
          {value}
        </Text>
      </Animated.View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  pill: { alignItems: 'center', paddingHorizontal: padding.sm, paddingVertical: padding.xs, borderRadius: radius.lg - padding['2xs'] },
  name: { flexDirection: 'row', alignItems: 'center', gap: gap.xs },
  secondary: { color: colors.textSecondary },
  dot: { width: 8, height: 8, borderRadius: radius.full },
});
