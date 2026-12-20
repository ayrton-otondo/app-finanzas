import { StyleSheet, Text, View } from 'react-native';

import { colors, gap, padding, radius, type } from '@/theme';

import { Icon, type IconName } from './icon';
import { PressableScale } from './pressable-scale';

type Props = {
  icon: IconName;
  category: string;
  title: string;
  tag?: string;
  amount: string;
  onPress?: () => void;
};

export function TransactionRow({ icon, category, title, tag, amount, onPress }: Props) {
  return (
    <PressableScale onPress={onPress}>
      <View style={styles.row}>
        <View style={styles.avatar}>
          <Icon name={icon} color={colors.brandPrimary} />
        </View>
        <View style={styles.text}>
          <Text numberOfLines={1} style={[type.caption, styles.muted]}>
            {category}
          </Text>
          <Text numberOfLines={1} style={type.body}>
            {title}
          </Text>
          {tag ? (
            <Text numberOfLines={1} style={[type.caption, styles.tag]}>
              {tag}
            </Text>
          ) : null}
        </View>
        <Text style={type.body}>{amount}</Text>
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
  avatar: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.brandPrimarySubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, gap: gap['2xs'] },
  muted: { color: colors.textMuted },
  tag: { color: colors.brandPrimary },
});
