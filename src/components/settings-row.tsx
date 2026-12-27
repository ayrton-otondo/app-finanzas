import { StyleSheet, Text, View } from 'react-native';

import { colors, gap, padding, radius, type } from '@/theme';

import { CategoryIcon } from './category-icon';
import { Icon, type IconName } from './icon';
import { PressableScale } from './pressable-scale';

/** Pass `emoji` for a category row or `icon` for the rest. */
type Props = { icon?: IconName; emoji?: string; title: string; subtitle: string; onPress?: () => void };

export function SettingsRow({ icon, emoji, title, subtitle, onPress }: Props) {
  return (
    <PressableScale onPress={onPress}>
      <View style={styles.row}>
        <View style={[styles.iconWrap, !emoji && styles.iconCircle]}>
          {emoji ? <CategoryIcon value={emoji} size={28} /> : icon ? <Icon name={icon} color={colors.brandPrimary} /> : null}
        </View>
        <View style={styles.text}>
          <Text numberOfLines={1} style={type.body}>
            {title}
          </Text>
          <Text numberOfLines={1} style={[type.caption, styles.muted]}>
            {subtitle}
          </Text>
        </View>
        <Icon name="chevron-right" color={colors.textMuted} />
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: gap.md,
    paddingHorizontal: padding.md,
    paddingVertical: padding.sm,
  },
  iconWrap: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: { borderRadius: radius.full, backgroundColor: colors.brandPrimarySubtle },
  text: { flex: 1, gap: gap['2xs'] },
  muted: { color: colors.textMuted },
});
