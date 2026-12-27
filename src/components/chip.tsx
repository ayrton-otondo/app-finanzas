import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { transition } from '@/motion';
import { colors, gap, padding, radius, type } from '@/theme';

import { CategoryIcon } from './category-icon';
import { GlassSurface } from './glass-surface';
import { Icon, type IconName } from './icon';
import { PressableScale } from './pressable-scale';

/** Pass `emoji` for a category or `icon` for anything else, such as a tag. */
type Props = { label: string; icon?: IconName; emoji?: string; selected?: boolean; onPress?: () => void };

export function Chip({ label, icon, emoji, selected = false, onPress }: Props) {
  return (
    <PressableScale onPress={onPress} accessibilityState={{ selected }}>
      <View style={styles.chip}>
        {/* Both looks stay mounted and cross-fade. */}
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: selected ? 0 : 1 }, transition(['opacity'])]}>
          <GlassSurface borderRadius={radius.full} style={styles.fill} />
        </Animated.View>
        <Animated.View style={[styles.selected, { opacity: selected ? 1 : 0 }, transition(['opacity'])]} />
        <View style={styles.content}>
          {emoji ? <CategoryIcon value={emoji} /> : icon ? <Icon name={icon} color={selected ? colors.brandPrimary : colors.textSecondary} /> : null}
          <Animated.Text
            style={[type.body, { color: selected ? colors.brandPrimary : colors.textPrimary }, transition(['color'])]}>
            {label}
          </Animated.Text>
        </View>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  chip: { borderRadius: radius.full },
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
  selected: {
    ...StyleSheet.absoluteFill,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.brandPrimary,
    backgroundColor: colors.brandPrimarySubtle,
  },
});
