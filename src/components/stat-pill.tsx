import { StyleSheet, Text, View } from 'react-native';

import { colors, gap, padding, radius, type } from '@/theme';

import { GlassSurface } from './glass-surface';
import { PressableScale } from './pressable-scale';

type Props = { kind: 'expense' | 'income'; value: string; active?: boolean; onPress?: () => void };

export function StatPill({ kind, value, active = false, onPress }: Props) {
  const content = (
    <>
      <View style={[styles.dot, { backgroundColor: colors[kind] }]} />
      <Text style={[type.body, !active && styles.inactiveText]}>{value}</Text>
    </>
  );
  return (
    <PressableScale
      onPress={onPress}
      accessibilityState={{ selected: active }}
      accessibilityLabel={`${kind === 'expense' ? 'Gastos' : 'Ingresos'}: ${value}`}>
      {active ? (
        <GlassSurface variant="strong" borderRadius={radius.full} style={styles.pill}>
          {content}
        </GlassSurface>
      ) : (
        <View style={styles.pill}>{content}</View>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: gap.xs,
    paddingHorizontal: padding.md,
    paddingVertical: padding.xs,
  },
  dot: { width: 8, height: 8, borderRadius: radius.full },
  inactiveText: { color: colors.textSecondary },
});
