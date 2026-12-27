import { StyleSheet, Text, View } from 'react-native';

import { colors, gap, padding, type } from '@/theme';

import { Amount } from './amount';
import { CategoryIcon } from './category-icon';
import { PressableScale } from './pressable-scale';

type Props = {
  /** Category emoji. */
  icon: string;
  category: string;
  title: string;
  tag?: string;
  amount: string;
  income?: boolean;
  onPress?: () => void;
};

export function TransactionRow({ icon, category, title, tag, amount, income, onPress }: Props) {
  return (
    <PressableScale onPress={onPress}>
      <View style={styles.row}>
        <View style={styles.avatar}>
          <CategoryIcon value={icon} size={28} />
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
        <Text style={[type.body, income && styles.income]}>
          <Amount value={amount} style={type.body} />
        </Text>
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, gap: gap['2xs'] },
  muted: { color: colors.textMuted },
  tag: { color: colors.textSecondary },
  income: { color: colors.income },
});
