import { StyleSheet, Text, View } from 'react-native';

import { colors, gap, padding, radius, type } from '@/theme';

import { GlassSurface } from './glass-surface';
import { CategoryIcon } from './category-icon';
import { Icon, type IconName } from './icon';
import { PressableScale } from './pressable-scale';

/** Pass `emoji` for a category or `icon` for anything else, such as a tag. */
type Props = { label: string; icon?: IconName; emoji?: string; selected?: boolean; onPress?: () => void };

export function Chip({ label, icon, emoji, selected = false, onPress }: Props) {
  const content = (
    <>
      {emoji ? <CategoryIcon value={emoji} /> : icon ? <Icon name={icon} color={selected ? colors.brandPrimary : colors.textSecondary} /> : null}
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
