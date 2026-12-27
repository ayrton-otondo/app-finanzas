import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { transition } from '@/motion';
import { colors, gap, padding, radius, type } from '@/theme';

import { GlassSurface } from './glass-surface';
import { PressableScale } from './pressable-scale';

type Props = { kind: 'expense' | 'income'; value: string; active?: boolean; onPress?: () => void };

export function StatPill({ kind, value, active = false, onPress }: Props) {
  return (
    <PressableScale
      onPress={onPress}
      accessibilityState={{ selected: active }}
      accessibilityLabel={`${kind === 'expense' ? 'Gastos' : 'Ingresos'}: ${value}`}>
      <View style={styles.pill}>
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: active ? 1 : 0 }, transition(['opacity'])]}>
          <GlassSurface variant="strong" borderRadius={radius.full} style={styles.fill} />
        </Animated.View>
        <View style={styles.content}>
          <View style={[styles.dot, { backgroundColor: colors[kind] }]} />
          <Animated.Text style={[type.body, { color: active ? colors.textPrimary : colors.textSecondary }, transition(['color'])]}>
            {value}
          </Animated.Text>
        </View>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  pill: { borderRadius: radius.full },
  fill: { flex: 1 },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: gap.xs,
    paddingHorizontal: padding.md,
    paddingVertical: padding.xs,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  dot: { width: 8, height: 8, borderRadius: radius.full },
});
