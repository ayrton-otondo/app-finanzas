import { StyleSheet, Text, View } from 'react-native';

import { colors, gap, padding, radius, type } from '@/theme';

import { Icon } from './icon';
import { PressableScale } from './pressable-scale';

type Props = { label: string; onPress?: () => void };

export function Pill({ label, onPress }: Props) {
  return (
    <PressableScale onPress={onPress}>
      <View style={styles.pill}>
        <Text style={type.body}>{label}</Text>
        <Icon name="chevron-down" size={20} />
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: gap['2xs'],
    minHeight: 44,
    paddingHorizontal: padding.md,
    borderRadius: radius.full,
    backgroundColor: colors.bgSurfaceRaised,
  },
});
