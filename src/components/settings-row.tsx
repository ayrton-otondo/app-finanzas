import { StyleSheet, Text, View } from 'react-native';

import { colors, gap, padding, radius, type } from '@/theme';

import { Icon, type IconName } from './icon';
import { PressableScale } from './pressable-scale';

type Props = { icon: IconName; title: string; subtitle: string; onPress?: () => void };

export function SettingsRow({ icon, title, subtitle, onPress }: Props) {
  return (
    <PressableScale onPress={onPress}>
      <View style={styles.row}>
        <View style={styles.iconWrap}>
          <Icon name={icon} color={colors.brandPrimary} />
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
    borderRadius: radius.full,
    backgroundColor: colors.brandPrimarySubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, gap: gap['2xs'] },
  muted: { color: colors.textMuted },
});
