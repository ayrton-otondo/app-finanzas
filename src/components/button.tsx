import { StyleSheet, Text, View } from 'react-native';

import { colors, padding, radius, shadows, type } from '@/theme';

import { PressableScale } from './pressable-scale';

type Props = { label: string; variant?: 'primary' | 'secondary'; onPress?: () => void };

export function Button({ label, variant = 'primary', onPress }: Props) {
  return (
    <PressableScale onPress={onPress}>
      {variant === 'primary' ? (
        <View style={[styles.button, styles.primary]}>
          <Text style={[type.headline, styles.onPrimary]}>{label}</Text>
        </View>
      ) : (
        <View style={[styles.button, styles.secondary]}>
          <Text style={type.headline}>{label}</Text>
        </View>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: { height: 56, paddingHorizontal: padding.xl, alignItems: 'center', justifyContent: 'center' },
  primary: {
    borderRadius: radius.full,
    backgroundColor: colors.brandPrimary,
    boxShadow: `${shadows.glowDrop}, ${shadows.glowInner}`,
  },
  secondary: { borderRadius: radius.full, backgroundColor: colors.bgSurfaceRaised },
  onPrimary: { color: colors.textOnPrimary },
});
