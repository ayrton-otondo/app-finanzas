import { StyleSheet, Text, View } from 'react-native';

import { colors, gap, padding, radius, type } from '@/theme';

import { GlassSurface } from './glass-surface';
import { Icon, type IconName } from './icon';
import { PressableScale } from './pressable-scale';

type Props = { label: string; icon: IconName; selected?: boolean; onPress?: () => void };

export function Chip({ label, icon, selected = false, onPress }: Props) {
  const content = (
    <>
      <Icon name={icon} color={selected ? colors.brandPrimary : colors.textSecondary} />
      <Text style={[type.body, selected && styles.selectedText]}>{label}</Text>
    </>
  );
  return (
    <PressableScale onPress={onPress} accessibilityState={{ selected }}>
      {selected ? (
        <View style={[styles.chip, styles.selected]}>{content}</View>
      ) : (
        <GlassSurface borderRadius={radius.full} style={styles.chip}>
          {content}
        </GlassSurface>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: gap.xs,
    paddingHorizontal: padding.md,
    paddingVertical: padding.xs,
  },
  selected: {
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.brandPrimary,
    backgroundColor: colors.brandPrimarySubtle,
  },
  selectedText: { color: colors.brandPrimary },
});
