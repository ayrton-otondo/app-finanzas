import { StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';

import { transition } from '@/motion';
import { colors, gap, padding, radius, type } from '@/theme';

import { CategoryIcon } from './category-icon';
import { Icon, type IconName } from './icon';
import { PressableScale } from './pressable-scale';

/** Pass `emoji` for a category or `icon` for anything else, such as a tag. */
type Props = { label: string; icon?: IconName; emoji?: string; selected?: boolean; accessibilityLabel?: string; onPress?: () => void };

export function Chip({ label, icon, emoji, selected = false, accessibilityLabel, onPress }: Props) {
  return (
    <PressableScale onPress={onPress} accessibilityLabel={accessibilityLabel} accessibilityState={{ selected }}>
      <Animated.View style={[styles.chip, selected && styles.selected, transition(['backgroundColor', 'borderColor'])]}>
        {emoji ? <CategoryIcon value={emoji} /> : icon ? <Icon name={icon} size={20} color={colors.textSecondary} /> : null}
        <Animated.Text style={[type.body, { color: selected ? colors.textPrimary : colors.textSecondary }, transition(['color'])]}>
          {label}
        </Animated.Text>
      </Animated.View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: gap.xs,
    minHeight: 44,
    paddingHorizontal: padding.md,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.bgSurfaceRaised,
    backgroundColor: colors.bgSurface,
  },
  selected: { backgroundColor: colors.bgSelected, borderColor: colors.textSecondary },
});
