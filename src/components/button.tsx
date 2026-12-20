import { StyleSheet, Text, View } from 'react-native';

import { colors, padding, radius, shadows, type } from '@/theme';

import { GlassSurface } from './glass-surface';
import { PressableScale } from './pressable-scale';

type Props = { label: string; variant?: 'primary' | 'glass'; onPress?: () => void };

export function Button({ label, variant = 'primary', onPress }: Props) {
  return (
    <PressableScale onPress={onPress}>
      {variant === 'primary' ? (
        <View style={[styles.button, styles.primary]}>
          <Text style={[type.headline, styles.onPrimary]}>{label}</Text>
        </View>
      ) : (
        <GlassSurface borderRadius={radius.full} style={styles.button}>
          <Text style={type.headline}>{label}</Text>
        </GlassSurface>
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
  onPrimary: { color: colors.textOnPrimary },
});
