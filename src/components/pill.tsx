import { StyleSheet, Text } from 'react-native';

import { gap, padding, radius, type } from '@/theme';

import { GlassSurface } from './glass-surface';
import { Icon } from './icon';
import { PressableScale } from './pressable-scale';

type Props = { label: string; onPress?: () => void };

export function Pill({ label, onPress }: Props) {
  return (
    <PressableScale onPress={onPress}>
      <GlassSurface borderRadius={radius.full} style={styles.pill}>
        <Text style={type.body}>{label}</Text>
        <Icon name="chevron-down" />
      </GlassSurface>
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
});
